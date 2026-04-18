require('dotenv').config();
const fs = require('fs');

async function test() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const response = await fetch(apiEndpoint);
    const data = await response.json();
    fs.writeFileSync('models.txt', data.models.map(m => m.name).join('\n'));
    console.log('models saved');
  } catch (err) {
    console.error('ERROR:', err.message);
  }
}
test();
