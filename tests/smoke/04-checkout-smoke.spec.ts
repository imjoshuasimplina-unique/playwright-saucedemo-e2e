import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { CartPage } from '../pages/cart-page';
import { CheckoutPage } from '../pages/checkout-page';
import { TestData } from '../utils/test-data';

test.describe('Smoke Tests - Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    await inventoryPage.addProductToCart(TestData.products.backpack);
    await inventoryPage.shoppingCartLink.click();
    await cartPage.proceedToCheckout();
  });

  test('15 - Complete checkout process', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation(
      TestData.checkout.firstName,
      TestData.checkout.lastName,
      TestData.checkout.zipCode
    );
    await checkoutPage.clickContinue();
    await checkoutPage.clickFinish();
    
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });
});