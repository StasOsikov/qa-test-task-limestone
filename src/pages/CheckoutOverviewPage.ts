import type { Locator, Page } from '@playwright/test';
import { toCents } from './money';

export interface OrderSummary {
  itemPrices: number[];
  itemTotal: number;
  tax: number;
  total: number;
}

export class CheckoutOverviewPage {
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
  }

  /** Everything the overview shows about money, in cents. */
  async summary(): Promise<OrderSummary> {
    const prices = await this.page.getByTestId('inventory-item-price').allInnerTexts();
    return {
      itemPrices: prices.map(toCents),
      itemTotal: toCents(await this.page.getByTestId('subtotal-label').innerText()),
      tax: toCents(await this.page.getByTestId('tax-label').innerText()),
      total: toCents(await this.page.getByTestId('total-label').innerText()),
    };
  }
}
