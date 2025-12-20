/**
 * API client for Forget backend
 * Uses native fetch (available in Node.js 18+)
 */

/**
 * Create a new encrypted note
 * @param {string} baseUrl - Backend URL (e.g., http://localhost:8081)
 * @param {string} encryptedContent - Base64-encoded encrypted content
 * @returns {Promise<{noteId: string}>} The created note ID
 */
export async function createNote(baseUrl, encryptedContent) {
  const url = `${baseUrl}/create`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content: encryptedContent }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create note: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Retrieve an encrypted note (note is deleted after retrieval)
 * @param {string} baseUrl - Backend URL
 * @param {string} noteId - The note ID to retrieve
 * @returns {Promise<{content: string}>} The encrypted note content
 */
export async function getNote(baseUrl, noteId) {
  const url = `${baseUrl}/note/${noteId}`;

  const response = await fetch(url, {
    method: 'GET',
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Note not found or already read');
    }
    const errorText = await response.text();
    throw new Error(`Failed to retrieve note: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Check backend health status
 * @param {string} baseUrl - Backend URL
 * @returns {Promise<{status: string, storage: string}>} Health status
 */
export async function healthCheck(baseUrl) {
  const url = `${baseUrl}/health`;

  const response = await fetch(url, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.status}`);
  }

  const data = await response.json();
  return data;
}
