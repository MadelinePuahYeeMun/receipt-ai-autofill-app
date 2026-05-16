import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('receipt') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString('base64');
    const mimeType = file.type;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              }
            },
            {
              text: 'Analyze the image. If it is NOT a receipt, return a JSON object with a single key "isReceipt" set to false. If it IS a receipt, extract the following information and return ONLY a valid JSON object with these keys: "isReceipt" (boolean, true), "merchantName" (string), "date" (string, format YYYY-MM-DD), "totalAmount" (number), "currency" (string). Do not include any markdown formatting like ```json.',
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;

    if (!text) {
      throw new Error('No text returned from Gemini API');
    }

    let parsed = {};
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      // Fallback cleanup if the model included markdown blocks despite instructions
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleanText);
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Error processing receipt:', error);
    return NextResponse.json({ error: 'Failed to process receipt' }, { status: 500 });
  }
}
