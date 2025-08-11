import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly menuButton: Locator;
  readonly shoppingCartLink: Locator;
  readonly shoppingCartBadge: Locator;
  readonly sortDropdown: Locator;
  readonly inventoryItems: Locator;
  readonly addToCartButtons: Locator;
  readonly removeButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('.title');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.shoppingCartLink = page.locator('.shopping_cart_link');
    this.shoppingCartBadge = page.locator('.shopping_cart_badge');
    this.sortDropdown = page.locator('[data-test="product_sort_container"]');
    this.inventoryItems = page.locator('.inventory_item');
    this.addToCartButtons = page.locator('button[id*="add-to-cart"]');
    this.removeButtons = page.locator('button[id*="remove"]');
  }

  async addProductToCart(productId: string) {
    await this.page.locator(`[data-test="add-to-cart-${productId}"]`).click();
  }

  async removeProductFromCart(productId: string) {
    await this.page.locator(`[data-test="remove-${productId}"]`).click();
  }

  async getCartItemCount(): Promise<number> {
    const badge = await this.shoppingCartBadge.textContent();
    return badge ? parseInt(badge) : 0;
  }

  async sortProducts(option: string) {
    await this.sortDropdown.selectOption(option);
  }

  async openSideMenu() {
    await this.menuButton.click();
  }

  async clickProductTitle(productId: string) {
    await this.page.locator(`#item_${productId.split('-').pop()}_title_link`).click();
  }
}