import { test, expect } from '@playwright/test';

const SHOP_URL = 'https://www.w3schools.com/playwright/practice/shop.html';

test.describe('W3Schools practice shop', () => {
  test('Test1 - product list contains Webcam priced at $39.90', {
    annotation: {
      type: 'description',
      description: 'Opens the shop and verifies that the Webcam product is listed with the price $39.90.',
    },
  }, async ({ page }) => {
    await page.goto(SHOP_URL);

    const webcam = page.getByTestId('product').filter({
      has: page.getByRole('heading', { name: 'Webcam', exact: true }),
    });

    await expect(webcam).toHaveCount(1);
    await expect(webcam.locator('.price')).toHaveText('$39.90');
  });

  test('Test2 - adding the Webcam to the cart shows 1 item and total $39.90', {
    annotation: {
      type: 'description',
      description: 'Adds the Webcam to the shopping cart and verifies the cart has exactly 1 item with a total of $39.90.',
    },
  }, async ({ page }) => {
    await page.goto(SHOP_URL);

    const cartCount = page.getByTestId('cart-count');
    const cartTotal = page.getByTestId('cart-total');
    await expect(cartCount).toHaveText('0');
    await expect(cartTotal).toHaveText('$0.00');

    const webcam = page.getByTestId('product').filter({
      has: page.getByRole('heading', { name: 'Webcam', exact: true }),
    });
    await webcam.getByRole('button', { name: 'Add to cart' }).click();

    await expect(cartCount).toHaveText('1');
    await expect(cartTotal).toHaveText('$39.90');
  });

  test('Test3 - intercepted products.php adds a 6th product Chromecast at $100.00', {
    annotation: {
      type: 'description',
      description: 'Intercepts the api/products.php call, appends a 6th product (Chromecast, price 100) to the real response, and verifies the page shows it with the correct price.',
    },
  }, async ({ page }) => {
    await page.route('**/api/products.php', async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      body.products.push({ id: 6, name: 'Chromecast', price: 100 });
      await route.fulfill({ response, json: body });
    });

    await page.goto(SHOP_URL);

    const products = page.getByTestId('product');
    await expect(products).toHaveCount(6);
    await expect(page.getByRole('status')).toHaveText('6 products');

    const chromecast = products.nth(5);
    await expect(chromecast.getByRole('heading')).toHaveText('Chromecast');
    await expect(chromecast.locator('.price')).toHaveText('$100.00');
  });
});
