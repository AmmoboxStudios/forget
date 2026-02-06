import { generateKey, encryptContent, keyToBase64 } from '../crypto.js';
import { createNote } from '../api.js';
import { colors } from '../colors.js';

/**
 * Create a new encrypted note
 * @param {string} text - The note content to encrypt and store
 * @param {Object} options - Command options
 * @param {string} options.url - Backend URL
 * @returns {Promise<void>}
 */
export async function createCommand(text, options) {
  try {
    const baseUrl = options.url || 'http://localhost:8081';

    // Validate input
    if (!text || text.trim().length === 0) {
      console.error(colors.red('Error: Note content cannot be empty'));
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
    console.log(colors.green('✓ Note created successfully!'));
    console.log('\nShareable URL:');
    console.log(colors.cyan(shareUrl));
    console.log('\n' + colors.yellow('⚠ Warning: This note will self-destruct after being read once!'));

  } catch (error) {
    console.error(colors.red('Error creating note:'), error.message);
    process.exit(1);
  }
}
