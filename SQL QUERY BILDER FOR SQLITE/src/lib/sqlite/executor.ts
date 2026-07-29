import Database from 'better-sqlite3';
import { QueryPlanAnalysis, QueryPlanRow, QueryResult } from '@/types';

export function executeSqlWithPlan(dbPath: string, validatedSql: string): {
  result: QueryResult;
  planAnalysis: QueryPlanAnalysis;
} {
  let db: Database.Database | null = null;
  const startTime = Date.now();

  try {
    db = new Database(dbPath, { readonly: true, fileMustExist: true });

    // 1. Run EXPLAIN QUERY PLAN
    const explainSql = `EXPLAIN QUERY PLAN ${validatedSql}`;
    let planRows: QueryPlanRow[] = [];
    try {
      planRows = db.prepare(explainSql).all() as QueryPlanRow[];
    } catch (e) {
      planRows = [];
    }

    // Analyze query plan rows for performance hints
    const hints: QueryPlanAnalysis['hints'] = [];

    let hasFullScan = false;
    let hasIndexSearch = false;
    let hasTempBTree = false;

    for (const row of planRows) {
      const detailUpper = (row.detail || '').toUpperCase();
      if (detailUpper.includes('SCAN TABLE') || detailUpper.includes('SCAN ')) {
        hasFullScan = true;
      }
      if (detailUpper.includes('USING INDEX') || detailUpper.includes('SEARCH TABLE')) {
        hasIndexSearch = true;
      }
      if (detailUpper.includes('USE TEMP B-TREE')) {
        hasTempBTree = true;
      }
    }

    if (hasFullScan) {
      hints.push({
        type: 'warning',
        title: 'Full Table Scan Detected',
        description: 'SQLite will scan all rows in a table. Adding an index on filtered or joined columns will optimize speed.',
      });
    }

    if (hasTempBTree) {
      hints.push({
        type: 'warning',
        title: 'Temporary B-Tree Created',
        description: 'Query requires creating a temporary B-Tree for ORDER BY or GROUP BY operations.',
      });
    }

    if (hasIndexSearch) {
      hints.push({
        type: 'success',
        title: 'Optimal Index Usage',
        description: 'Query successfully utilizes an existing index for fast lookup.',
      });
    } else if (!hasFullScan && !hasTempBTree) {
      hints.push({
        type: 'info',
        title: 'Direct Query Execution',
        description: 'Query plan is simple and efficiently dispatched by SQLite engine.',
      });
    }

    const planAnalysis: QueryPlanAnalysis = {
      rows: planRows,
      hints,
    };

    // 2. Execute main query
    const statement = db.prepare(validatedSql);
    const rawRows = statement.all() as Record<string, any>[];

    const columns = statement.columns().map(c => c.name);
    const rowCount = rawRows.length;
    const executionTimeMs = Date.now() - startTime;

    return {
      result: {
        columns,
        rows: rawRows,
        rowCount,
        executionTimeMs,
      },
      planAnalysis,
    };
  } finally {
    if (db) {
      db.close();
    }
  }
}
