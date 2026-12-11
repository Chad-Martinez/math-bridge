import { readFile } from 'node:fs/promises';
const env = Object.fromEntries((await readFile('.env','utf8')).trim().split('\n').map(line => { const i=line.indexOf('='); return [line.slice(0,i),line.slice(i+1)] }));
const headers={apikey:env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${env.VITE_SUPABASE_PUBLISHABLE_KEY}`,'Content-Type':'application/json'};
for (const [path,options] of [['attempts?select=*',{}],['response_events?select=*',{}],['rpc/start_attempt',{method:'POST',body:'{}'}]]) {
 const response=await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${path}`,{headers,...options});
 if (response.ok) throw new Error(`Anonymous request unexpectedly succeeded: ${path}`);
 console.log(`${path}: denied (${response.status})`);
}
