require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('No API key');

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    console.log('Calling Gemini stream...');
    const result = await model.generateContentStream('Say hello in 5 words');
    
    for await (const chunk of result.stream) {
      console.log('CHUNK:', chunk.text());
    }
  } catch (err) {
    console.error('ERROR OBJECT:', err.message);
  }
}
test();
