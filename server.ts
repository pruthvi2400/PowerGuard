/**
 * PowerGuard India - Full-Stack Express Server
 * 
 * Provides production-ready REST API endpoints and mounts Vite development middleware.
 */

import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// In-memory backend data repository (mirrors storage model)
const mockDb = {
  users: [
    {
      id: 'usr-101',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      mobile: '+91 98450 12345',
      role: 'consumer',
      state: 'Karnataka',
      city: 'Bengaluru'
    }
  ],
  connections: [
    {
      id: 'conn-blr-01',
      userId: 'usr-101',
      consumerName: 'Priya Sharma',
      consumerNumber: 'BESCOM-94821039',
      meterNumber: 'MTR-KA-77291',
      discom: 'BESCOM (Bangalore Electricity Supply Company)',
      connectionType: 'residential',
      status: 'active'
    }
  ],
  outages: [
    {
      id: 'out-2026-0924-01',
      userId: 'usr-101',
      connectionId: 'conn-blr-01',
      outageType: 'complete_blackout',
      startTime: '2026-09-26T18:15:00Z',
      status: 'in_progress',
      description: 'Sudden total power outage affecting entire 12th Main Indiranagar.'
    }
  ]
};

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    platform: 'PowerGuard India',
    version: '1.0.0-week1-foundation',
    timestamp: new Date().toISOString()
  });
});

// REST API routes
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { name, email, mobile, role, state, city } = req.body;
  if (!name || !email || !mobile) {
    return res.status(400).json({ success: false, error: 'Name, email, and mobile are required' });
  }
  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email,
    mobile,
    role: role || 'consumer',
    state: state || 'Karnataka',
    city: city || 'Bengaluru'
  };
  mockDb.users.push(newUser);
  res.status(201).json({ success: true, data: newUser });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { identifier } = req.body;
  const user = mockDb.users.find(u => u.email === identifier || u.mobile === identifier);
  if (!user) {
    return res.status(401).json({ success: false, error: 'User not found' });
  }
  res.json({ success: true, data: user });
});

app.get('/api/connections', (req: Request, res: Response) => {
  res.json({ success: true, data: mockDb.connections });
});

app.post('/api/connections', (req: Request, res: Response) => {
  const conn = { ...req.body, id: `conn-${Date.now()}` };
  mockDb.connections.push(conn);
  res.status(201).json({ success: true, data: conn });
});

app.get('/api/outages', (req: Request, res: Response) => {
  res.json({ success: true, data: mockDb.outages });
});

app.post('/api/outages', (req: Request, res: Response) => {
  const outage = { ...req.body, id: `out-${Date.now()}`, status: 'reported' };
  mockDb.outages.push(outage);
  res.status(201).json({ success: true, data: outage });
});

// Mount Vite or serve static assets in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    // In dev, if running tsx server.ts, mount Vite
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      // Fallback if imported inside pure Vite
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PowerGuard India server running on http://0.0.0.0:${PORT}`);
  });
}

// Only auto-start if invoked directly as server
if (process.env.RUN_SERVER === 'true') {
  startServer();
}

export default app;
