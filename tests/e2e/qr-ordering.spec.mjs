import { test, expect } from '@playwright/test';

test('customer can order, pay, submit feedback, and reuse the same QR for a new visit', async ({ page, context }) => {
  let sessionNumber = 0;
  let order = null;
  let feedbackSubmitted = false;
  let submittedFeedback = null;

  await context.addCookies([{
    name: 'XSRF-TOKEN',
    value: 'e2e-csrf-token',
    url: 'http://127.0.0.1:3000',
    sameSite: 'Lax',
  }]);

  await page.route('**/api/public/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    if (path.endsWith('/menu') && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          restaurantName: 'Test Restaurant',
          branchName: 'Dhanmondi',
          tableLabel: 'T-01',
          logoUrl: null,
          primaryColor: '#53A548',
          categories: [{
            id: 'cat-1',
            name: 'Main Course',
            items: [{
              id: 'item-1',
              name: 'Chicken Biryani',
              description: 'A test menu item',
              price: 250,
              originalPrice: null,
              discountPercent: 0,
              imageUrl: null,
            }],
          }],
        }),
      });
    }

    if (path.endsWith('/sessions') && method === 'POST') {
      sessionNumber += 1;
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          sessionToken: `test-session-${sessionNumber}`,
          status: 'OPEN',
          openedAt: '2026-12-27T12:00:00Z',
          restaurantName: 'Test Restaurant',
          branchName: 'Dhanmondi',
          tableLabel: 'T-01',
        }),
      });
    }

    const sessionMatch = path.match(/\/sessions\/(test-session-\d+)/);
    const sessionToken = sessionMatch?.[1];

    if (path.endsWith('/status') && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: sessionToken === 'test-session-1' && feedbackSubmitted ? 'CLOSED' : 'OPEN',
        }),
      });
    }

    if (path.endsWith('/order') && method === 'GET') {
      if (sessionToken === 'test-session-1' && order) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(order),
        });
      }
      return route.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"No order yet"}' });
    }

    if (path.endsWith('/orders') && method === 'POST') {
      order = {
        orderNumber: 'ORD-1001',
        status: 'RECEIVED',
        createdAt: '2026-12-27T12:01:00Z',
        items: [{
          menuItemId: 'item-1',
          name: 'Chicken Biryani',
          unitPrice: 250,
          quantity: 1,
          lineTotal: 250,
          specialInstructions: null,
        }],
        timerVisible: false,
        preparationMinutes: null,
        estimatedReadyAt: null,
        bill: {
          id: 'bill-1',
          billNumber: 'BILL-1001',
          status: 'UNPAID',
          currency: 'BDT',
          subtotal: 250,
          total: 250,
          generatedAt: '2026-12-27T12:01:00Z',
          paymentStatus: 'UNPAID',
          checkoutUrl: null,
        },
      };
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(order) });
    }

    if (path.endsWith('/checkout') && method === 'POST') {
      order.bill.status = 'PAID';
      order.bill.paymentStatus = 'SUCCESS';
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ checkoutUrl: null }),
      });
    }

    if (path.endsWith('/api/public/feedback') || path === '/api/public/feedback') {
      if (method === 'POST') {
        submittedFeedback = request.postDataJSON();
        feedbackSubmitted = true;
        return route.fulfill({ status: 201, contentType: 'application/json', body: '{"success":true}' });
      }
    }

    return route.fulfill({
      status: 501,
      contentType: 'application/json',
      body: JSON.stringify({ message: `Unhandled E2E API request: ${method} ${path}` }),
    });
  });

  await page.goto('/f/qr-demo-token');
  await expect(page.getByRole('heading', { name: 'Explore the menu' })).toBeVisible();
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('button', { name: /Place order/ }).click();

  await expect(page.getByText('ORD-1001')).toBeVisible();
  await expect(page.getByText('Payment due')).toBeVisible();

  await page.getByLabel('Full name').fill('E2E Customer');
  await page.getByLabel('Email address').fill('customer@example.com');
  await page.getByLabel('Phone number').fill('01700000000');
  await page.getByLabel('Billing address').fill('Test Road');
  await page.getByLabel('City').fill('Dhaka');
  await page.getByLabel('Postal code').fill('1205');
  await page.getByRole('button', { name: /Pay full bill/ }).click();

  await expect(page.getByRole('heading', { name: 'How was your visit?' })).toBeVisible();

  await page.getByRole('radio', { name: '5 out of 5 stars' }).click();
  await page.getByRole('radio', { name: 'Food: 5 out of 5' }).click();
  await page.getByRole('radio', { name: 'Service: 4 out of 5' }).click();
  await page.getByRole('radio', { name: 'Ambience: 5 out of 5' }).click();
  await page.getByLabel('Your comments').fill('Excellent food and service.');
  await page.getByRole('button', { name: 'Submit feedback' }).click();

  await expect(page.getByText('Thank you for your feedback!')).toBeVisible();
  expect(submittedFeedback).toMatchObject({
    qrToken: 'qr-demo-token',
    sessionToken: 'test-session-1',
    rating: 5,
    foodRating: 5,
    serviceRating: 4,
    ambienceRating: 5,
    anonymous: true,
    language: 'en',
  });

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Explore the menu' })).toBeVisible();
  await expect.poll(() => sessionNumber).toBe(2);
  await expect(page.getByText('Table session active')).toBeVisible();
});
