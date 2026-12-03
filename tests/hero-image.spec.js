const {test,expect}=require('@playwright/test');

test('project photograph loads beside the introduction and stacks below it on phones',async({page})=>{
 for(const [url,alt] of [['/','Lenkti tamsios medienos laiptai'],['/en.html','Curved dark wood staircase']]){
  await page.goto(url);
  for(const width of [375,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   const image=page.locator('.hero-visual img');
   await expect(image).toBeVisible();
   await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const photo=await image.boundingBox();
   const heading=await page.locator('#hero-title').boundingBox();
   const action=await page.locator('.hero .button').boundingBox();
   if(width>800) expect(photo.x).toBeGreaterThanOrEqual(heading.x+heading.width);
   else expect(photo.y).toBeGreaterThan(action.y+action.height);
  }
  await expect(page.locator('.hero-visual figcaption')).toContainText(url==='/'?'Pav. 1':'Fig. 1');
  await expect(page.locator('.hero-visual a')).toHaveCount(0);
 }
});

test('hero image failure leaves a clear fallback and usable contact invitation',async({page})=>{
 await page.route('**/sweeping-dark-wood-staircase-*',route=>route.abort());
 await page.goto('/');
 await expect(page.locator('.hero-image-fallback')).toBeVisible();
 await expect(page.locator('.hero-visual img')).toBeHidden();
 await page.locator('.hero .button').click();
 await expect(page).toHaveURL(/#kontaktai$/);
});
