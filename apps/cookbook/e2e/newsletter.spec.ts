import { test as base, expect, Locator, Page } from '@playwright/test';

const test = base.extend<{
  setUp: () => {
    scrollViewportHeightTimes: (
      viewportHeightMultiplier: number,
    ) => Promise<void>;
    newsletterFooterForm: Locator;
    newsletterToast: Locator;
  };
}>({
  setUp: async ({ page }, use) => {
    await page.goto('/angular/testing/fake-it-till-you-mock-it');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(() => ({
      newsletterToast: page.getByRole('complementary', {
        name: 'Newsletter signup',
      }),
      newsletterFooterForm: page.getByRole('form', {
        name: 'Newsletter registration form',
      }),
      scrollViewportHeightTimes: async (viewportHeightMultiplier: number) => {
        await page.evaluate(async (multiplier: number) => {
          const pageHeight = window.document.documentElement.scrollHeight;
          const viewportHeight = window.innerHeight;
          window.scrollTo(
            0,
            multiplier >= 0
              ? viewportHeight * multiplier
              : pageHeight - viewportHeight * (Math.abs(multiplier) + 1),
          );
        }, viewportHeightMultiplier);
      },
    }));
  },
});

test('newsletter toast is displayed when the reader scrolls 200vh', async ({
  setUp,
}) => {
  const { newsletterToast, scrollViewportHeightTimes } = setUp();

  await scrollViewportHeightTimes(2.5);

  await expect(newsletterToast).toBeInViewport();
});

test('newsletter toast is hidden until the reader scrolls 200vh', async ({
  setUp,
}) => {
  const { newsletterToast, scrollViewportHeightTimes } = setUp();

  await scrollViewportHeightTimes(1.9);

  await expect(newsletterToast).toBeHidden();
});

test('newsletter toast is still bebore reaching the 100vh from the button', async ({
  setUp,
}) => {
  const { newsletterToast, scrollViewportHeightTimes } = setUp();

  await scrollViewportHeightTimes(-1.1);

  await expect(newsletterToast).toBeInViewport();
});

test('newsletter toast hides within 100vh from the bottom', async ({
  setUp,
}) => {
  const { newsletterToast, scrollViewportHeightTimes } = setUp();

  await scrollViewportHeightTimes(2.5);

  await expect(newsletterToast).toBeInViewport();

  await scrollViewportHeightTimes(-0.9);

  await expect(newsletterToast).toBeHidden();
});

test('footer newsletter registration submit button is disabled', async ({
  page,
}) => {
  await page.goto('/angular/testing/fake-it-till-you-mock-it');

  await expect(page.getByRole('button', { name: 'NOTIFY ME' })).toBeDisabled();
});

test('footer newsletter registration submit button is enabled when email is valid', async ({
  page,
}) => {
  await page.goto('/angular/testing/fake-it-till-you-mock-it');
  await page.getByLabel('Email address').fill('kitchen@marmicode.io');

  await expect(page.getByRole('button', { name: 'NOTIFY ME' })).toBeEnabled();
});

test('footer newsletter registration subscribes via Mailchimp API without leaving the page', async ({
  context,
  page,
  setUp,
}) => {
  const requestUrls = await mockMailchimp(page, {
    result: 'success',
    msg: 'Almost finished... We need to confirm your email address.',
  });
  const { newsletterFooterForm } = setUp();

  await newsletterFooterForm
    .getByLabel('Email address')
    .fill('kitchen@marmicode.io');
  await newsletterFooterForm.getByRole('button', { name: 'NOTIFY ME' }).click();

  await expect(
    page.getByRole('status').filter({ hasText: 'confirm your subscription' }),
  ).toBeVisible();
  expect(context.pages()).toHaveLength(1);

  const url = new URL(requestUrls[0]);
  expect.soft(url.pathname).toBe('/subscribe/post-json');
  expect.soft(url.searchParams.get('u')).toBe('915d6ba70c9c00912ba326214');
  expect.soft(url.searchParams.get('id')).toBe('71255f30c7');
  expect.soft(url.searchParams.get('EMAIL')).toBe('kitchen@marmicode.io');
  expect.soft(url.searchParams.get('tags')).toBe('10770715');
});

test('footer newsletter registration shows Mailchimp errors inline', async ({
  page,
  setUp,
}) => {
  await mockMailchimp(page, {
    result: 'error',
    msg: 'kitchen@marmicode.io is already subscribed to list Marmicode.',
  });
  const { newsletterFooterForm } = setUp();

  await newsletterFooterForm
    .getByLabel('Email address')
    .fill('kitchen@marmicode.io');
  await newsletterFooterForm.getByRole('button', { name: 'NOTIFY ME' }).click();

  await expect(newsletterFooterForm.getByRole('alert')).toHaveText(
    /already subscribed/,
  );
});

/**
 * This test is triggered manually in a headed browser.
 * Otherwise, it is blocked by Mailchimp.
 */
test(
  'newsletter toast subscribes user',
  { tag: ['@manual'] },
  async ({ page, setUp }) => {
    const { newsletterToast, scrollViewportHeightTimes } = setUp();

    await scrollViewportHeightTimes(2.5);

    await expect(newsletterToast).toBeInViewport();

    await newsletterToast
      .getByLabel('Email address')
      .fill('kitchen@marmicode.io');
    await newsletterToast.getByRole('button', { name: 'NOTIFY ME' }).click();

    await expect(page.getByRole('status')).toBeVisible();
  },
);

/**
 * This test is triggered manually in a headed browser.
 * Otherwise, it is blocked by Mailchimp.
 */
test(
  'footer newsletter registration works',
  { tag: ['@manual'] },
  async ({ page, setUp }) => {
    const { newsletterFooterForm } = setUp();
    await newsletterFooterForm
      .getByLabel('Email address')
      .fill('kitchen@marmicode.io');
    await newsletterFooterForm
      .getByRole('button', { name: 'NOTIFY ME' })
      .click();

    await expect(page.getByRole('status')).toBeVisible();
  },
);

async function mockMailchimp(
  page: Page,
  response: { result: 'success' | 'error'; msg: string },
): Promise<string[]> {
  const requestUrls: string[] = [];
  await page.route(
    'https://marmicode.us3.list-manage.com/subscribe/post-json?**',
    async (route) => {
      const url = new URL(route.request().url());
      requestUrls.push(url.toString());
      await route.fulfill({
        contentType: 'application/javascript',
        body: `${url.searchParams.get('c')}(${JSON.stringify(response)});`,
      });
    },
  );
  return requestUrls;
}
