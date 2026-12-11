import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { build, preview } from 'vite';
import { chromium, webkit, devices, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createFixture, fixtureOrigin } from './fixture.mjs';

const live = process.argv.includes('--hosted');
const settings = live ? parseEnv(await readFile('.env', 'utf8')) : {};
const origin = live ? settings.VITE_SUPABASE_URL : fixtureOrigin;
const key = live ? settings.VITE_SUPABASE_PUBLISHABLE_KEY : 'fixture-key';
const credentials = live ? parseEnv(await readFile('.env.browser-test', 'utf8')) : {};
const email = live ? credentials.MATHBRIDGE_TEST_EMAIL : 'learner@example.test';
const password = live ? credentials.MATHBRIDGE_TEST_PASSWORD : 'fixture-password';
assert(email && password && origin && key, 'Missing browser test configuration');
if (live) assert(new URL(origin).origin === 'https://dkvgvhhhvbpgsgvvmpnz.supabase.co', 'Expected the MathBridge test project');

const root = await mkdtemp(join(tmpdir(), 'mathbridge-browser-'));
const browsers = [];
let server;
const pages = [];
const findings = [];
let phase = 'startup';
try {
  const config = { build: { outDir: root }, logLevel: 'error', define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(origin),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(key)
  }};
  await build(config);
  server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } });
  const url = 'http://127.0.0.1:' + server.httpServer.address().port;
  const fixture = live ? null : await createFixture();
  const desktopSave = {};
  async function device(engine, options, saveControl = {}) {
    const browser = await engine.launch();
    browsers.push(browser);
    const context = await browser.newContext(options);
    if (fixture) await fixture(context, saveControl);
    const page = await context.newPage();
    pages.push(page);
    page.setDefaultTimeout(12000);
    page.on('dialog', dialog => dialog.accept());
    await page.goto(url);
    return page;
  }
  async function audit(page, label) {
    phase = 'accessibility scan / ' + label;
    const { violations } = await new AxeBuilder({ page }).analyze();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) findings.push(label + ': horizontal overflow');
    for (const v of violations) findings.push(label + ': ' + v.id + ' ' + v.nodes.map(n => n.target.join(' ')).join(', '));
    console.log(label + ': ' + violations.length + ' axe rules flagged; overflow = ' + overflow);
  }
  async function signIn(page) {
    phase = 'sign in';
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Password')).toBeFocused();
    await page.getByLabel('Password').fill(password);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Start a new attempt/ })).toBeVisible({timeout:15000});
  }
  const desk = await device(chromium, { viewport: { width: 1280, height: 850 } }, desktopSave);
  const phone = await device(webkit, devices['iPhone 13']);
  await audit(desk, 'Desktop sign-in');
  await signIn(desk);
  await audit(desk, 'Desktop dashboard');
  await signIn(phone);
  phase = 'start one attempt';
  const started = desk.waitForResponse(r => r.url() === origin + '/rest/v1/rpc/start_attempt' && r.ok());
  await desk.getByRole('button', { name: /Start a new attempt/ }).click();
  const { id } = await (await started).json();
  const attemptRow = page => page.locator('[data-attempt-id="' + id + '"]');
  const answer = page => page.getByLabel('Your answer', { exact: true });
  const reason = page => page.getByLabel(/Show your thinking/);
  await audit(desk, 'Desktop question');
  phase = 'desktop autosave';
  await desk.getByRole('heading', {level: 1}).focus();
  await desk.keyboard.press('Tab');
  await expect(answer(desk)).toBeFocused();
  if (!live) {
    // Keep the first autosave in flight while the learner continues typing.
    // Both keyboard focus and the newer text must survive its acknowledgement.
    phase = 'typing during delayed autosave';
    const pending = Promise.withResolvers();
    const release = Promise.withResolvers();
    desktopSave.next = async () => {
      pending.resolve();
      await release.promise;
      return true;
    };
    const firstWrite = desk.waitForRequest(r => r.url().endsWith('/rpc/save_response'));
    await answer(desk).fill('draft');
    await firstWrite;
    await pending.promise;
    try {
      await expect(answer(desk)).toBeFocused();
      await desk.keyboard.type(' continued');
    } finally { release.resolve(); }
    await expect(answer(desk)).toHaveValue('draft continued');
    await expect(desk.getByText('All changes saved', {exact:true})).toBeVisible();
    phase = 'failed write and keyboard retry';
    // Return a failure before committing this request to the shared fixture.
    desktopSave.next = async () => false;
    await answer(desk).fill('retry this edit');
    const retry = desk.getByRole('button', {name:'Retry save'});
    await expect(retry).toBeVisible();
    await expect(answer(desk)).toHaveValue('retry this edit');
    await retry.focus();
    await desk.keyboard.press('Enter');
    await expect(desk.getByText('All changes saved', {exact:true})).toBeVisible();
    console.log('Delayed autosave retained keyboard focus and subsequent typing. Failed save recovered.');
  }
  const saved = desk.waitForResponse(r => r.url().endsWith('/rpc/save_response') && r.ok()
    && r.request().postDataJSON()?.response.glossary.includes('domain'));
  await answer(desk).fill('browser check A');
  await reason(desk).fill('synthetic reasoning');
  await desk.getByLabel('unsure', { exact: true }).check();
  await desk.getByLabel(/difficulty understanding/).check();
  await desk.getByRole('button', { name: 'View Spanish vocabulary' }).click();
  await desk.getByRole('button', { name: 'domain', exact: true }).click();
  await saved;
  phase = 'resume in independent WebKit session';
  await phone.reload();
  await attemptRow(phone).getByRole('button', { name: /Continue/ }).tap();
  await expect(answer(phone)).toHaveValue('browser check A');
  await expect(reason(phone)).toHaveValue('synthetic reasoning');
  await expect(phone.getByLabel('unsure', {exact:true})).toBeChecked();
  await expect(phone.getByLabel(/difficulty understanding/)).toBeChecked();
  await audit(phone, 'Phone resumed question');
  phase = 'phone save, stale desktop, recovery';
  await answer(phone).fill('browser check B');
  await phone.getByRole('button', {name:/Save & next/}).tap();
  await expect(phone.getByRole('heading', {level:1})).toContainText('5x²');
  await expect(phone.getByRole('heading', {level:1})).toBeFocused();
  await answer(desk).fill('stale local draft');
  await desk.getByRole('button', {name:/Save & next/}).click();
  await expect(desk.getByRole('button', {name:'Retry save'})).toBeVisible();
  await expect(answer(desk)).toHaveValue('stale local draft');
  await desk.getByRole('button', {name:/Dashboard/}).click();
  // Refresh the stale session from the server.
  await desk.reload();
  await attemptRow(desk).getByRole('button', {name:/Continue/}).click();
  await expect(answer(desk)).toHaveValue('browser check B');
  phase = 'review and graph';
  await desk.getByRole('button', {name:'Review all questions →'}).click();
  await expect(desk.getByText(/answered 1 of 37/)).toBeVisible();
  await desk.getByRole('button', {name:'23 · Skipped'}).click();
  await expect(desk.getByRole('img')).toBeVisible();
  const summary = desk.getByText('Read graph coordinates as a table', {exact:true});
  await desk.getByRole('heading', {level:1}).focus();
  await desk.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await desk.keyboard.press('Enter');
  const table = desk.getByRole('table', {name:/Sample points/});
  await expect(table.getByRole('columnheader')).toHaveCount(2);
  await expect(table.getByRole('row')).toHaveCount(8);
  await audit(desk, 'Desktop graph with coordinate table');
  await desk.getByRole('button', {name:'Review all questions →'}).click();
  await audit(desk, 'Desktop review');
  // Check the rendered prompts, including every graph item, against the reviewed version.
  const {questions} = JSON.parse(await readFile('curriculum/diagnostic.json','utf8'));
  for (const item of questions) {
    await desk.getByRole('button', {name: new RegExp('^' + item.order + ' · ')}).click();
    await expect(desk.getByRole('heading', {level:1})).toContainText(item.prompt);
    const graph = desk.locator('img.graph');
    await expect(graph).toHaveCount(item.graphic ? 1 : 0);
    if (item.graphic) await expect.poll(() => graph.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await desk.getByRole('button', {name:'Review all questions →'}).click();
  }
  phase = 'submit and verify other device';
  await desk.getByRole('button', {name:'Submit attempt'}).click();
  await expect(desk.getByText('Pending review', {exact:true})).toBeVisible();
  await phone.reload();
  await attemptRow(phone).getByRole('button', {name:/View results/}).tap();
  await expect(phone.getByText('Pending review', {exact:true})).toBeVisible();
  await audit(phone, 'Phone results');
  await phone.setViewportSize({width:320,height:700});
  await audit(phone, '320px results');
  const tablet = await device(webkit, devices['iPad (gen 7)']);
  await signIn(tablet);
  await attemptRow(tablet).getByRole('button', {name:/View results/}).tap();
  await audit(tablet, 'Tablet results');
  phase = 'print and export';
  await desk.emulateMedia({media:'print'});
  await expect(desk.locator('.print-assessment article')).toHaveCount(37);
  await expect(desk.locator('.print-assessment')).toBeVisible();
  await desk.emulateMedia({media:'screen'});
  const download = desk.waitForEvent('download');
  await desk.getByRole('button', {name:/Export JSON/}).click();
  const file = await (await download).path();
  const exported = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(exported.attempt.id, id);
  assert.equal(exported.grading.pending, 1);
  assert.equal(exported.grading.unanswered, 36);
  assert.equal(exported.attempt.responses['MB-DIAG-001'].answer, 'browser check B');
  assert(exported.events.some(e => e.response.glossary.includes('domain')));
  assert(!exported.events.some(e => e.response.answer === 'stale local draft'));
  console.log('Save, resume, stale draft recovery, submission, print and export passed (' + (live ? 'hosted' : 'fixture') + ').');
  if (findings.length) { console.error(findings.join('\n')); process.exitCode = 1; }
} catch (error) {
  // Never print form data, network payloads, account details or storage state from live runs.
  if (!live) { for (const page of pages) console.error((await page.locator('body').innerText()).slice(0,850)); console.error(findings.join('\n')); }
  console.error('Check failed at ' + phase + (live ? ' (' + error.name + ')' : ': ' + error.message));
  process.exitCode = 1;
} finally {
  await Promise.allSettled(browsers.map(browser => browser.close()));
  if (server) await server.close();
  await rm(root, {recursive:true,force:true});
}
