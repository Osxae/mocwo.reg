const http = require('http');

function post(data) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(data);
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function getUsers() {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:3000/api/users', (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

(async () => {
  try {
    const postResp = await post({ name: 'Automated Test Full', level: '400', residence: 'RunTown', email: 'auto-full@test.local', school: 'RunTown School' });
    console.log('POST ->', postResp.status, postResp.body);

    const usersResp = await getUsers();
    console.log('GET ->', usersResp.status, usersResp.body);
  } catch (err) {
    console.error('Error during tests', err.message || err);
  }
})();
