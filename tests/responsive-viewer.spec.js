const {test,expect}=require('@playwright/test');

for(const density of [1,3]){
 test.describe(`phone image density ${density}`,()=>{
  test.use({viewport:{width:375,height:812},deviceScaleFactor:density});
  test('viewer selects a sharp phone-sized image instead of the largest file',async({page})=>{
   await page.goto('/#darbai');
   await page.locator('#country-lithuania [data-gallery-image]').first().click();
   const image=page.locator('#gallery-large');
   await expect(image).toBeVisible();
   await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
   const rendered=await image.evaluate(img=>({src:img.currentSrc,width:img.getBoundingClientRect().width,natural:img.naturalWidth,density:devicePixelRatio}));
   expect(rendered.src).toMatch(/-(480|960)\.webp$/);
   // Source width is recorded independently of density-adjusted naturalWidth.
   const source=await page.locator('#country-lithuania [data-gallery-image] img').first().getAttribute('srcset');
   const candidate=source.split(',').map(s=>s.trim().split(' ')).find(([src])=>rendered.src.endsWith(src));
   expect(Number(candidate[1].slice(0,-1))).toBeGreaterThanOrEqual(Math.floor(rendered.width*rendered.density));
   await page.keyboard.press('ArrowRight');
   await expect(page.locator('#gallery-count')).toHaveText('2 / 7');
   await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  });
 });
}
