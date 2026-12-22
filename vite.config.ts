import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
// @ts-ignore
import Database from 'better-sqlite3';
import fs from 'fs';

const knowledgeSearchPlugin = () => ({
  name: 'knowledge-search',
  configureServer(server: any) {
    server.middlewares.use('/api/knowledge/search', (req: any, res: any) => {
      res.setHeader('Content-Type', 'application/json');
      
      const url = new URL(req.originalUrl || req.url, `http://${req.headers.host || 'localhost'}`);
      const query = url.searchParams.get('q');
      
      if (!query) {
        res.end(JSON.stringify([]));
        return;
      }
      
      try {
        if (!fs.existsSync('powerguard_knowledge.db')) {
          res.end(JSON.stringify([{
            source_file: 'SYSTEM',
            content: 'The knowledge index does not exist yet. Please run the indexing script.'
          }]));
          return;
        }

        const db = new Database('powerguard_knowledge.db', { readonly: true });
        
        // Basic full text search query formatting to avoid syntax errors on special chars
        const safeQuery = query.replace(/[^a-zA-Z0-9 ]/g, ' ').trim().split(/\s+/).map(w => w + '*').join(' OR ');
        
        if (!safeQuery) {
          res.end(JSON.stringify([]));
          return;
        }

        const stmt = db.prepare(`SELECT source_file, content FROM knowledge_fts WHERE knowledge_fts MATCH ? ORDER BY rank LIMIT 10`);
        const results = stmt.all(safeQuery);
        db.close();
        
        res.end(JSON.stringify(results));
      } catch (err: any) {
        console.error('Search error:', err);
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), knowledgeSearchPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: { '/api/v1': 'http://127.0.0.1:8000' },
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
