import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { CartPage } from '../pages/cart-page';
import { CheckoutPage } from '../pages/checkout-page';
import { TestData } from '../utils/test-data';
import { SideMenu } from '../pages/side-menu'; 

test.describe('Regression Tests - Checkout', () => {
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

  test('41 - Checkout with missing first name', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation('', TestData.checkout.lastName, TestData.checkout.zipCode);
    await checkoutPage.clickContinue();
    
    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });

  test('42 - Checkout with missing last name', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation(TestData.checkout.firstName, '', TestData.checkout.zipCode);
    await checkoutPage.clickContinue();
    
    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
  });

  test('43 - Checkout with missing zip code', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation(TestData.checkout.firstName, TestData.checkout.lastName, '');
    await checkoutPage.clickContinue();
    
    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
  });

  test('44 - Cancel checkout process', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.cancelButton.click();
    
    await expect(page).toHaveURL('/cart.html');
  });

  test('45 - Verify checkout overview details', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation(
      TestData.checkout.firstName,
      TestData.checkout.lastName,
      TestData.checkout.zipCode
    );
    await checkoutPage.clickContinue();
    
    // Verify on checkout overview page
    await expect(page).toHaveURL('/checkout-step-two.html');
    
    // Verify item details are displayed
    const itemName = page.locator('.inventory_item_name');
    await expect(itemName).toBeVisible();
    
    // Verify pricing information
    const subTotal = page.locator('.summary_subtotal_label');
    await expect(subTotal).toBeVisible();
    
    const tax = page.locator('.summary_tax_label');
    await expect(tax).toBeVisible();
    
    const total = page.locator('.summary_total_label');
    await expect(total).toBeVisible();
  });

  test('46 - Complete order with multiple items', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    
    // Go back and add more items
    await checkoutPage.cancelButton.click();
    await cartPage.continueShopping();
    await inventoryPage.addProductToCart(TestData.products.bikeLight);
    await inventoryPage.addProductToCart(TestData.products.boltTshirt);
    await inventoryPage.shoppingCartLink.click();
    await cartPage.proceedToCheckout();
    
    await checkoutPage.fillCheckoutInformation(
      TestData.checkout.firstName,
      TestData.checkout.lastName,
      TestData.checkout.zipCode
    );
    await checkoutPage.clickContinue();
    
    // Verify multiple items in overview
    const items = page.locator('.cart_item');
    const itemCount = await items.count();
    expect(itemCount).toBe(3);
    
    await checkoutPage.clickFinish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('47 - Return to products after order completion', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await checkoutPage.fillCheckoutInformation(
      TestData.checkout.firstName,
      TestData.checkout.lastName,
      TestData.checkout.zipCode
    );
    await checkoutPage.clickContinue();
    await checkoutPage.clickFinish();
    await checkoutPage.clickBackHome();
    
    await expect(page).toHaveURL('/inventory.html');
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('48 - Verify order total calculation', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation(
      TestData.checkout.firstName,
      TestData.checkout.lastName,
      TestData.checkout.zipCode
    );
    await checkoutPage.clickContinue();
    
    // Extract pricing information
    const subTotalText = await page.locator('.summary_subtotal_label').textContent();
    const taxText = await page.locator('.summary_tax_label').textContent();
    const totalText = await page.locator('.summary_total_label').textContent();
    
    // Parse numbers from strings
    const subTotal = parseFloat(subTotalText?.replace('Item total: $', '') || '0');
    const tax = parseFloat(taxText?.replace('Tax: $', '') || '0');
    const total = parseFloat(totalText?.replace('Total: $', '') || '0');
    
    // Verify calculation
    expect(total).toBe(subTotal + tax);
  });

  test('49 - Checkout flow validation with special characters', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    
    await checkoutPage.fillCheckoutInformation('José', "O'Connor", '90210-1234');
    await checkoutPage.clickContinue();
    
    await expect(page).toHaveURL('/checkout-step-two.html');
  });

  test('50 - Complete end-to-end user journey', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const sideMenu = new SideMenu(page);
    
    // Go back to inventory and complete full user journey
    await checkoutPage.cancelButton.click();
    await cartPage.continueShopping();
    
    // Browse and add multiple products
    await inventoryPage.sortProducts('lohi'); // Sort by price low to high
    await inventoryPage.addProductToCart(TestData.products.onesie);
    await inventoryPage.addProductToCart(TestData.products.redTshirt);
    
    // View product details
    await inventoryPage.clickProductTitle(TestData.products.fleeceJacket);
    await page.goBack();
    
    // Add more items and manage cart
    await inventoryPage.addProductToCart(TestData.products.fleeceJacket);
    
    let cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(4); // Including the backpack from beforeEach
    
    // Go to cart and remove one item
    await inventoryPage.shoppingCartLink.click();
    await cartPage.removeItem(TestData.products.backpack);
    
    cartCount = await cartPage.getCartItemsCount();
    expect(cartCount).toBe(3);
    
    // Complete checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCheckoutInformation(
      'Integration',
      'Test',
      '12345'
    );
    await checkoutPage.clickContinue();
    
    // Verify order summary
    const finalItems = await page.locator('.cart_item').count();
    expect(finalItems).toBe(3);
    
    await checkoutPage.clickFinish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    
    // Return to products and verify cart is empty
    await checkoutPage.clickBackHome();
    await expect(inventoryPage.shoppingCartBadge).not.toBeVisible();
    
    // Test logout
    await inventoryPage.openSideMenu();
    await sideMenu.clickLogout();
    await expect(page).toHaveURL('/');
  });
});