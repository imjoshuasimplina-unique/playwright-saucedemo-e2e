import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { SideMenu } from '../pages/side-menu';
import { TestData } from '../utils/test-data';

test.describe('Regression Tests - Login', () => {
  test('16 - Login with performance glitch user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.performance.username, TestData.users.performance.password);
    
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('17 - Login with problem user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.problem.username, TestData.users.problem.password);
    
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('18 - Username field accepts various inputs', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.usernameInput.fill('test@example.com');
    
    const value = await loginPage.usernameInput.inputValue();
    expect(value).toBe('test@example.com');
  });

  test('19 - Password field masks input', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    
    const inputType = await loginPage.passwordInput.getAttribute('type');
    expect(inputType).toBe('password');
  });

  test('20 - Error message disappears after correction', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.login('invalid', 'invalid');
    
    await expect(loginPage.errorMessage).toBeVisible();
    
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    await expect(loginPage.errorMessage).not.toBeVisible();
  });

  test('21 - Logout functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const sideMenu = new SideMenu(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    await inventoryPage.openSideMenu();
    await sideMenu.clickLogout();
    
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('22 - Session persistence check', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    
    await page.reload();
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('23 - Browser back button after login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    await loginPage.goto();
    await loginPage.login(TestData.users.standard.username, TestData.users.standard.password);
    
    await page.goBack();
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('24 - Multiple login attempts with wrong credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    
    for (let i = 0; i < 3; i++) {
      await loginPage.login('wrong_user', 'wrong_pass');
      await expect(loginPage.errorMessage).toBeVisible();
    }
  });

  test('25 - SQL injection attempt in login fields', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.login("' OR '1'='1", "' OR '1'='1");
    
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Username and password do not match');
  });
});
