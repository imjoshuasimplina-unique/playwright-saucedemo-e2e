import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { TestData } from '../utils/test-data';

test.describe('Smoke Tests - Inventory', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
  });

  test('06 - Inventory page displays products', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await expect(inventoryPage.inventoryItems).toHaveCount(6);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('07 - Add product to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(1);
  });

  test('08 - Sort products functionality', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.sortProducts('lohi');
    
    const firstProduct = inventoryPage.inventoryItems.first();
    await expect(firstProduct).toContainText('$7.99');
  });

  test('09 - Shopping cart link works', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.shoppingCartLink.click();
    
    await expect(page).toHaveURL('/cart.html');
  });

  test('10 - Menu button opens side menu', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.openSideMenu();
    
    const sideMenu = page.locator('.bm-menu');
    await expect(sideMenu).toBeVisible();
  });
});
