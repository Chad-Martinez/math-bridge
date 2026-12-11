import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { chromium, webkit, devices, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'vite';
const credentials=parseEnv(await readFile('.env.browser-test','utf8'));
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}});
const browsers=[];let phase='start';
try {
 await server.listen();const url='http://127.0.0.1:'+server.httpServer.address().port;
 async function login(engine,options){const browser=await engine.launch();browsers.push(browser);const context=await browser.newContext(options);const page=await context.newPage();page.on('dialog',dialog=>dialog.accept());await page.goto(url);await page.getByLabel('Email',{exact:true}).fill(credentials.MATHBRIDGE_TEST_EMAIL);await page.getByLabel('Password').fill(credentials.MATHBRIDGE_TEST_PASSWORD);await page.getByRole('button',{name:/Sign in/}).click();await expect(page.getByText('Your attempts')).toBeVisible();return page}
 const desktop=await login(chromium,{viewport:{width:1280,height:850}});const phone=await login(webkit,devices['iPhone 13']);
 phase='create';const started=desktop.waitForResponse(r=>r.url().endsWith('/rpc/start_week1_checkpoint')&&r.ok());await desktop.getByRole('button',{name:'Start checkpoint',exact:true}).click();const id=(await (await started).json()).id;await desktop.getByRole('button',{name:'Start checkpoint →'}).click();
 phase='save and resume';await desktop.getByLabel('x² coefficient').fill('8');await desktop.getByLabel('x coefficient').fill('-3');await desktop.getByLabel('Constant').fill('-4');await desktop.getByRole('button',{name:'Save & next →'}).click();await expect(desktop.getByRole('heading',{name:'Item 2 of 6'})).toBeVisible();await phone.reload();await phone.locator('[data-practice-id="'+id+'"]').getByRole('button',{name:'Resume checkpoint'}).tap();await expect(phone.getByRole('heading',{name:'Item 2 of 6'})).toBeVisible();
 const axe=await new AxeBuilder({page:phone}).analyze();if(axe.violations.length)throw Error('axe violations: '+axe.violations.map(v=>v.id).join(','));
 phase='conflict';await phone.getByLabel('Constant').fill('7');await phone.getByRole('button',{name:'Save & next →'}).tap();await expect(phone.getByRole('heading',{name:'Item 3 of 6'})).toBeVisible();await desktop.getByLabel('Constant').fill('9');await desktop.getByRole('button',{name:'Save & next →'}).click();await expect(desktop.getByRole('status')).toContainText('Save failed');await expect(desktop.getByLabel('Constant')).toHaveValue('9');
 console.log('Hosted checkpoint save, independent-device resume, stale draft preservation and mobile axe check passed.');
}catch(error){console.error('Checkpoint browser check failed at '+phase+': '+error.message.split('\n')[0]);process.exitCode=1}
finally{await Promise.allSettled(browsers.map(b=>b.close()));await server.close()}
