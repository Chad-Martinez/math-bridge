import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { createClient } from '@supabase/supabase-js';

if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Run this test in an interactive terminal.');
const env = Object.fromEntries((await readFile('.env', 'utf8')).split(/\r?\n/).filter(x => x && !x.startsWith('#')).map(line => { const i = line.indexOf('='); return [line.slice(0, i), line.slice(i + 1)]; }));
const rl = createInterface({ input: process.stdin, output: process.stdout });
async function password(prompt) {
  rl.pause(); process.stdout.write(prompt); process.stdin.setRawMode(true); process.stdin.resume();
  return await new Promise((resolve, reject) => {
    let value = '';
    function done(error) { process.stdin.removeListener('data', onData); process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write('\n'); rl.resume(); error ? reject(error) : resolve(value); }
    function onData(chunk) { for (const c of chunk.toString('utf8')) { if (c === '\u0003') return done(new Error('Cancelled')); if (c === '\r' || c === '\n') return done(); if (c === '\u007f' || c === '\b') value = value.slice(0, -1); else if (c >= ' ') value += c; } }
    process.stdin.on('data', onData);
  });
}
const clients = [];
function check(condition, message) { if (!condition) throw new Error(message); console.log(`✓ ${message}`); }
try {
  console.log('This creates one submitted test attempt for user 1. Passwords are not printed or saved.');
  for (let i=1; i<=2; i++) {
    const email = await rl.question(`Test user ${i} email: `);
    const pass = await password(`Test user ${i} password: `);
    const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {auth:{persistSession:false,autoRefreshToken:false}});
    const { data, error } = await client.auth.signInWithPassword({email, password:pass});
    if (error) throw new Error(`User ${i} sign-in failed: ${error.message}`);
    clients.push({client, id:data.user.id});
    console.log(`✓ User ${i} signed in`);
  }
  check(clients[0].id !== clients[1].id, 'The accounts are distinct');
  const [a,b] = clients.map(x => x.client);
  const created = await a.rpc('start_attempt'); if (created.error) throw created.error;
  const attempt = created.data;
  check(attempt?.assessment?.questions?.length === 37, 'Server created an attempt with 37 questions');
  const response = {answer:'test response',reasoning:'',confidence:'unsure',language:false,glossary:[]};
  const saved = await a.rpc('save_response',{attempt:attempt.id,expected_version:attempt.version,question:'MB-DIAG-001',response});
  check(!saved.error && saved.data.responses['MB-DIAG-001'].answer === response.answer, 'User 1 saved a response');
  const reload = await a.from('attempts').select('*').eq('id',attempt.id).single();
  check(!reload.error && reload.data.responses['MB-DIAG-001'].answer === response.answer, 'Response survives a fresh read');
  const otherRead = await b.from('attempts').select('id').eq('id',attempt.id);
  check(!otherRead.error && otherRead.data.length === 0, 'User 2 cannot read user 1’s attempt');
  const otherEvents = await b.from('response_events').select('id').eq('attempt_id',attempt.id);
  check(!otherEvents.error && otherEvents.data.length === 0, 'User 2 cannot read user 1’s events');
  const otherWrite = await b.rpc('save_response',{attempt:attempt.id,expected_version:saved.data.version,question:'MB-DIAG-001',response});
  check(!!otherWrite.error, 'User 2 cannot change user 1’s attempt');
  const stale = await a.rpc('save_response',{attempt:attempt.id,expected_version:attempt.version,question:'MB-DIAG-001',response});
  check(!!stale.error, 'A stale save is rejected');
  const submitted = await a.rpc('submit_attempt',{attempt:attempt.id,expected_version:saved.data.version});
  check(!submitted.error && submitted.data.submitted_at, 'User 1 can submit');
  const after = await a.rpc('save_response',{attempt:attempt.id,expected_version:submitted.data.version,question:'MB-DIAG-001',response});
  check(!!after.error, 'A submitted attempt cannot be changed');
  console.log('All two-user API checks passed.');
} finally { rl.close(); await Promise.allSettled(clients.map(({client})=>client.auth.signOut())); }
