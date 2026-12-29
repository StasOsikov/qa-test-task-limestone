# QA Automation test task

Playwright + TypeScript framework (UI: saucedemo, API: JSONPlaceholder), a Postman collection and two SQL queries.

## Install and run

```bash
npm ci
npx playwright install chromium
cp .env.example .env          # base URLs and the public demo credentials
```

| What | Command |
| --- | --- |
| Full suite | `npm test` |
| One layer | `npm run test:ui` / `npm run test:api` |
| A single file | `npx playwright test tests/api/posts.spec.ts` |
| A single test | `npx playwright test -g "response matches the User contract"` |
| By tag | `npm run test:smoke` (or `--grep @regression`) |
| Postman collection | `npm run postman` (newman) |

## Report

```bash
npm run report        # opens playwright-report/ (HTML)
```

Failed tests keep a trace and a screenshot. In CI the report is uploaded as the `playwright-report` artifact.

## Layout

```
src/config      env.ts - the only reader of process.env, fails fast on a missing value
src/pages       page objects - the only place with selectors
src/api         BaseClient + typed UsersClient / PostsClient, JSON schemas
src/fixtures    one `test` export that hands pages and clients to tests
src/data        test data and a post factory
tests/ui        auth.setup.ts (login once per role) + checkout.spec.ts
tests/api       users.contract.spec.ts, posts.spec.ts
postman/        collection + environment
sql/            queries.sql
```

## Design decisions

- **Layers.** Tests describe behaviour; page objects own selectors; API clients own URLs and return `{ status, body }` with a typed body; fixtures wire both in. A UI change touches one page object, an endpoint change one client. Assertions stay in tests, so a client can serve negative cases too.
- **Auth once.** The `setup` project logs in each role and saves `storageState`; UI tests start already logged in. Every test gets its own browser context, so carts are not shared and the suite runs `fullyParallel`.
- **Checkout maths.** Prices are read from the catalogue while adding items; item total, tax and total are computed from them in integer cents (no float noise) and compared with the overview.
- **problem_user = expected failure, not skip.** The same test runs for both users. For `problem_user` it is marked `test.fail()` with the defect text, plus an `issue` annotation and the `@known-defect` tag. A skipped test is invisible and stays skipped forever; an expected failure still runs, keeps the build green while the defect is known, and goes red when the defect is fixed, which is the reminder to remove the mark. The defect: on "Checkout: Your Information" the Last Name field does not keep its value, so the overview is never reached. Trade-off: `test.fail()` accepts any failure in that test, not only this one; with a real tracker I would link the ticket and narrow the mark to the failing step.
- **Non-persisting POST.** `POST /posts` answers 201 with an id, but `GET /posts/{id}` is 404. I assert what is really guaranteed: 201 and the payload echoed with a numeric id. The read-back test asserts 404 on purpose and carries an `environment-limitation` annotation. Pretending the read-back works (or relaxing it until it passes) would be a test that checks nothing; pinning 404 means the test goes red if the backend ever starts persisting, and the real assertions are already in the test as a comment.
- **Contract test.** `GET /users/{id}` is validated with Ajv against a schema typed as `JSONSchemaType<User>`, so schema and TS type cannot drift apart silently.
- **Deliberately skipped.** Cross-browser runs, visual checks, login negative cases, pre-filled cart via `localStorage`, an env-switching matrix. They add volume, not new reasoning, inside one hour. Of the optional items I took three small ones: tags, a CI workflow and a tiny data factory.
- **At 500 tests and five engineers.** Split page objects into components (header, cart list); generate API types and schemas from OpenAPI instead of writing them by hand; per-environment config files and secrets from the CI store; ESLint + Prettier + a rule that forbids `page.locator` in `tests/`; shard in CI and run `@smoke` on every PR, the rest nightly; track flaky tests and known defects by ticket id; CODEOWNERS per area.

## Assumptions

- saucedemo tax is a flat 8% rounded to cents (`TAX_RATE` in `src/data/checkout.ts`). Independently of the rate, the test also checks total = item total + tax.
- The checkout scenario stops at the overview and does not click Finish: the task says "go to the checkout overview", and the totals under test are all on that page.
- The two items are fixed by name (Backpack, Bike Light) so the run is repeatable and so `problem_user` fails on the checkout defect, not on its broken "Add to cart" buttons for other items.
- The saucedemo credentials are public (printed on its login page), so `.env.example` contains them; `.env` itself is git-ignored and real secrets would come from the CI secret store.
- "Pick a user" in Postman = the first user of the response: deterministic and reproducible.
- "Key properties" in the Postman schemas: user `id, name, username, email`; post `id, userId, title, body`. Strings must contain a non-space character, ids are integers >= 1.
- A missing post is `/posts/999999` (the service has ids 1..100); the id is a collection variable.
- The Postman files are v2.1 collection/environment JSON and import into Postman as is; they were run with newman.
- SQL: United Package is matched by `ShipperName`, not by a hardcoded id; order value = `Quantity * Price` summed over order lines.

## Postman

`postman/jsonplaceholder.postman_collection.json` + `postman/jsonplaceholder.postman_environment.json` (`baseUrl`).
The collection-level Tests script does the status check and validates every array item against a JSON schema. Each request only declares `expectedStatus` and `itemSchema` in its pre-request script and keeps its own specific check (store `userId`, posts belong to the user, empty body on 404).
