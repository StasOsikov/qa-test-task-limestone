import type { Locator, Page } from '@playwright/test';
import { toCents } from './money';

export class InventoryPage {
  readonly list: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.list = page.getByTestId('inventory-list');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  private card(itemName: string): Locator {
    return this.page.getByTestId('inventory-item').filter({ hasText: itemName });
  }

  /** Adds the item and returns its price in cents as shown on the card. */
  async addToCart(itemName: string): Promise<number> {
    const card = this.card(itemName);
    const price = toCents(await card.getByTestId('inventory-item-price').innerText());
    await card.getByRole('button', { name: 'Add to cart' }).click();
    return price;
  }

  async openCart(): Promise<void> {
    await this.page.getByTestId('shopping-cart-link').click();
  }
}
