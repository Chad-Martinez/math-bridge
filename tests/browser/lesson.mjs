import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { chromium, webkit, devices, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'vite';
const credentials=parseEnv(await readFile('.env.browser-test','utf8'));
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true}});
const browsers=[];
let phase='starting';
try {
 await server.listen();const url='http://127.0.0.1:'+server.httpServer.address().port;
 async function login(engine,options) {const b=await engine.launch();browsers.push(b);const context=await b.newContext(options);const page=await context.newPage();await page.goto(url);await page.getByLabel('Email',{exact:true}).fill(credentials.MATHBRIDGE_TEST_EMAIL);await page.getByLabel('Password').fill(credentials.MATHBRIDGE_TEST_PASSWORD);await page.getByRole('button',{name:/Sign in/}).click();await expect(page.getByText('Your attempts')).toBeVisible();return page}
 phase='sign in';const desktop=await login(chromium,{viewport:{width:1280,height:850}});const phone=await login(webkit,devices['iPhone 13']);
 phase='start lesson';await desktop.getByRole('button',{name:'Start a new lesson'}).click();await desktop.getByRole('button',{name:/View examples/}).click();await desktop.getByRole('button',{name:/Start guided practice/}).click();
 const violations=await new AxeBuilder({page:desktop}).analyze();if(violations.violations.length)throw Error('axe violations: '+violations.violations.map(x=>x.id).join(','));
 phase='save guided answer';for(const [label,value] of [['x² coefficient','10'],['x coefficient','0'],['Constant','0']]) await desktop.getByLabel(label,{exact:true}).fill(value);
 await desktop.getByRole('button',{name:'Check answer'}).click();await expect(desktop.getByText('Correct. 10x²')).toBeVisible();await desktop.getByRole('button',{name:'Show hint 1'}).click();await expect(desktop.getByText('Check whether both terms have exactly the same variable part.')).toBeVisible();
 phase='resume on phone';await phone.reload();await phone.getByRole('button',{name:'Resume lesson'}).first().tap();await expect(phone.getByText('Correct. 10x²')).toBeVisible();await expect(phone.getByText('Check whether both terms have exactly the same variable part.')).toBeVisible();await expect(phone.getByLabel('x² coefficient',{exact:true})).toHaveValue('10');
 phase='stale conflict';await phone.getByRole('button',{name:/Continue/}).tap();await desktop.getByRole('button',{name:'Show hint 2'}).click();await expect(desktop.getByRole('status')).toContainText('Save failed');
 console.log('Hosted Chromium and WebKit lesson save, hint restore, resume and stale conflict passed. Axe violations: 0.');
}catch(error){console.error('Lesson browser check failed at '+phase+': '+error.message.split('\n')[0]);process.exitCode=1}
finally {await Promise.allSettled(browsers.map(b=>b.close()));await server.close()}
