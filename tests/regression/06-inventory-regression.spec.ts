import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { SideMenu } from '../pages/side-menu'; 
import { TestData } from '../utils/test-data';


test.describe('Regression Tests - Inventory', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
  });

  test('26 - Add all products to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    const products = Object.values(TestData.products);
    for (const product of products) {
      await inventoryPage.addProductToCart(product);
    }
    
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(6);
  });

  test('27 - Remove products from inventory page', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.addProductToCart(TestData.products.bikeLight);
    
    await inventoryPage.removeProductFromCart(TestData.products.backpack);
    
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(1);
  });

  test('28 - Sort products by name Z to A', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.sortProducts('za');
    
    const firstProductName = await inventoryPage.inventoryItems.first().locator('.inventory_item_name').textContent();
    expect(firstProductName).toContain('Test.allTheThings()');
  });

  test('29 - Sort products by price high to low', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.sortProducts('hilo');
    
    const firstProductPrice = await inventoryPage.inventoryItems.first().locator('.inventory_item_price').textContent();
    expect(firstProductPrice).toBe('$49.99');
  });

  test('30 - Product details page navigation', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.clickProductTitle(TestData.products.backpack);
    
    await expect(page).toHaveURL(/inventory-item.html\?id=4/);
  });

  test('31 - Verify product images load', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    const images = page.locator('.inventory_item_img img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      await expect(img).toBeVisible();
      const src = await img.getAttribute('src');
      expect(src).toBeTruthy();
    }
  });

  test('32 - Verify product prices are displayed', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    const prices = page.locator('.inventory_item_price');
    const count = await prices.count();
    
    expect(count).toBe(6);
    
    for (let i = 0; i < count; i++) {
      const price = prices.nth(i);
      const priceText = await price.textContent();
      expect(priceText).toMatch(/^\$\d+\.\d{2}$/);
    }
  });

  test('33 - Reset app state functionality', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const sideMenu = new SideMenu(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.addProductToCart(TestData.products.bikeLight);
    
    await inventoryPage.openSideMenu();
    await sideMenu.clickResetApp();
    await sideMenu.closeMenu();
    
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(0);
  });

  test('34 - Social media links in footer', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    const socialLinks = page.locator('.social a');
    const count = await socialLinks.count();
    
    expect(count).toBeGreaterThan(0);
  });

  test('35 - About link navigation', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const sideMenu = new SideMenu(page);
    
    await inventoryPage.openSideMenu();
    
    const [newPage] = await Promise.all([
      page.waitForEvent('popup'),
      sideMenu.clickAbout()
    ]);
    
    await expect(newPage).toHaveURL(/saucelabs.com/);
  });
});
