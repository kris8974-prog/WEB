const {test,expect}=require('@playwright/test');

test('gallery rows align uncropped photos and have no isolated tiles on wider screens', async ({page}) => {
 await page.goto('/');
 await page.evaluate(() => document.fonts.ready);
 for (const width of [375, 601, 768, 1000, 1001, 1060, 1440]) {
  await page.setViewportSize({width, height: 900});
  for (const country of ['lithuania', 'germany', 'france']) {
   await page.locator(`[data-country-filter="${country}"]`).click();
   const gallery = page.locator(`#country-${country} .country-gallery`);
   const bounds = await gallery.boundingBox();
   const rows = await gallery.locator('.gallery-photo img').evaluateAll(images => {
    const rows = new Map();
    for (const image of images) {
     const {x, y, width, height} = image.getBoundingClientRect();
     const top = Math.round(y);
     if (!rows.has(top)) rows.set(top, []);
     rows.get(top).push({x, width, height,
      sourceHeight: width * Number(image.getAttribute('height')) / Number(image.getAttribute('width'))});
    }
    return [...rows.values()];
   });
   for (const row of rows) {
    if (width <= 600) expect(row).toHaveLength(1);
    else expect(row.length).toBeGreaterThan(1);
    expect(Math.abs(row[0].x - bounds.x)).toBeLessThan(1);
    expect(Math.abs(row.at(-1).x + row.at(-1).width - bounds.x - bounds.width)).toBeLessThan(1);
    for (const image of row) {
     expect(Math.abs(image.height - image.sourceHeight)).toBeLessThan(1);
     expect(Math.abs(image.height - row[0].height)).toBeLessThan(1);
    }
   }
  }
  if (width === 1440) expect(await page.locator('#darbai').evaluate(n => n.getBoundingClientRect().top + scrollY)).toBeLessThan(1300);
 }
});

test('mobile visitors can read the brief and contact the company directly in either language',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 for(const url of ['/','/en.html']){
  await page.goto(url);
  const phone=page.locator('.contact-methods a[href="tel:+37063008766"]');
  const email=page.locator('.contact-methods a[href="mailto:vomedalt@gmail.com"]');
  for(const link of [phone,email]){
   await link.focus();await expect(link).toBeFocused();
   expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.locator('.hero-copy>p').evaluate(n=>parseFloat(getComputedStyle(n).fontSize))).toBeGreaterThanOrEqual(16);
  await expect(page.locator('#name')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
