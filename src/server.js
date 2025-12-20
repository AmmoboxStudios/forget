import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import Sqids from 'sqids';
import { RedisStorage } from './storage/redis.js';
import { MemoryStorage } from './storage/memory.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const sqids = new Sqids();

// Configuration from environment variables
const PORT = process.env.PORT || 8787;
const STORAGE_BACKEND = process.env.STORAGE_BACKEND || 'memory';
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const NOTE_TTL = parseInt(process.env.NOTE_TTL || '3600');
const COMPANY_LOGO_URL = process.env.COMPANY_LOGO_URL || '';
const COMPANY_SITE_URL = process.env.COMPANY_SITE_URL || '';

// Initialize storage backend based on configuration
let storage;
if (STORAGE_BACKEND === 'redis') {
  storage = new RedisStorage(REDIS_URL);
  console.log('Using Redis storage backend');
} else {
  storage = new MemoryStorage();
  console.log('Using in-memory storage backend');
}

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', storage: STORAGE_BACKEND });
});

// Branding configuration endpoint
app.get('/config', (req, res) => {
  res.json({
    companyLogoUrl: COMPANY_LOGO_URL,
    companySiteUrl: COMPANY_SITE_URL
  });
});

// Create note endpoint
app.post('/create', async (req, res) => {
  try {
    const noteContent = req.body.content;

    if (!noteContent) {
      return res.status(400).json({ error: 'Note content is required' });
    }

    const timestamp = Date.now();
    const noteId = sqids.encode([timestamp]);
    await storage.put(noteId, noteContent, { expirationTtl: NOTE_TTL });

    res.json({ noteId });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// Retrieve note endpoint
app.get('/note/:noteId', async (req, res) => {
  try {
    const { noteId } = req.params;
    const noteContent = await storage.get(noteId);

    if (!noteContent) {
      return res.status(404).json({ error: 'Note not found or already read' });
    }

    // Self-destruct note after reading
    await storage.delete(noteId);

    res.json({ content: noteContent });
  } catch (error) {
    console.error('Error retrieving note:', error);
    res.status(500).json({ error: 'Failed to retrieve note' });
  }
});

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/fire.html'));
});

app.get('/forget', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/forget.html'));
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Fire-n-Forget backend running on port ${PORT}`);
  console.log(`Storage: ${STORAGE_BACKEND}`);
  console.log(`Note TTL: ${NOTE_TTL} seconds`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  if (storage.disconnect) {
    await storage.disconnect();
  }
  process.exit(0);
});
