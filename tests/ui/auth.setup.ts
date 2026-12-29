import { expect, test as setup } from '@playwright/test';
import { authFile, env, type UserRole } from '../../src/config/env';
import { InventoryPage } from '../../src/pages/InventoryPage';
import { LoginPage } from '../../src/pages/LoginPage';

// The only place in the suite that types a password. One storageState per role.
for (const role of Object.keys(env.users) as UserRole[]) {
  setup(`authenticate as ${role}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(env.users[role], env.password);
    await expect(new InventoryPage(page).list).toBeVisible();
    await page.context().storageState({ path: authFile(role) });
  });
}
