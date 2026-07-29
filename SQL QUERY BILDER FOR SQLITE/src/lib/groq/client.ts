import Groq from 'groq-sdk';
import { LLMQueryResponse } from '@/types';

export async function generateSqlFromNL(
  schemaSummaryText: string,
  userQuestion: string,
  overrideApiKey?: string,
  overrideModel?: string
): Promise<LLMQueryResponse> {
  const apiKey = overrideApiKey || process.env.GROQ_API_KEY;
  const modelName = overrideModel || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  const systemPrompt = `You are a schema-grounded SQLite text-to-SQL assistant.
Your job is to generate a safe, valid SQLite SELECT query based only on the provided schema and user request.

Rules:
- Use only SQLite syntax
- Use only tables and columns that exist in the schema
- If a join is needed, use the most logical foreign-key-based join
- Never generate INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, ATTACH, DETACH, REINDEX, VACUUM, or PRAGMA write operations
- Only generate one single SQL statement
- Prefer explicit column names over SELECT *
- Add LIMIT 100 if the user did not specify a limit
- If the request is ambiguous, still return the best query but mark confidence as "medium" or "low"
- Return valid JSON only
- Do not wrap JSON in markdown

Return JSON in exactly this format:
{
  "sql": "SELECT ...",
  "explanation": "plain English explanation",
  "confidence": "high | medium | low",
  "tables_used": ["table1", "table2"],
  "warnings": ["optional warning 1", "optional warning 2"]
}`;

  const userPrompt = `DATABASE SCHEMA:\n${schemaSummaryText}\n\nUSER QUESTION:\n${userQuestion}`;

  // If no valid Groq API Key is supplied, provide intelligent schema-aware fallback logic
  if (!apiKey || apiKey === 'gsk_your_groq_api_key_here') {
    return generateLocalFallbackSql(schemaSummaryText, userQuestion);
  }

  try {
    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      model: modelName,
      temperature: 0.1,
      response_format: { type: 'json_object' },
    });

    const rawResponse = completion.choices[0]?.message?.content || '{}';
    // Clean any accidental markdown fence if present
    const cleanedJson = rawResponse.replace(/```json\n?|\n?```/g, '').trim();

    const parsed: LLMQueryResponse = JSON.parse(cleanedJson);

    if (!parsed.sql || typeof parsed.sql !== 'string') {
      throw new Error('LLM JSON response missing valid "sql" property.');
    }

    return {
      sql: parsed.sql.trim(),
      explanation: parsed.explanation || 'Query generated from schema analysis.',
      confidence: parsed.confidence || 'high',
      tables_used: Array.isArray(parsed.tables_used) ? parsed.tables_used : [],
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    };
  } catch (error: any) {
    console.error('Groq SDK API error:', error);
    // Fallback to schema-based generator if LLM fails or hits rate limit
    const fallback = generateLocalFallbackSql(schemaSummaryText, userQuestion);
    fallback.warnings = [
      `Groq API Error: ${error?.message || 'Failed to communicate with Groq API.'}`,
      ...(fallback.warnings || []),
    ];
    return fallback;
  }
}

/**
 * Test Groq API connection with a given key or system key.
 */
export async function testGroqConnection(apiKey?: string, modelName?: string): Promise<{ success: boolean; model: string; message: string }> {
  const key = apiKey || process.env.GROQ_API_KEY;
  const model = modelName || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  if (!key || key === 'gsk_your_groq_api_key_here') {
    return {
      success: false,
      model,
      message: 'No Groq API Key configured in environment or settings.',
    };
  }

  try {
    const groq = new Groq({ apiKey: key });
    const res = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Say "Groq connected successfully!"' }],
      model,
      max_tokens: 20,
    });

    const reply = res.choices[0]?.message?.content?.trim() || 'Connected';
    return {
      success: true,
      model,
      message: reply,
    };
  } catch (err: any) {
    return {
      success: false,
      model,
      message: err?.message || 'Failed to authenticate with Groq API.',
    };
  }
}

/**
 * Intelligent local schema-aware SQL generator for fallback or offline demo mode.
 */
function generateLocalFallbackSql(schemaText: string, userQuestion: string): LLMQueryResponse {
  // Extract table names from schema string
  const tableMatches = [...schemaText.matchAll(/TABLE\s+([a-zA-Z0-9_]+)/g)];
  const tables = tableMatches.map(m => m[1]);

  if (tables.length === 0) {
    return {
      sql: 'SELECT 1 AS status',
      explanation: 'No tables found in extracted schema.',
      confidence: 'low',
      tables_used: [],
      warnings: ['Schema contains no valid user tables.'],
    };
  }

  const primaryTable = tables[0];
  const qLower = userQuestion.toLowerCase();

  // Find matching table based on question keywords
  let selectedTable = primaryTable;
  for (const t of tables) {
    if (qLower.includes(t.toLowerCase()) || qLower.includes(t.toLowerCase().replace(/s$/, ''))) {
      selectedTable = t;
      break;
    }
  }

  let sql = `SELECT * FROM "${selectedTable}" LIMIT 100`;
  let explanation = `Retrieved all records from table "${selectedTable}" capped at 100 rows.`;
  let confidence: 'high' | 'medium' | 'low' = 'medium';

  if (qLower.includes('count') || qLower.includes('how many')) {
    sql = `SELECT COUNT(*) AS total_count FROM "${selectedTable}"`;
    explanation = `Counted total entries in "${selectedTable}".`;
    confidence = 'high';
  }

  return {
    sql,
    explanation: `${explanation} (Note: Generated using schema heuristic fallback. Add your GROQ_API_KEY for full AI capability).`,
    confidence,
    tables_used: [selectedTable],
    warnings: ['Groq API Key not detected in environment - generated via intelligent schema fallback engine.'],
  };
}
