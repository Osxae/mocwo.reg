(async () => {
  // Simulate browser form submit using fetch (node 18+ has global fetch)
  const payload = {
    name: 'Simulated Browser',
    level: '300',
    residence: 'SimTown',
    email: 'sim@browser.test',
    school: 'Simulated School'
  };

  try {
    const res = await fetch('http://localhost:3000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    console.log('POST status:', res.status);
    const json = await res.json().catch(() => null);
    console.log('POST response:', json);

    // Verify via authenticated users fetch
    const creds = Buffer.from('mocwo:mocwo123').toString('base64');
    const usersRes = await fetch('http://localhost:3000/api/users', {
      headers: { 'Authorization': 'Basic ' + creds }
    });
    console.log('GET /api/users status:', usersRes.status);
    const users = await usersRes.json().catch(() => null);
    console.log('GET /api/users body:', users);
  } catch (err) {
    console.error('Simulation error:', err.message || err);
  }
})();
