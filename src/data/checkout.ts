/** Test data for the checkout flow. Prices are NOT here on purpose: tests read them from the UI. */
export const itemsToBuy = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'] as const;

export const customer = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  postalCode: 'SW1A 1AA',
} as const;

/** Assumption: saucedemo applies a flat 8% sales tax, rounded to cents. */
export const TAX_RATE = 0.08;
