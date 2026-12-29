import { authFile, type UserRole } from '../../src/config/env';
import { customer, itemsToBuy, TAX_RATE } from '../../src/data/checkout';
import { expect, test } from '../../src/fixtures';

interface Scenario {
  role: UserRole;
  tags: string[];
  /** Set for a user with a known, still open defect in this flow. */
  knownDefect?: string;
}

const scenarios: Scenario[] = [
  { role: 'standard', tags: ['@smoke', '@regression'] },
  {
    role: 'problem',
    tags: ['@regression', '@known-defect'],
    knownDefect:
      'problem_user: on "Checkout: Your Information" the Last Name field does not keep its value ' +
      '(typing there overwrites First Name), so the order can never reach the overview.',
  },
];

for (const { role, tags, knownDefect } of scenarios) {
  test.describe(`checkout as ${role}_user`, () => {
    test.use({ storageState: authFile(role) });

    test('overview totals agree with the item prices', { tag: tags }, async ({
      inventoryPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      // Expected failure, not a skip: the test still runs on every build, the report shows it
      // as an expected failure with the reason, and it turns RED the day the defect is fixed -
      // which is the signal to delete this annotation.
      test.fail(!!knownDefect, knownDefect);
      if (knownDefect) test.info().annotations.push({ type: 'issue', description: knownDefect });

      await inventoryPage.open();
      const prices: number[] = [];
      for (const item of itemsToBuy) {
        prices.push(await inventoryPage.addToCart(item));
      }
      await expect(inventoryPage.cartBadge).toHaveText(String(itemsToBuy.length));

      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText([...itemsToBuy]);
      await cartPage.checkout();

      await checkoutInfoPage.fill(customer);
      await checkoutInfoPage.continue();
      await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');

      // Expected values are derived from what the catalogue showed, never hardcoded.
      const expectedItemTotal = prices.reduce((sum, price) => sum + price, 0);
      const expectedTax = Math.round(expectedItemTotal * TAX_RATE);

      const summary = await checkoutOverviewPage.summary();
      expect(summary.itemPrices, 'prices on the overview match the catalogue').toEqual(prices);
      expect(summary.itemTotal, 'item total = sum of item prices').toBe(expectedItemTotal);
      expect(summary.tax, `tax = ${TAX_RATE * 100}% of item total`).toBe(expectedTax);
      expect(summary.total, 'total = item total + tax').toBe(expectedItemTotal + expectedTax);
    });
  });
}
