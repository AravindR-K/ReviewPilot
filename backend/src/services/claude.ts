import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config.js';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

// Map our internal model names to Gemini model IDs
// 'haiku' (fast/cheap) → gemini-1.5-flash
// 'sonnet' (quality)   → gemini-1.5-pro
function getModelId(model: 'haiku' | 'sonnet'): string {
  return model === 'haiku' ? 'gemini-1.5-flash' : 'gemini-1.5-pro';
}

export async function callClaude(prompt: string, model: 'haiku' | 'sonnet' = 'haiku'): Promise<string> {
  const geminiModel = genAI.getGenerativeModel({ model: getModelId(model) });
  const result = await geminiModel.generateContent(prompt);
  return result.response.text();
}

export async function callClaudeJSON<T>(prompt: string, model: 'haiku' | 'sonnet' = 'haiku'): Promise<T> {
  // Ask Gemini to return only JSON
  const jsonPrompt = prompt + '\n\nIMPORTANT: Return ONLY raw JSON. No markdown, no code blocks, no explanation.';
  const response = await callClaude(jsonPrompt, model);

  // Strip any accidental markdown code fences
  const cleaned = response
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  return JSON.parse(cleaned) as T;
}
