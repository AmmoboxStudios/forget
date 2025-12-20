import { StorageInterface } from './interface.js';
import { createClient } from 'redis';

/**
 * Redis storage implementation
 * Requires redis npm package
 */
export class RedisStorage extends StorageInterface {
  constructor(redisUrl) {
    super();
    this.client = createClient({
      url: redisUrl || 'redis://localhost:6379'
    });
    this.connected = false;
  }

  async connect() {
    if (!this.connected) {
      await this.client.connect();
      this.connected = true;
    }
  }

  async put(key, value, options = {}) {
    await this.connect();

    if (options.expirationTtl) {
      await this.client.setEx(key, options.expirationTtl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key) {
    await this.connect();
    return await this.client.get(key);
  }

  async delete(key) {
    await this.connect();
    await this.client.del(key);
  }

  async disconnect() {
    if (this.connected) {
      await this.client.quit();
      this.connected = false;
    }
  }
}
