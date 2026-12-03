const {textField}=require('./support/text-field');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
async function scan(page, testInfo, state) {
 const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 await testInfo.attach('axe-'+state, {body:JSON.stringify(results.violations,null,2),contentType:'application/json'});
 expect(results.violations).toEqual([]);
}
async function completeForm(page) {
 await textField(page, 'Jūsų vardas').fill('Bandymas');
 await textField(page, 'El. paštas arba telefono numeris').fill('test@example.com');
 await textField(page, 'Ką norėtumėte pagaminti?').fill('Norėčiau aptarti medžio masyvo gaminį.');
 await page.getByRole('checkbox').check();
}
test('responsive layouts and initial accessibility',async({page},testInfo)=>{
 const errors=[]; page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await expect(page).toHaveTitle(/VOMEDA/);
 for (const width of [375,768,1024,1440]) {
  await page.setViewportSize({width,height:900});
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await scan(page,testInfo,'width-'+width);
 }
 expect(errors).toEqual([]);
});
test('mobile menu anchors keyboard and privacy',async({page},testInfo)=>{
 await page.setViewportSize({width:375,height:900}); await page.goto('/');
 const menu=page.locator('.menu-toggle');
 await expect(menu).toHaveAccessibleName('Meniu');
 await expect(menu).toHaveCSS('color','rgb(28, 25, 21)');
 await expect(menu).toHaveCSS('-webkit-text-fill-color','rgb(28, 25, 21)');
 await menu.click(); await expect(menu).toHaveAttribute('aria-expanded','true');
 await scan(page,testInfo,'menu');
 await page.keyboard.press('Escape'); await expect(menu).toBeFocused();
 await expect(menu).toHaveAttribute('aria-expanded','false');
 await menu.click();await page.getByRole('navigation').getByRole('link',{name:'Gamyba',exact:true}).click();
 await expect(page).toHaveURL(/#gamyba$/);await expect(menu).toHaveAttribute('aria-expanded','false');
 await page.locator('[data-privacy]').first().click();await expect(page.getByRole('dialog')).toBeVisible();
 await scan(page,testInfo,'privacy');await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect(page.locator('[data-privacy]').first()).toBeFocused();
});
test('form errors are linked and delivery is honest',async({page},testInfo)=>{
 await page.addInitScript(()=>window.VOMEDA_FORM_ENDPOINT='');
 await page.goto('/');await page.getByRole('button',{name:'Gauti pasiūlymą'}).click();
 await expect(page.locator('#form-status')).toBeFocused();await expect(page.locator('#form-status a')).toHaveCount(4);
 await scan(page,testInfo,'errors');
 await page.locator('#form-status a').first().click();await expect(page.locator('#name')).toBeFocused();
 await completeForm(page); await page.getByRole('button',{name:'Gauti pasiūlymą'}).click();
 await expect(page.getByRole('status')).toContainText('Užklausa neišsiųsta');
 await expect(page.locator('#name')).toHaveValue('Bandymas');
 await page.locator('#contact').fill('wrong');await page.getByRole('button',{name:'Gauti pasiūlymą'}).click();
 await expect(page.locator('#contact')).toHaveAttribute('aria-invalid','true');
 await page.locator('#contact').fill('+370 600 12345');await page.getByRole('button',{name:'Gauti pasiūlymą'}).click();
 await expect(page.getByRole('status')).toContainText('Užklausa neišsiųsta');
});
test('backend loading failure retry and acknowledged success',async({page})=>{
 await page.addInitScript(()=>window.VOMEDA_FORM_ENDPOINT='/test-inquiry');
 await page.goto('/');await completeForm(page);
 let requestCount=0;
 await page.route('**/test-inquiry',async route=>{
  requestCount++;await new Promise(resolve=>setTimeout(resolve,350));
  await route.fulfill({status:requestCount===1?500:200,body:'{}',contentType:'application/json'});
 });
 const submit=page.getByRole('button',{name:'Gauti pasiūlymą'});await submit.click();
 await expect(page.getByRole('button',{name:'Siunčiama…'})).toBeDisabled();
 await expect(page.getByRole('status')).toContainText('išsiųsti nepavyko');
 await expect(page.locator('#name')).toHaveValue('Bandymas');
 await submit.click();await expect(page.getByRole('status')).toContainText('Užklausa išsiųsta');
 await expect(page.locator('#name')).toHaveValue('');
});
test('reduced motion and skip link',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
 if (test.info().project.name === 'webkit') await page.getByRole('link',{name:'Pereiti prie turinio'}).focus();
 else await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Pereiti prie turinio'})).toBeFocused();
 await page.keyboard.press('Enter');await expect(page).toHaveURL(/#turinys$/);
});

test('Lithuania gallery images navigation focus and accessibility',async({page},testInfo)=>{
 await page.goto('/');
 const photos=page.locator('#country-lithuania [data-gallery-image]');await expect(photos).toHaveCount(7);
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await photos.first().scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await photos.first().click();
 const dialog=page.locator('#gallery-dialog');await expect(dialog).toBeVisible();
 await expect(page.locator('#gallery-count')).toHaveText('1 / 7');
 await expect(page.locator('#gallery-large')).toHaveJSProperty('complete',true);
 expect(await page.locator('#gallery-large').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await scan(page,testInfo,'gallery');
 await page.keyboard.press('ArrowRight');await expect(page.locator('#gallery-count')).toHaveText('2 / 7');
 await page.getByRole('button',{name:'Ankstesnė nuotrauka'}).click();await expect(page.locator('#gallery-count')).toHaveText('1 / 7');
 await page.keyboard.press('ArrowLeft');await expect(page.locator('#gallery-count')).toHaveText('7 / 7');
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(photos.first()).toBeFocused();
});

test('country filters and scoped photo navigation',async({page},testInfo)=>{
 await page.goto('/#darbai');
 for(const [key,label,count] of [['lithuania','Lietuva',7],['germany','Vokietija',3],['france','Prancūzija',6]]){
  const filter=page.getByRole('button',{name:label,exact:true});await filter.click();
  await expect(filter).toHaveAttribute('aria-pressed','true');
  const group=page.locator('#country-'+key);await expect(group).toBeVisible();
  await expect(page.locator('.country-group:visible')).toHaveCount(1);
  await expect(group.locator('[data-gallery-image]')).toHaveCount(count);
  await group.locator('[data-gallery-image]').first().click();
  await expect(page.locator('#gallery-title')).toHaveText(label);
  await expect(page.locator('#gallery-count')).toHaveText('1 / '+count);
  await page.keyboard.press('ArrowLeft');await expect(page.locator('#gallery-count')).toHaveText(count+' / '+count);
  await expect(page.locator('#gallery-large')).toHaveJSProperty('complete',true);
  expect(await page.locator('#gallery-large').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await scan(page,testInfo,key+'-viewer');
  await page.keyboard.press('Escape');
 }
 await scan(page,testInfo,'country-filters');
 await page.setViewportSize({width:375,height:900});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('new Lithuanian ceiling and cabinet photographs load in viewer',async({page},testInfo)=>{
 await page.goto('/#darbai');
 for(const text of ['Medinės lubos su sijomis ir medinis turėklas interjere','Pakabinama spintelė su vertikaliai rievėtu fasadu po televizoriumi']){
  const photo=page.locator('#country-lithuania [data-gallery-image]').filter({has:page.getByRole('img',{name:text,exact:true})});
  await photo.click();
  await expect(page.locator('#gallery-large')).toHaveAttribute('alt',text);
  await expect.poll(()=>page.locator('#gallery-large').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await expect(page.locator('#gallery-error')).toBeHidden();
  await scan(page,testInfo,'new-lithuania-photo');
  await page.keyboard.press('Escape');await expect(photo).toBeFocused();
 }
});
