import type { APIRequestContext, APIResponse } from '@playwright/test';

/** What tests see: status + typed body. Status is never asserted inside the client. */
export interface ApiResult<T> {
  status: number;
  body: T;
}

export abstract class BaseClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T>(path: string): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.get(path));
  }

  protected async post<T>(path: string, data: unknown): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.post(path, { data }));
  }

  private async unwrap<T>(response: APIResponse): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      // non-JSON body (e.g. an HTML error page) is returned as text so the test can show it
    }
    return { status: response.status(), body: body as T };
  }
}
