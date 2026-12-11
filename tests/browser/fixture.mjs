import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

export const fixtureOrigin = 'https://mathbridge-fixture.test';

// Each browser signs in independently. Both read and write the same versioned attempt.
export async function createFixture() {
  const assessment = JSON.parse(await readFile('curriculum/diagnostic.json', 'utf8'));
  const user = { id: randomUUID(), email: 'learner@example.test', aud: 'authenticated', role: 'authenticated' };
  let attempt;
  const events = [];
  return async (context, saveControl) => {
    await context.route(fixtureOrigin + '/**', async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const args = request.postDataJSON() ?? {};
      const send = (data, status = 200) => route.fulfill({ status, json: data });
      if (path === '/auth/v1/token') {
        const claims = { sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 3600 };
        const jwt = [{ alg: 'HS256', typ: 'JWT' }, claims].map(x => Buffer.from(JSON.stringify(x)).toString('base64url')).join('.') + '.fixture';
        return send({ user, access_token: jwt, token_type: 'bearer', refresh_token: randomUUID(), expires_in: 3600 });
      }
      if (path === '/auth/v1/user') return send(user);
      if (path === '/rest/v1/practice_runs') return send([]);
      if (path === '/rest/v1/attempts') return send(attempt ? [attempt] : []);
      if (path === '/rest/v1/response_events') return send(events);
      if (path === '/rest/v1/rpc/start_attempt') {
        attempt = { id: randomUUID(), assessment, user_id: user.id, version: 0,
          created_at: new Date().toISOString(), submitted_at: null, responses: {} };
        return send(attempt);
      }
      if (args.attempt !== attempt?.id || args.expected_version !== attempt?.version || attempt?.submitted_at) {
        return send({ code: 'P0001', message: 'Attempt changed, submitted, or unavailable' }, 400);
      }
      if (path === '/rest/v1/rpc/save_response') {
        if (saveControl.next) {
          const handle = saveControl.next;
          saveControl.next = null;
          if (!await handle()) return send({code:'P0001', message:'Synthetic save failure'}, 400);
        }
        attempt.responses[args.question] = args.response;
        events.push({ question_id: args.question, response: args.response, created_at: new Date().toISOString() });
      } else if (path === '/rest/v1/rpc/submit_attempt') {
        attempt.submitted_at = new Date().toISOString();
      } else return send({ message: 'Unhandled fixture request' }, 404);
      attempt.version++;
      return send(attempt);
    });
  };
}
