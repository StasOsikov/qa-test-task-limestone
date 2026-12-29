import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly itemNames: Locator;

  constructor(private readonly page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
  }

  async checkout(): Promise<void> {
    await this.page.getByTestId('checkout').click();
  }
}
