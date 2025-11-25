import { Injectable, ExecutionContext } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';

@Injectable()
export class HttpCacheInterceptor extends CacheInterceptor {
  protected trackBy(context: ExecutionContext): string | undefined {
    const request = context.switchToHttp().getRequest();

    // If not an HTTP request (e.g., GraphQL or WebSocket), skip caching or use default behavior
    if (!request) {
      return undefined;
    }

    // Only cache GET requests
    if (request.method !== 'GET') {
      return undefined;
    }

    // Generate a unique key based on the URL and host
    const url = request.url;
    const host = request.headers?.['host'] || '';
    
    return `${host}:${url}`;
  }
}