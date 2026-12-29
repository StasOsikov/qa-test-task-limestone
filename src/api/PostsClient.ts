import { BaseClient, type ApiResult } from './BaseClient';
import type { NewPost, Post } from './types';

export class PostsClient extends BaseClient {
  create(post: NewPost): Promise<ApiResult<Post>> {
    return this.post<Post>('/posts', post);
  }

  getById(id: number): Promise<ApiResult<Post>> {
    return this.get<Post>(`/posts/${id}`);
  }
}
