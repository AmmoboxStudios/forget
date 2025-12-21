import Sqids from 'sqids';
import { CloudflareKVStorage } from './storage/cloudflare-kv.js';
import { fireHTML, forgetHTML, stylesCSS } from './assets.js';

const sqids = new Sqids();

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Initialize storage backend
    const storage = new CloudflareKVStorage(env.NOTES);

    // Serve frontend pages
    if (request.method === 'GET' && url.pathname === '/') {
      return new Response(fireHTML, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    if (request.method === 'GET' && url.pathname === '/forget') {
      return new Response(forgetHTML, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    if (request.method === 'GET' && url.pathname === '/styles.css') {
      return new Response(stylesCSS, {
        headers: { 'Content-Type': 'text/css' }
      });
    }

    // Branding configuration endpoint
    if (request.method === 'GET' && url.pathname === '/config') {
      return new Response(JSON.stringify({
        companyLogoUrl: env.COMPANY_LOGO_URL || '',
        companySiteUrl: env.COMPANY_SITE_URL || ''
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // API endpoints
    if (request.method === 'POST' && url.pathname === '/create') {
      return await handleCreate(request, storage);
    }

    if (request.method === 'GET' && url.pathname.startsWith('/note/')) {
      return await handleRetrieve(url.pathname.split('/').pop(), storage);
    }

    // Add CORS headers for preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      });
    }

    // For other requests, try to serve static assets from the public directory
    // This is handled automatically by Workers Assets configuration in wrangler.toml
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not found', { status: 404 });
  },
};

async function handleCreate(request, storage) {
  const noteData = await request.json();
  const noteContent = noteData.content;

  if (!noteContent) {
    return new Response('Note content is required', { status: 400 });
  }

  const timestamp = Date.now();
  const noteId = sqids.encode([timestamp]); // Generate a unique ID using sqids
  await storage.put(noteId, noteContent, { expirationTtl: 60 }); // Note expires in 1 minute

  // Set CORS headers to allow cross-origin requests
  return new Response(JSON.stringify({ noteId }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  });
}

async function handleRetrieve(noteId, storage) {
  const noteContent = await storage.get(noteId);

  if (!noteContent) {
    return new Response('Note not found or already read', { status: 404 });
  }

  await storage.delete(noteId); // Self-destruct note after reading

  // Set CORS headers to allow cross-origin requests
  return new Response(JSON.stringify({ content: noteContent }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  });
}
