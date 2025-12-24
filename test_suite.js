const http = require('http');

function request(options, payload) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    if (payload) req.write(JSON.stringify(payload));
    req.end();
  });
}

function getUsers() {
  return request({ hostname: 'localhost', port: 3000, path: '/api/users', method: 'GET' });
}

function postUser(user) {
  return request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    user
  );
}

(async () => {
  try {
    console.log('Test: fetching initial users');
    const initialResp = await getUsers();
    const initialJson = JSON.parse(initialResp.body || '{}');
    const initialCount = Array.isArray(initialJson.data) ? initialJson.data.length : 0;
    console.log('Initial count:', initialCount);

    const posts = [
      { name: 'AutoTest A', level: '101', residence: 'CityA', email: 'autotestA@example.test', school: 'A School' },
      { name: 'AutoTest B', level: '102', residence: 'CityB', email: 'autotestB@example.test', school: 'B School' },
      { name: 'AutoTest C', level: '103', residence: 'CityC', email: 'autotestC@example.test', school: 'C School' },
    ];

    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      const r = await postUser(p);
      console.log(`POST ${i + 1} ->`, r.status);
      if (r.status !== 200) {
        console.error('POST failed:', r.body);
        process.exit(1);
      }
    }

    console.log('All posts done. Fetching users...');
    const afterResp = await getUsers();
    const afterJson = JSON.parse(afterResp.body || '{}');
    const afterCount = Array.isArray(afterJson.data) ? afterJson.data.length : 0;
    console.log('After count:', afterCount);

    const added = afterCount - initialCount;
    if (added !== posts.length) {
      console.error(`Expected ${posts.length} new rows, found ${added}`);
      process.exit(1);
    }

    const lastRows = afterJson.data.slice(-posts.length);
    for (let i = 0; i < posts.length; i++) {
      const posted = posts[i];
      const row = lastRows[i];
      if (!row) {
        console.error('Missing row for', posted.name);
        process.exit(1);
      }
      if (row.name !== posted.name && row[0] !== posted.name) {
        // Support both object and array formats
        console.error('Row mismatch for', posted.name, 'row:', row);
        process.exit(1);
      }
    }

    console.log('TESTS PASSED: All posts persisted and verified.');
    process.exit(0);
  } catch (err) {
    console.error('Test error:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
