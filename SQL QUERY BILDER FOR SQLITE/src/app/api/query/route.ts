import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { generateSqlFromNL } from '@/lib/groq/client';
import { validateSqlSafety } from '@/lib/sqlite/validator';
import { executeSqlWithPlan } from '@/lib/sqlite/executor';
import { extractSchemaFromDatabase } from '@/lib/sqlite/extractor';
import { ensureSampleDatabase } from '@/lib/sqlite/sample';
import { adminDb } from '@/lib/firebase/admin';
import { QueryLogRecord } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, userQuestion, sqliteStoragePath, schemaSummaryText, apiKey, groqModel } = body;

    if (!userQuestion || typeof userQuestion !== 'string' || !userQuestion.trim()) {
      return NextResponse.json({ error: 'Please enter a valid natural language question.' }, { status: 400 });
    }

    // Determine database path
    let dbPath = sqliteStoragePath;
    if (!dbPath || !fs.existsSync(dbPath)) {
      dbPath = ensureSampleDatabase();
    }

    // Extract schema summary text if not supplied
    let compactSchemaText = schemaSummaryText;
    if (!compactSchemaText) {
      const schemaData = extractSchemaFromDatabase(dbPath);
      compactSchemaText = schemaData.compactText;
    }

    // Step 1: Call Groq API server-side
    const llmResponse = await generateSqlFromNL(compactSchemaText, userQuestion, apiKey, groqModel);

    // Step 2: Validate SQL safety
    const validation = validateSqlSafety(llmResponse.sql);

    // Prepare query log document
    const queryRecord: QueryLogRecord = {
      projectId: projectId || 'demo',
      userQuestion: userQuestion.trim(),
      generatedSql: llmResponse.sql,
      explanation: llmResponse.explanation,
      confidence: llmResponse.confidence,
      safetyReport: validation.report,
      resultPreview: null,
      rowCount: 0,
      queryPlan: null,
      status: validation.isSafe ? 'success' : 'blocked',
      errorMessage: validation.error,
      createdAt: new Date().toISOString(),
    };

    // If safety validation failed, return immediately with blocked status
    if (!validation.isSafe) {
      // Save log to Firestore async
      saveQueryLog(projectId, queryRecord);
      return NextResponse.json(queryRecord);
    }

    // Step 3: Execute SQL safely and retrieve query plan
    try {
      const { result, planAnalysis } = executeSqlWithPlan(dbPath, validation.validatedSql);

      queryRecord.generatedSql = validation.validatedSql;
      queryRecord.resultPreview = result;
      queryRecord.rowCount = result.rowCount;
      queryRecord.queryPlan = planAnalysis;
      queryRecord.status = 'success';

      saveQueryLog(projectId, queryRecord);
      return NextResponse.json(queryRecord);
    } catch (execErr: any) {
      queryRecord.status = 'error';
      queryRecord.errorMessage = execErr.message || 'SQLite query execution error.';

      saveQueryLog(projectId, queryRecord);
      return NextResponse.json(queryRecord, { status: 200 }); // Return 200 so UI displays structured error card
    }
  } catch (error: any) {
    console.error('API Query Route Error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred while processing your request.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json({ queries: [] });
    }

    try {
      const snapshot = await adminDb
        .collection('projects')
        .doc(projectId)
        .collection('queries')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      const queries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      return NextResponse.json({ queries });
    } catch (e) {
      return NextResponse.json({ queries: [] });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function saveQueryLog(projectId: string | undefined, record: QueryLogRecord) {
  if (!projectId || projectId === 'demo') return;
  try {
    await adminDb.collection('projects').doc(projectId).collection('queries').add(record);
  } catch (e) {
    console.warn('Could not save query history log to Firestore:', e);
  }
}
