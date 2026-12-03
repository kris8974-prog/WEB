const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.use({ storageState: { cookies: [], origins: [] } });

test('first visit offers both languages and keeps the selected gallery when switching', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?country=france#darbai');
  const picker = page.getByRole('dialog', { name: /Choose your language/ });
  const lithuanian = picker.getByRole('button', { name: 'Lietuviškai' });
  await expect(lithuanian).toBeFocused();
  await expect(picker.getByRole('button', { name: 'English' })).toBeVisible();
  const violations = await new AxeBuilder({ page }).include('#language-picker').analyze();
  expect(violations.violations).toEqual([]);

  await picker.getByRole('button', { name: 'English' }).click();
  await expect(page).toHaveURL(/en\.html\?country=france#darbai$/);
  await expect(page.locator('#country-france')).toBeVisible();
  await expect(picker).toBeHidden();

  await page.goto('/');
  await expect(page).toHaveURL(/en\.html$/);
  await expect(picker).toBeHidden();

  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('#navigation .language-link[hreflang="lt"]').click();
  await expect(page).toHaveURL(/index\.html$/);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'lt');
  await expect(picker).toBeHidden();
});

test('Escape dismisses the picker and keeps the current language', async ({ page }) => {
  await page.goto('/');
  const picker = page.getByRole('dialog', { name: /Choose your language/ });
  await expect(picker).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'lt');
  await expect(picker).toBeHidden();
});

test('explicit project enquiries preserve the edited draft across languages', async ({ page }) => {
  await page.goto('/curved-staircase.html');
  await page.locator('a[href*="project=staircase"]').click();
  await expect(page.locator('#language-picker')).toBeHidden();
  const switchTo = locale => page.locator('#navigation .language-link[hreflang=' + locale + ']').click();
  await page.locator('#name').fill('Visitor');
  await page.locator('#contact').fill('+37060000000');
  await page.locator('#message').fill('Oak staircase, 2400 mm.\nPlease call first.');
  await page.locator('#consent').check();
  for (const locale of ['lt', 'en']) {
    await switchTo(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#language-picker')).toBeHidden();
    await expect(page.locator('#message')).toHaveValue('Oak staircase, 2400 mm.\nPlease call first.');
    await expect(page.locator('#name')).toHaveValue('Visitor');
    await expect(page.locator('#contact')).toHaveValue('+37060000000');
    await expect(page.locator('#consent')).toBeChecked();
    expect(await page.evaluate(() => sessionStorage.getItem('vomeda-enquiry-language-handoff'))).toBeNull();
  }
  await page.route('https://formspree.io/**', route => route.fulfill({json: {ok: true}}));
  await page.locator('#inquiry [type=submit]').click();
  await expect(page.locator('#message')).toHaveValue('');
  await switchTo('lt');
  await expect(page.locator('#message')).toHaveValue('');
  await expect(page.locator('#contact')).toHaveValue('');
});

test('explicit Lithuanian link skips the chooser and an untouched prefill translates', async ({page}) => {
  await page.goto('/index.html?project=staircase#kontaktai');
  await expect(page.locator('#language-picker')).toBeHidden();
  await page.locator('#name').fill('Visitor');
  await page.locator('.language-link[hreflang=en]').click();
  await expect(page.locator('#message')).toHaveValue(/staircase/i);
  await expect(page.locator('#name')).toHaveValue('Visitor');
});

test('blocked draft storage lets the visitor cancel a language switch', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
    get() { throw new DOMException('Storage unavailable', 'SecurityError'); }
  }));
  await page.goto('/en.html');
  await page.locator('#message').fill('Keep this enquiry');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('.language-link[hreflang=lt]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#message')).toHaveValue('Keep this enquiry');
});
