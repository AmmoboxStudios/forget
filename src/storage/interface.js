/**
 * Storage interface for Fire-n-Forget backend
 * All storage implementations must implement this interface
 */
export class StorageInterface {
  /**
   * Store a value with optional expiration
   * @param {string} key - The key to store the value under
   * @param {string} value - The value to store
   * @param {Object} options - Storage options
   * @param {number} options.expirationTtl - Time to live in seconds
   * @returns {Promise<void>}
   */
  async put(key, value, options = {}) {
    throw new Error('put() must be implemented');
  }

  /**
   * Retrieve a value by key
   * @param {string} key - The key to retrieve
   * @returns {Promise<string|null>} - The value or null if not found
   */
  async get(key) {
    throw new Error('get() must be implemented');
  }

  /**
   * Delete a value by key
   * @param {string} key - The key to delete
   * @returns {Promise<void>}
   */
  async delete(key) {
    throw new Error('delete() must be implemented');
  }
}
