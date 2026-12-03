const {test,expect}=require('@playwright/test');

for(const [url,menuLabel,closeLabel] of [['/','Meniu','Uždaryti'],['/en.html','Menu','Close']]){
 test(`country selection survives refresh and history on ${url}`,async({page})=>{
  await page.goto(url+'#darbai');
  await page.locator('[data-country-filter=germany]').click();
  await expect(page).toHaveURL(/\?country=germany#darbai$/);
  await page.reload();
  await expect(page.locator('#country-germany')).toBeVisible();
  await page.locator('[data-country-filter=france]').click();
  await page.goBack();
  await expect(page.locator('#country-germany')).toBeVisible();
  await expect(page.locator('[data-country-filter=germany]')).toHaveAttribute('aria-pressed','true');
  await page.goForward();
  await expect(page.locator('#country-france')).toBeVisible();
  await expect(page.locator('.language-link').first()).toHaveAttribute('href',/country=france#darbai$/);
  await page.locator('[data-country-filter=lithuania]').click();
  await expect(page).not.toHaveURL(/country=/);
  await page.goBack();
  await expect(page.locator('#country-france')).toBeVisible();
 });

 test(`menu announces close and navigation tracks reading position on ${url}`,async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  await page.getByRole('button',{name:menuLabel,exact:true}).click();
  await page.locator('#navigation>a[href="#darbai"]').click();
  // The sticky toggle is already on-screen; click where a visitor would tap.
  const toggle=await page.getByRole('button',{name:menuLabel,exact:true}).boundingBox();
  expect(toggle.y).toBeGreaterThanOrEqual(0);
  const readingPosition=await page.evaluate(()=>scrollY);
  await page.mouse.click(toggle.x+toggle.width/2,toggle.y+toggle.height/2);
  expect(await page.evaluate(()=>scrollY)).toBe(readingPosition);
  await expect(page.getByRole('button',{name:closeLabel,exact:true})).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#navigation>a[href="#darbai"]')).toHaveAttribute('aria-current','location');
  await page.getByRole('button',{name:closeLabel,exact:true}).click();
  await expect(page.getByRole('button',{name:menuLabel,exact:true})).toHaveAttribute('aria-expanded','false');
  await page.setViewportSize({width:1440,height:900});
  await page.locator('#navigation>a[href="#medziagos"]').click();
  await expect(page.locator('#navigation>a[href="#medziagos"]')).toHaveAttribute('aria-current','location');
  await page.locator('#kontaktai').evaluate(el=>el.scrollIntoView());
  await expect(page.locator('#navigation>a[href="#kontaktai"]')).toHaveAttribute('aria-current','location');
  await expect(page.locator('#navigation>a[aria-current=location]')).toHaveCount(1);
 });
}
