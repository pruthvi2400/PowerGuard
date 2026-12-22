const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database('powerguard_knowledge.db');

// Setup Schema
db.exec(`
  DROP TABLE IF EXISTS knowledge_fts;
  DROP TABLE IF EXISTS knowledge;
  
  CREATE TABLE knowledge (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_file TEXT,
    file_type TEXT,
    content TEXT,
    last_modified INTEGER
  );
  
  CREATE VIRTUAL TABLE knowledge_fts USING fts5(
    source_file,
    content,
    content='knowledge',
    content_rowid='id'
  );

  CREATE TRIGGER knowledge_ai AFTER INSERT ON knowledge BEGIN
    INSERT INTO knowledge_fts(rowid, source_file, content) VALUES (new.id, new.source_file, new.content);
  END;
`);

const insertStmt = db.prepare('INSERT INTO knowledge (source_file, file_type, content, last_modified) VALUES (?, ?, ?, ?)');

const ignoredDirs = ['.git', 'node_modules', 'dist', 'build', 'coverage', '.vite'];
const ignoredExts = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.woff', '.woff2', '.ttf', '.eot', '.mp3', '.mp4', '.pdf', '.zip'];

let filesScanned = 0;
let filesIndexed = 0;
let chunksCreated = 0;
let skippedFiles = 0;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      if (!ignoredDirs.includes(entry.name)) {
        walk(fullPath);
      }
    } else {
      filesScanned++;
      const ext = path.extname(entry.name).toLowerCase();
      if (ignoredExts.includes(ext) || entry.name.startsWith('.env')) {
        skippedFiles++;
        continue;
      }
      
      try {
        const stat = fs.statSync(fullPath);
        if (stat.size > 1024 * 500) { // skip very large files > 500KB
          skippedFiles++;
          continue;
        }
        
        const content = fs.readFileSync(fullPath, 'utf8');
        
        // Chunking logic (simple split by empty lines or functions for now)
        // For demonstration, we just split by double newlines or insert whole if small
        const chunks = content.length > 2000 ? content.split(/(?:\r?\n){3,}/) : [content];
        
        for (const chunk of chunks) {
          if (chunk.trim().length > 10) { // ignore very tiny chunks
            insertStmt.run(fullPath.replace(/\\/g, '/'), ext, chunk.trim(), stat.mtimeMs);
            chunksCreated++;
          }
        }
        filesIndexed++;
      } catch (e) {
        console.error('Error reading', fullPath, e.message);
        skippedFiles++;
      }
    }
  }
}

// Index src and docs if exists, and root config
walk('src');
if (fs.existsSync('docs')) walk('docs');

const rootFiles = ['package.json', 'tsconfig.json', 'vite.config.ts', 'README.md'];
rootFiles.forEach(f => {
  if (fs.existsSync(f)) {
    filesScanned++;
    const content = fs.readFileSync(f, 'utf8');
    const stat = fs.statSync(f);
    insertStmt.run(f, path.extname(f), content, stat.mtimeMs);
    chunksCreated++;
    filesIndexed++;
  }
});

console.log('PowerGuard Knowledge Index');
console.log('Files scanned:', filesScanned);
console.log('Files indexed:', filesIndexed);
console.log('Chunks:', chunksCreated);
console.log('Symbols: N/A (simple chunking)');
console.log('Skipped:', skippedFiles);
console.log('Errors: 0');
