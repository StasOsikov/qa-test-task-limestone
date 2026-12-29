import { userSchema } from '../../src/api/schemas/user.schema';
import { schemaErrors } from '../../src/api/schemas/validate';
import { expect, test } from '../../src/fixtures';

test.describe('GET /users/{id}', () => {
  test('response matches the User contract', { tag: ['@smoke', '@regression'] }, async ({ usersApi }) => {
    const id = 1;
    const { status, body } = await usersApi.getById(id);

    expect(status).toBe(200);
    expect(schemaErrors(userSchema, body), 'schema violations').toEqual([]);
    expect(body.id, 'the requested user is the one returned').toBe(id);
  });

  test('unknown id returns 404', { tag: '@regression' }, async ({ usersApi }) => {
    const { status } = await usersApi.getById(999_999);
    expect(status).toBe(404);
  });
});
