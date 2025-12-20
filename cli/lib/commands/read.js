import { decryptContent, base64ToKey } from '../crypto.js';
import { getNote } from '../api.js';

/**
 * Parse a Forget URL to extract noteId and key
 * @param {string} url - The full Forget URL
 * @returns {{noteId: string, key: string, baseUrl: string}}
 */
function parseForgetUrl(url) {
  try {
    const parsedUrl = new URL(url);

    // Extract noteId from query parameter
    const noteId = parsedUrl.searchParams.get('noteId');
    if (!noteId) {
      throw new Error('Note ID not found in URL');
    }

    // Extract key from hash fragment (remove leading #)
    const key = parsedUrl.hash.substring(1);
    if (!key) {
      throw new Error('Encryption key not found in URL hash');
    }

    // Get base URL (origin)
    const baseUrl = parsedUrl.origin;

    return { noteId, key, baseUrl };
  } catch (error) {
    throw new Error(`Invalid URL: ${error.message}`);
  }
}

/**
 * Read and decrypt a note
 * @param {string} urlOrNoteId - Full URL or note ID
 * @param {string|undefined} keyString - Encryption key (if noteId provided separately)
 * @param {Object} options - Command options
 * @param {string} options.url - Backend URL (used when noteId provided separately)
 * @returns {Promise<void>}
 */
export async function readCommand(urlOrNoteId, keyString, options) {
  try {
    let noteId, key, baseUrl;

    // Check if first argument is a full URL
    if (urlOrNoteId.startsWith('http://') || urlOrNoteId.startsWith('https://')) {
      // Parse URL to extract noteId and key
      const parsed = parseForgetUrl(urlOrNoteId);
      noteId = parsed.noteId;
      key = parsed.key;
      baseUrl = parsed.baseUrl;
    } else {
      // First argument is noteId, second is key
      noteId = urlOrNoteId;
      key = keyString;
      baseUrl = options.url || 'http://localhost:8081';

      if (!key) {
        console.error('\x1b[31mError: Encryption key is required\x1b[0m');
        console.error('Usage: forget read <url> OR forget read <noteId> <key>');
        process.exit(1);
      }
    }

    // Step 1: Retrieve encrypted note from API
    console.log('Retrieving note...');
    const { content: encryptedContent } = await getNote(baseUrl, noteId);

    // Step 2: Convert key from base64
    const keyBuffer = base64ToKey(key);

    // Step 3: Decrypt the content
    const plaintext = decryptContent(encryptedContent, keyBuffer);

    // Output the decrypted content
    console.log('\n\x1b[32m✓ Note retrieved and decrypted successfully!\x1b[0m');
    console.log('\n--- Note Content ---');
    console.log(plaintext);
    console.log('--------------------\n');
    console.log('\x1b[33m⚠ This note has been deleted from the server\x1b[0m');

  } catch (error) {
    console.error('\x1b[31mError reading note:\x1b[0m', error.message);
    process.exit(1);
  }
}
