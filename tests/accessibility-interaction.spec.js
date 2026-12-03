const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
const {textField}=require('./support/text-field');

test('labeled textbox stays editable after scanning a named region',async({page})=>{
 await page.setContent(`<!doctype html><html lang="en"><head><title>Accessible form</title></head><body><main><section aria-labelledby="heading"><h1 id="heading">Project enquiry</h1></section><label for="name">Your name</label><input id="name" name="name" autocomplete="name"></main></body></html>`);
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 expect(results.violations).toEqual([]);
 const field=textField(page,'Your name');
 await field.fill('Test visitor');
 await expect(field).toHaveValue('Test visitor');
 await expect(field).toHaveAccessibleName('Your name');
 await expect(page.locator('section')).toHaveAttribute('aria-labelledby','heading');
 await expect(page.locator('#heading')).toHaveText('Project enquiry');
});
