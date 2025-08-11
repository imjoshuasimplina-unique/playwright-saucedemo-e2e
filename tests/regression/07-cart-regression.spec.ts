import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { CartPage } from '../pages/cart-page';
import { TestData } from '../utils/test-data';

test.describe('Regression Tests - Cart', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
  });

  test('36 - Empty cart behavior', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    
    await inventoryPage.shoppingCartLink.click();
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(0);
    
    await expect(cartPage.checkoutButton).toBeVisible();
  });

  test('37 - Multiple items in cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.addProductToCart(TestData.products.bikeLight);
    await inventoryPage.addProductToCart(TestData.products.boltTshirt);
    
    await inventoryPage.shoppingCartLink.click();
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(3);
  });

  test('38 - Cart quantity updates correctly', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    
    let cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(1);
    
    await inventoryPage.addProductToCart(TestData.products.bikeLight);
    
    cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(2);
  });

  test('39 - Cart persists across page navigation', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.shoppingCartLink.click();
    await cartPage.continueShopping();
    await inventoryPage.shoppingCartLink.click();
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(1);
  });

  test('40 - Remove last item from cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.shoppingCartLink.click();
    await cartPage.removeItem(TestData.products.backpack);
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(0);
    
    await expect(inventoryPage.shoppingCartBadge).not.toBeVisible();
  });
});
