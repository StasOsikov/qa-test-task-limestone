import { BaseClient, type ApiResult } from './BaseClient';
import type { User } from './types';

export class UsersClient extends BaseClient {
  getById(id: number): Promise<ApiResult<User>> {
    return this.get<User>(`/users/${id}`);
  }
}
