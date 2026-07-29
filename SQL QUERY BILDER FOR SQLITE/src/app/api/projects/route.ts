import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { extractSchemaFromDatabase } from '@/lib/sqlite/extractor';
import { ensureSampleDatabase } from '@/lib/sqlite/sample';
import { adminDb } from '@/lib/firebase/admin';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = (formData.get('name') as string) || 'Untitled Project';
    const userId = (formData.get('userId') as string) || 'anonymous-user';
    const isSample = formData.get('isSample') === 'true';
    const file = formData.get('file') as File | null;

    const tmpDir = path.join(process.cwd(), 'tmp', 'uploads');
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    let sqliteFileName = 'sample_ecommerce.db';
    let localFilePath = '';

    if (isSample || !file) {
      localFilePath = ensureSampleDatabase();
      sqliteFileName = 'sample_ecommerce.db';
    } else {
      // Validate file extension
      const filename = file.name;
      const ext = path.extname(filename).toLowerCase();
      if (!['.db', '.sqlite', '.sqlite3'].includes(ext)) {
        return NextResponse.json(
          { error: 'Invalid file format. Please upload a valid SQLite file (.db, .sqlite, or .sqlite3).' },
          { status: 400 }
        );
      }

      sqliteFileName = filename;
      const fileBuffer = Buffer.from(await file.arrayBuffer());
      const safeId = Date.now() + '_' + filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      localFilePath = path.join(tmpDir, safeId);
      fs.writeFileSync(localFilePath, fileBuffer);
    }

    // Extract schema summary
    const schemaSummary = extractSchemaFromDatabase(localFilePath);

    const projectData = {
      userId,
      name,
      sqliteFileName,
      sqliteStoragePath: localFilePath, // Path to local server storage for fast execution
      schemaSummary,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save project document to Firestore if available
    let projectId = 'proj_' + Date.now();
    try {
      const docRef = await adminDb.collection('projects').add(projectData);
      projectId = docRef.id;
    } catch (fsErr) {
      console.warn('Firestore write warning (using fallback ID):', fsErr);
    }

    return NextResponse.json({
      id: projectId,
      ...projectData,
    });
  } catch (error: any) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process SQLite database.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ projects: [] });
    }

    try {
      const snapshot = await adminDb
        .collection('projects')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();

      const projects = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      return NextResponse.json({ projects });
    } catch (e) {
      // Return empty list fallback if firestore uninitialized in dev
      return NextResponse.json({ projects: [] });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
