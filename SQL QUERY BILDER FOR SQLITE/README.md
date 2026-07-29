# SQL-01: Natural Language SQLite Query Application

**SQL-01** is a full-stack, production-ready web application designed for non-SQL users to query SQLite databases using plain English prompts. Powered by Groq LLM server-side, Firebase, and `better-sqlite3`, it incorporates strict SQL safety validation, `EXPLAIN QUERY PLAN` execution analysis, interactive schema exploration, and persistent query logging.

---

## Key Features

- **Natural Language to SQL**: Converts plain English questions into safe, valid SQLite queries.
- **Strict SQL Safety Engine**:
  - Read-only connection mode (`readonly: true`)
  - Blocks all write operations (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `ATTACH`, `PRAGMA` write, etc.)
  - Single SQL statement enforcement
  - Automatic `LIMIT 100` injection
- **Interactive 3-Panel Workspace**:
  - **Left Sidebar**: Schema Explorer (tables, columns, types, primary keys, foreign key relationships, join hints).
  - **Center Panel**: NL input box, starter prompts, chat history, and dynamic data table.
  - **Right Panel**:
    - **SQL**: Formatted generated query with one-click copy.
    - **Explanation**: Plain-English breakdown of tables, joins, filters, and grouping.
    - **Safety**: Audit report with pass/fail badges.
    - **Query Plan**: `EXPLAIN QUERY PLAN` analysis with automated performance hints (full scan warnings, index usage hints, temp b-trees).
- **Firebase Persistence**: User authentication, project metadata, uploaded file tracking, and query history stored in Firestore.
- **Instant Demo Mode**: Pre-built e-commerce dataset for instant testing without needing an immediate file upload.

---

## Setup & Running Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your credentials:

```bash
cp .env.example .env.local
```

Fill in your configuration:

```env
# Client-side Firebase Config
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Server-side Firebase Admin SDK
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project_id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"

# Groq API Config (Server-Side ONLY)
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Upload & Query a SQLite File

1. Sign in or click **Explore Demo Mode Immediately**.
2. Click **New Project** and upload your `.db`, `.sqlite`, or `.sqlite3` file (or click **Load Sample Database**).
3. Try asking questions in plain English:
   - *"Show all customers who placed more than 5 orders"*
   - *"List the top 10 products by revenue"*
   - *"Show monthly sales totals"*
   - *"Which employees handled the most orders"*
