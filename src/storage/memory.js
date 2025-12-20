import { StorageInterface } from './interface.js';

/**
 * In-memory storage implementation
 * Useful for local development and testing
 * NOTE: Data is lost when the process restarts
 */
export class MemoryStorage extends StorageInterface {
  constructor() {
    super();
    this.store = new Map();
    this.expirations = new Map();
  }

  async put(key, value, options = {}) {
    this.store.set(key, value);

    if (options.expirationTtl) {
      const expiresAt = Date.now() + (options.expirationTtl * 1000);
      this.expirations.set(key, expiresAt);

      // Schedule deletion
      setTimeout(() => {
        this.delete(key);
      }, options.expirationTtl * 1000);
    }
  }

  async get(key) {
    // Check if expired
    if (this.expirations.has(key)) {
      const expiresAt = this.expirations.get(key);
      if (Date.now() > expiresAt) {
        this.delete(key);
        return null;
      }
    }

    return this.store.get(key) || null;
  }

  async delete(key) {
    this.store.delete(key);
    this.expirations.delete(key);
  }

  // Helper method for testing
  clear() {
    this.store.clear();
    this.expirations.clear();
  }
}
