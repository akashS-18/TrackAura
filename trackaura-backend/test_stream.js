const jwt = require('jsonwebtoken');
require('dotenv').config();

async function test() {
  const token = jwt.sign({ userId: '65eef8b5a1b2c3d4e5f6a7b8' }, process.env.JWT_SECRET);
  console.log('Sending request...');
  
  try {
    const res = await fetch('http://localhost:5000/api/ai/chat-stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ message: 'Why am I slipping?' })
    });

    console.log('STATUS:', res.status);
    const text = await res.text();
    console.log('BODY:', text);

  } catch (err) {
    console.error('ERROR:', err);
  }
}
test();
