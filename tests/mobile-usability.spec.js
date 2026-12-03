const {test, expect} = require('@playwright/test');

test('landscape menu keeps the contact invitation reachable without moving the page', async ({page}) => {
 await page.setViewportSize({width:667,height:375});
 for (const [url,menuName,contactName] of [
  ['/', 'Meniu', 'Aptarkime jūsų projektą'],
  ['/en.html', 'Menu', 'Let’s discuss your project']
 ]) {
  await page.goto(url);
  await page.getByRole('button',{name:menuName,exact:true}).click();
  const nav=page.getByRole('navigation');
  const bounds=await nav.boundingBox();
  expect(bounds.y+bounds.height).toBeLessThanOrEqual(375);
  const contact=nav.getByRole('link',{name:contactName,exact:true});
  await contact.focus();
  await expect(contact).toBeInViewport();
  await contact.click();
  await expect(page).toHaveURL(/#kontaktai$/);
  await expect(page.getByRole('button',{name:menuName,exact:true})).toHaveAttribute('aria-expanded','false');
  await page.getByRole('button',{name:menuName,exact:true}).click();
  await page.locator('.site-header .wordmark').click();
  await expect(page.getByRole('button',{name:menuName,exact:true})).toHaveAttribute('aria-expanded','false');
 }
});

test('gallery explains loading and recovers from a failed photograph', async ({page}) => {
 const failImages=[];
 const firstPhoto='**/finished-creamy-white-panel-door-hallway-*.webp';
 // Intercept before navigation so WebKit cannot reuse a decoded thumbnail in the viewer.
 await page.route(firstPhoto, route => new Promise(resolve => {
  failImages.push(async()=>{await route.abort();resolve()});
 }));
 await page.goto('/#darbai',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Atverti nuotrauką: šviesios durys su apvadais koridoriuje',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Įkeliama nuotrauka…'})).toBeVisible();
 await expect(page.locator('#gallery-large')).toBeHidden();
 await expect.poll(()=>failImages.length).toBeGreaterThan(0);
 await Promise.all(failImages.map(fail=>fail()));
 await expect(page.locator('#gallery-error')).toBeVisible();
 await expect(page.locator('#gallery-large')).toBeHidden();
 await page.unroute(firstPhoto);
 await page.getByRole('button',{name:'Kita nuotrauka',exact:true}).click();
 await expect(page.locator('#gallery-large')).toBeVisible();
 await expect.poll(()=>page.locator('#gallery-large').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('#gallery-error')).toBeHidden();
 await expect(page.getByRole('status').filter({hasText:'Įkeliama nuotrauka…'})).toBeHidden();
});
