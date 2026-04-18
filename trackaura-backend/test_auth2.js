async function test() {
  try {
    const email = 'testuser123@example.com';
    const password = 'testpassword123';
    
    // Register
    console.log("Registering...");
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email, password })
    });
    console.log("Register status:", regRes.status, await regRes.text());

    // Login
    console.log("Logging in...");
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    console.log("Login status:", loginRes.status, await loginRes.text());
  } catch (err) {
    console.log("Script failed:", err.message);
  }
}
test();
