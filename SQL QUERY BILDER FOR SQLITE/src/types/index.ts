export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  createdAt: string;
}

export interface TableColumn {
  name: string;
  type: string;
  notNull: boolean;
  defaultValue: string | null;
  isPrimaryKey: boolean;
}

export interface TableForeignKey {
  id: number;
  table: string;
  from: string;
  to: string;
}

export interface TableSchema {
  name: string;
  columns: TableColumn[];
  foreignKeys: TableForeignKey[];
  rowCount?: number;
}

export interface SchemaSummary {
  tables: TableSchema[];
  compactText: string;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  sqliteFileName: string;
  sqliteStoragePath: string;
  schemaSummary: SchemaSummary;
  createdAt: string;
  updatedAt: string;
}

export interface SafetyCheckItem {
  id: string;
  label: string;
  description: string;
  passed: boolean;
}

export interface SafetyReport {
  isSafe: boolean;
  checks: SafetyCheckItem[];
  violations: string[];
}

export interface QueryPlanRow {
  id: number;
  selectid: number;
  order: number;
  from: number;
  detail: string;
}

export interface QueryPlanAnalysis {
  rows: QueryPlanRow[];
  hints: {
    type: 'warning' | 'info' | 'success';
    title: string;
    description: string;
  }[];
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTimeMs: number;
}

export interface LLMQueryResponse {
  sql: string;
  explanation: string;
  confidence: 'high' | 'medium' | 'low';
  tables_used: string[];
  warnings?: string[];
}

export interface QueryLogRecord {
  id?: string;
  projectId: string;
  userQuestion: string;
  generatedSql: string | null;
  explanation: string | null;
  confidence?: 'high' | 'medium' | 'low';
  safetyReport: SafetyReport | null;
  resultPreview: QueryResult | null;
  rowCount: number;
  queryPlan: QueryPlanAnalysis | null;
  status: 'success' | 'error' | 'blocked';
  errorMessage?: string;
  createdAt: string;
}
