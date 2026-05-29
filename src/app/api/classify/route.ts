import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'fake-key-for-now',
});

export async function POST(request: Request) {
  try {
    const { title } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // If there is no real key, just return a random difficulty for testing, or handle the error
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is not set. Returning default difficulty.");
      return NextResponse.json({ difficulty: '중간' });
    }

    const prompt = `Analyze the following to-do item and classify its difficulty as exactly one of the following Korean words: "쉬움", "중간", "어려움". 
Do not include any other text in your response. 
To-do item: "${title}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let difficulty = response.text?.trim() || '중간';
    
    if (!['쉬움', '중간', '어려움'].includes(difficulty)) {
        difficulty = '중간';
    }

    return NextResponse.json({ difficulty });
  } catch (error) {
    console.error('Error classifying difficulty:', error);
    return NextResponse.json({ difficulty: '중간', error: 'Failed to classify' }, { status: 500 });
  }
}
