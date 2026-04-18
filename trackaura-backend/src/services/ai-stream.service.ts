import { Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Streams a Gemini response to the client using Server-Sent Events (SSE).
 *
 * Sets up SSE headers, calls Gemini's streamGenerateContent,
 * and pipes each text chunk to the client in real-time.
 *
 * @param prompt - The full prompt to send to Gemini (with memory context prepended)
 * @param res - Express response object (will be used for SSE streaming)
 * @returns The complete assembled response text
 */
export async function streamGeminiResponse(prompt: string, res: Response): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
  res.flushHeaders();

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' }, { apiVersion: 'v1beta' });

  let fullText = '';

  try {
    const result = await model.generateContentStream(prompt);

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullText += text;
        // Send SSE event
        res.write(`data: ${JSON.stringify({ type: 'chunk', content: text })}\n\n`);
      }
    }

    // Send completion event
    res.write(`data: ${JSON.stringify({ type: 'done', content: fullText })}\n\n`);
    res.end();

    return fullText;
  } catch (error: any) {
    console.error('Gemini streaming error:', error.message || error);

    const isRateLimit = error.message?.includes('429') || error.message?.includes('retryDelay');
    const userMsg = isRateLimit 
      ? 'I am currently receiving too many requests! Please wait about 60 seconds and try asking me again. ⏳'
      : 'I apologize, but I\'m having trouble connecting right now. Please try again in a moment. 🔌';

    // If we haven't sent any data yet, try non-streaming fallback
    if (!fullText) {
      try {
        if (isRateLimit) throw new Error('Short-circuiting fallback due to rate limit');
        const fallbackResult = await model.generateContent(prompt);
        const fallbackText = fallbackResult.response.text();

        res.write(`data: ${JSON.stringify({ type: 'chunk', content: fallbackText })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done', content: fallbackText })}\n\n`);
        res.end();

        return fallbackText;
      } catch (fallbackError) {
        res.write(`data: ${JSON.stringify({ type: 'error', content: userMsg })}\n\n`);
        res.end();
        return userMsg;
      }
    }

    // If we already sent partial data, just close gracefully
    res.write(`data: ${JSON.stringify({ type: 'error', content: '\n\n' + userMsg })}\n\n`);
    res.end();
    return fullText;
  }
}
