// src/utils/imageCache.ts

interface CacheEntry {
  hash: string; // Hash da imagem
  result: any;
  resultHash?: string; // Checksum opcional do resultado
  timestamp: number;
  expiresIn: number;
}

class ImageCache {
  private cache: Map<string, CacheEntry> = new Map();
  private readonly DEFAULT_TTL = 3600000; // 1 hora

  // Gera hash único para a imagem
  private async hashData(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const encoded = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  public async get(imageData: string): Promise<any | null> {
    const hash = await this.hashData(imageData);
    const entry = this.cache.get(hash);
    if (!entry) return null;
    
    if (Date.now() > entry.timestamp + entry.expiresIn) {
      this.cache.delete(hash);
      console.log('🗑️ [Cache] Entry expirada, removida');
      return null;
    }
    
    console.log('✅ [Cache] HIT - Economia de requisição API');
    return entry.result;
  }

  public async set(imageData: string, result: any, ttl?: number): Promise<void> {
    const hash = await this.hashData(imageData);
    this.cache.set(hash, {
      hash,
      result,
      timestamp: Date.now(),
      expiresIn: ttl || this.DEFAULT_TTL,
    });
    console.log('💾 [Cache] SET - Resultado armazenado');
  }

  public clear(): void {
    this.cache.clear();
    console.log('🗑️ [Cache] Limpo completamente');
  }

  public getStats(): { size: number; entries: number } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.values()).length,
    };
  }

  public cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.timestamp + entry.expiresIn) {
        this.cache.delete(key);
      }
    }
    console.log('🧹 [Cache] Cleanup executado');
  }
}

export const imageCache = new ImageCache();
