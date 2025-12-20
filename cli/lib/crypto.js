import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * Generate a random AES-256 key
 * @returns {Buffer} 32-byte key for AES-256
 */
export function generateKey() {
  return randomBytes(32);
}

/**
 * Encrypt content using AES-GCM
 * Matches the web app's encryption: AES-GCM with 12-byte IV
 * @param {string} plaintext - The content to encrypt
 * @param {Buffer} key - 32-byte AES key
 * @returns {string} Base64-encoded encrypted content (IV + ciphertext)
 */
export function encryptContent(plaintext, key) {
  // Generate random 12-byte IV (same as web app)
  const iv = randomBytes(12);

  // Create cipher
  const cipher = createCipheriv('aes-256-gcm', key, iv);

  // Encrypt the content
  let encrypted = cipher.update(plaintext, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);

  // Get auth tag
  const authTag = cipher.getAuthTag();

  // Combine IV + encrypted data + auth tag
  const combined = Buffer.concat([iv, encrypted, authTag]);

  // Convert to base64 (same as web app)
  return combined.toString('base64');
}

/**
 * Decrypt content using AES-GCM
 * Matches the web app's decryption
 * @param {string} encryptedBase64 - Base64-encoded encrypted content
 * @param {Buffer} key - 32-byte AES key
 * @returns {string} Decrypted plaintext
 */
export function decryptContent(encryptedBase64, key) {
  // Decode from base64
  const combined = Buffer.from(encryptedBase64, 'base64');

  // Extract IV (first 12 bytes)
  const iv = combined.subarray(0, 12);

  // Extract auth tag (last 16 bytes)
  const authTag = combined.subarray(-16);

  // Extract encrypted data (middle part)
  const encrypted = combined.subarray(12, -16);

  // Create decipher
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  // Decrypt the content
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);

  return decrypted.toString('utf8');
}

/**
 * Convert key to base64 string for URL
 * @param {Buffer} key - The encryption key
 * @returns {string} Base64-encoded key
 */
export function keyToBase64(key) {
  return key.toString('base64');
}

/**
 * Convert base64 string to key
 * @param {string} keyString - Base64-encoded key
 * @returns {Buffer} The encryption key
 */
export function base64ToKey(keyString) {
  return Buffer.from(keyString, 'base64');
}
