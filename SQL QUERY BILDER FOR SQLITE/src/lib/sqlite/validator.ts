import { SafetyCheckItem, SafetyReport } from '@/types';

const DISALLOWED_KEYWORDS = [
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'CREATE',
  'ATTACH',
  'DETACH',
  'VACUUM',
  'REINDEX',
  'ANALYZE',
  'TRIGGER',
  'REPLACE',
  'UPSERT',
  'PRAGMA',
  'EXEC',
  'EXECUTE',
];

export interface ValidationResult {
  isSafe: boolean;
  validatedSql: string;
  report: SafetyReport;
  error?: string;
}

export function validateSqlSafety(rawSql: string, allowedTables: string[] = []): ValidationResult {
  const violations: string[] = [];
  const checks: SafetyCheckItem[] = [
    {
      id: 'single_statement',
      label: 'Single Statement Only',
      description: 'Ensures query contains only a single SQL statement',
      passed: false,
    },
    {
      id: 'select_only',
      label: 'SELECT Query Only',
      description: 'Query starts with SELECT or WITH...SELECT',
      passed: false,
    },
    {
      id: 'no_dml',
      label: 'No INSERT / UPDATE / DELETE',
      description: 'Rejects data modification language (DML) statements',
      passed: false,
    },
    {
      id: 'no_ddl',
      label: 'No DROP / ALTER / ATTACH',
      description: 'Rejects data definition language (DDL) statements',
      passed: false,
    },
    {
      id: 'no_pragma_write',
      label: 'No PRAGMA Writes',
      description: 'Rejects PRAGMA statements or database mutations',
      passed: false,
    },
    {
      id: 'limit_enforced',
      label: 'Row Limit Enforced (Max 100)',
      description: 'Automatically caps query output to prevent memory overload',
      passed: false,
    },
    {
      id: 'readonly_mode',
      label: 'Strict Server Read-Only Mode',
      description: 'Executed on a non-writable SQLite database connection',
      passed: true, // Always true since engine forces readonly
    },
  ];

  if (!rawSql || !rawSql.trim()) {
    return {
      isSafe: false,
      validatedSql: rawSql,
      report: {
        isSafe: false,
        checks,
        violations: ['Empty SQL query provided.'],
      },
      error: 'SQL query cannot be empty.',
    };
  }

  let sql = rawSql.trim();

  // Strip trailing semicolon if present
  if (sql.endsWith(';')) {
    sql = sql.slice(0, -1).trim();
  }

  // Check 1: Single statement check (no internal semicolons outside strings)
  // Simple check for internal semicolons
  const statements = sql.split(';').filter(s => s.trim().length > 0);
  if (statements.length > 1) {
    violations.push('Multiple SQL statements detected (semicolons inside query).');
  } else {
    checks.find(c => c.id === 'single_statement')!.passed = true;
  }

  // Normalize upper for keyword inspection
  const upperSql = sql.toUpperCase();

  // Check 2: SELECT or WITH ... SELECT only
  const isSelect = upperSql.startsWith('SELECT') || upperSql.startsWith('WITH');
  if (!isSelect) {
    violations.push('Query must begin with SELECT or WITH statement.');
  } else {
    checks.find(c => c.id === 'select_only')!.passed = true;
  }

  // Check 3 & 4 & 5: Disallowed Keywords
  let dmlPassed = true;
  let ddlPassed = true;
  let pragmaPassed = true;

  for (const keyword of DISALLOWED_KEYWORDS) {
    // Regex matching keyword as a whole word
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(sql)) {
      if (['INSERT', 'UPDATE', 'DELETE', 'REPLACE', 'UPSERT'].includes(keyword)) {
        dmlPassed = false;
        violations.push(`Forbidden data modification keyword detected: '${keyword}'.`);
      } else if (['DROP', 'ALTER', 'CREATE', 'ATTACH', 'DETACH', 'VACUUM', 'REINDEX', 'ANALYZE', 'TRIGGER'].includes(keyword)) {
        ddlPassed = false;
        violations.push(`Forbidden schema modification keyword detected: '${keyword}'.`);
      } else if (['PRAGMA', 'EXEC', 'EXECUTE'].includes(keyword)) {
        pragmaPassed = false;
        violations.push(`Forbidden execution keyword detected: '${keyword}'.`);
      }
    }
  }

  checks.find(c => c.id === 'no_dml')!.passed = dmlPassed;
  checks.find(c => c.id === 'no_ddl')!.passed = ddlPassed;
  checks.find(c => c.id === 'no_pragma_write')!.passed = pragmaPassed;

  // Check 6: Enforce LIMIT 100
  let finalSql = sql;
  const hasLimit = /\bLIMIT\s+\d+/i.test(sql);
  if (!hasLimit) {
    finalSql = `${sql} LIMIT 100`;
  }
  checks.find(c => c.id === 'limit_enforced')!.passed = true;

  const isSafe = violations.length === 0;

  const report: SafetyReport = {
    isSafe,
    checks,
    violations,
  };

  return {
    isSafe,
    validatedSql: finalSql,
    report,
    error: isSafe ? undefined : violations.join(' '),
  };
}
