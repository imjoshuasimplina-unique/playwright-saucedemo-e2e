import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { CartPage } from '../pages/cart-page';
import { TestData } from '../utils/test-data';

test.describe('Smoke Tests - Cart', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.shoppingCartLink.click();
  });

  test('11 - Cart displays added items', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(1);
  });

  test('12 - Remove item from cart', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    await cartPage.removeItem(TestData.products.backpack);
    
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(0);
  });

  test('13 - Continue shopping button works', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    await cartPage.continueShopping();
    
    await expect(page).toHaveURL('/inventory.html');
  });

  test('14 - Proceed to checkout', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    await cartPage.proceedToCheckout();
    
    await expect(page).toHaveURL('/checkout-step-one.html');
  });
});
