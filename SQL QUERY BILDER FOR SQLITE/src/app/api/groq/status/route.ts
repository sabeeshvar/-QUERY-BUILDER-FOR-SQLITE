import { NextRequest, NextResponse } from 'next/server';
import { testGroqConnection } from '@/lib/groq/client';

export async function GET(req: NextRequest) {
  try {
    const testResult = await testGroqConnection();
    const activeModel = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
    
    return NextResponse.json({
      configured: testResult.success,
      activeModel,
      message: testResult.message,
      supportedModels: [
        { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Recommended)' },
        { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant (Ultra Fast)' },
        { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B (32k Context)' },
        { id: 'gemma2-9b-it', name: 'Gemma 2 9B IT' },
        { id: 'llama-guard-3-8b', name: 'Llama Guard 3 8B (Safety Focused)' }
      ]
    });
  } catch (error: any) {
    return NextResponse.json(
      { configured: false, error: error.message || 'Error checking Groq API status' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, model } = body;

    const testResult = await testGroqConnection(apiKey, model);
    return NextResponse.json(testResult);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to test Groq API key.' },
      { status: 500 }
    );
  }
}
