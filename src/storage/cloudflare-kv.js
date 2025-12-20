import { StorageInterface } from './interface.js';

/**
 * Cloudflare KV storage implementation
 */
export class CloudflareKVStorage extends StorageInterface {
  constructor(kvNamespace) {
    super();
    this.kv = kvNamespace;
  }

  async put(key, value, options = {}) {
    await this.kv.put(key, value, options);
  }

  async get(key) {
    return await this.kv.get(key);
  }

  async delete(key) {
    await this.kv.delete(key);
  }
}
