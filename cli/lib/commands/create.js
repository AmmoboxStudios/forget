import { generateKey, encryptContent, keyToBase64 } from '../crypto.js';
import { createNote } from '../api.js';

/**
 * Create a new encrypted note
 * @param {string} text - The note content to encrypt and store
 * @param {Object} options - Command options
 * @param {string} options.url - Backend URL
 * @returns {Promise<void>}
 */
export async function createCommand(text, options) {
  try {
    const baseUrl = options.url || 'http://localhost:8787';

    // Validate input
    if (!text || text.trim().length === 0) {
      console.error('\x1b[31mError: Note content cannot be empty\x1b[0m');
      process.exit(1);
    }

    // Step 1: Generate encryption key
    const key = generateKey();

    // Step 2: Encrypt the content
    const encryptedContent = encryptContent(text, key);

    // Step 3: Create note via API
    const { noteId } = await createNote(baseUrl, encryptedContent);

    // Step 4: Export key to base64
    const keyString = keyToBase64(key);

    // Step 5: Generate shareable URL
    // Parse the base URL to get the origin
    const url = new URL(baseUrl);
    const shareUrl = `${url.origin}/forget?noteId=${noteId}#${keyString}`;

    // Output success message and URL
    console.log('\x1b[32m✓ Note created successfully!\x1b[0m');
    console.log('\nShareable URL:');
    console.log('\x1b[36m%s\x1b[0m', shareUrl);
    console.log('\n\x1b[33m⚠ Warning: This note will self-destruct after being read once!\x1b[0m');

  } catch (error) {
    console.error('\x1b[31mError creating note:\x1b[0m', error.message);
    process.exit(1);
  }
}
