import { buildPost } from '../../src/data/postFactory';
import { expect, test } from '../../src/fixtures';

test.describe('POST /posts, then read back', () => {
  test('create echoes the payload with a server-assigned id', { tag: ['@smoke', '@regression'] }, async ({ postsApi }) => {
    const payload = buildPost();

    const created = await postsApi.create(payload);

    expect(created.status).toBe(201);
    expect(created.body).toEqual({ ...payload, id: expect.any(Number) });
  });

  /**
   * DECISION. JSONPlaceholder is a fake: POST answers 201 with an id but stores nothing,
   * so GET /posts/{newId} is 404. A "real" read-back assertion (200 + same body) can never
   * pass here, and loosening it until it does would be a test that verifies nothing.
   * So this test pins the behaviour the environment really has - created id is NOT readable -
   * and says so in the report. Against a persisting backend it goes red, and the fix is the
   * two lines marked below. The read path itself is still covered by the /users contract test.
   */
  test('created post is not readable back: the fake does not persist', { tag: '@regression' }, async ({ postsApi }) => {
    test.info().annotations.push({
      type: 'environment-limitation',
      description: 'JSONPlaceholder does not persist writes; read-back asserts 404 instead of 200 + body.',
    });
    const payload = buildPost();
    const created = await postsApi.create(payload);
    expect(created.status).toBe(201);

    const readBack = await postsApi.getById(created.body.id);

    // Real backend: expect(readBack.status).toBe(200);
    //               expect(readBack.body).toEqual(created.body);
    expect(readBack.status, 'fake backend: the created post is not stored').toBe(404);
  });
});
