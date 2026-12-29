import { test as base, expect } from '@playwright/test';
import { PostsClient } from '../api/PostsClient';
import { UsersClient } from '../api/UsersClient';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { InventoryPage } from '../pages/InventoryPage';

interface Fixtures {
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  usersApi: UsersClient;
  postsApi: PostsClient;
}

/**
 * Single entry point for tests. Pages and API clients are created lazily, per test:
 * a test only pays for what it asks for and nothing is shared between tests.
 */
export const test = base.extend<Fixtures>({
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  // `request` already carries the project's baseURL from playwright.config.ts
  usersApi: async ({ request }, use) => use(new UsersClient(request)),
  postsApi: async ({ request }, use) => use(new PostsClient(request)),
});

export { expect };
