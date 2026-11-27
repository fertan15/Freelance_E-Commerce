import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

let genAIClient = null;

/**
 * Lazily initializes and returns the Google GenAI SDK client.
 * Allows the server to boot cleanly when GEMINI_API_KEY is omitted in local dev,
 * throwing a descriptive 503 error only if an AI endpoint is invoked without a key.
 * @returns {GoogleGenAI}
 */
export const getGeminiClient = () => {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      'Gemini AI is not configured. Set GEMINI_API_KEY in your .env file to use AI endpoints.',
      503
    );
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return genAIClient;
};
