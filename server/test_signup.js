

async function testSignup() {
  try {
    const res = await fetch('http://127.0.0.1:3000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Native',
        email: 'native@example.com',
        password: 'password123'
      })
    });
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}
testSignup();
