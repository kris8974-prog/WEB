const {textField}=require('./support/text-field');
const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
async function audit(page){const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();expect(results.violations).toEqual([])}
test('language links preserve section and selected country',async({page})=>{
 await page.goto('/#darbai');await page.getByRole('button',{name:'Vokietija',exact:true}).click();
 await page.locator('.language-link[hreflang=en]').click();
 await expect(page).toHaveURL(/en.html\?country=germany#darbai$/);
 await expect(page.locator('html')).toHaveAttribute('lang','en');await expect(page.getByRole('heading',{level:1})).toContainText('made to suit');
 await expect(page.locator('#country-germany')).toBeVisible();
 await expect(page.locator('.language-link[hreflang=en]')).toHaveAttribute('aria-current','page');
 await page.locator('#country-germany [data-gallery-image]').first().click();
 await expect(page.locator('#gallery-title')).toHaveText('Germany');await expect(page.locator('#gallery-large')).toHaveAttribute('alt','Bright hallway with white doors and stairs');
 await page.keyboard.press('Escape');await page.locator('.language-link[hreflang=lt]').click();
 await expect(page).toHaveURL(/index.html\?country=germany#darbai$/);await expect(page.locator('html')).toHaveAttribute('lang','lt');await expect(page.locator('#country-germany')).toBeVisible();
});
test('English layout accessibility and mobile language menu',async({page})=>{
 await page.goto('/en.html');
 for(const width of [375,768,900,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await audit(page);
 await page.setViewportSize({width:375,height:900});await page.getByRole('button',{name:'Menu',exact:true}).click();
 await expect(page.locator('.language-link[hreflang=en]')).toBeVisible();await expect(page.locator('.language-link[hreflang=lt]')).toBeVisible();
 await audit(page);await page.locator('.language-link[hreflang=lt]').click();await expect(page.locator('html')).toHaveAttribute('lang','lt');
});
test('English form errors privacy and non-delivery',async({page})=>{
 await page.addInitScript(()=>window.VOMEDA_FORM_ENDPOINT='');
 await page.goto('/en.html#kontaktai');await page.getByRole('button',{name:'Request a quotation'}).click();
 await expect(page.getByRole('status')).toContainText('Check your enquiry details');await expect(page.locator('#name-error')).toHaveText('Enter your name.');await audit(page);
 await page.locator('[data-privacy]').first().click();await expect(page.getByRole('dialog')).toContainText('The data controller is UAB VOMEDA');await audit(page);await page.keyboard.press('Escape');
 await textField(page, 'Your name').fill('Test');await textField(page, 'Email address or phone number').fill('test@example.com');await textField(page, 'What would you like us to make?').fill('A custom cabinet.');await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Request a quotation'}).click();await expect(page.getByRole('status')).toContainText('Your enquiry was not sent.');
});
test('English backend states and submit label remain translated',async({page})=>{
 await page.addInitScript(()=>window.VOMEDA_FORM_ENDPOINT='/test-inquiry');await page.goto('/en.html#kontaktai');
 await page.locator('#name').fill('Test');await page.locator('#contact').fill('test@example.com');await page.locator('#message').fill('A custom cabinet');await page.getByRole('checkbox').check();
 let calls=0;await page.route('**/test-inquiry',async route=>{calls++;await new Promise(r=>setTimeout(r,200));await route.fulfill({status:calls===1?500:200,body:'{}'})});
 await page.getByRole('button',{name:'Request a quotation'}).click();await expect(page.getByRole('button',{name:'Sending…'})).toBeDisabled();
 await expect(page.getByRole('status')).toContainText('could not be sent');await page.getByRole('button',{name:'Request a quotation'}).click();
 await expect(page.getByRole('status')).toContainText('Your enquiry has been sent.');await expect(page.getByRole('button',{name:'Request a quotation'})).toBeEnabled();
});
