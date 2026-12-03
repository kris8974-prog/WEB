const {test,expect}=require('@playwright/test');
const endpoint='https://formspree.io/f/xlgkbprz';
async function fill(page,contact='visitor@example.com'){
 await page.locator('#name').fill('Test visitor');await page.locator('#contact').fill(contact);await page.locator('#message').fill('A custom woodwork enquiry.');await page.locator('#consent').check();
}
for(const [url,success,sending] of [['/','Užklausa išsiųsta','Siunčiama…'],['/en.html','Your enquiry has been sent.','Sending…']]){
 test(`Formspree submits the agreed fields and only confirms acceptance on ${url}`,async({page})=>{
  let releaseResponse;const responseReady=new Promise(resolve=>{releaseResponse=resolve});
  const requests=[];await page.route('https://formspree.io/**',async route=>{requests.push(route.request());await responseReady;await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'})});
  await page.goto(url);await expect(page.locator('#inquiry')).toHaveAttribute('action',endpoint,{timeout:1000});
  await page.locator('#inquiry [type=submit]').click();expect(requests).toHaveLength(0);
  await fill(page);await page.locator('#inquiry [type=submit]').click();await expect(page.getByRole('button',{name:sending,exact:true})).toBeDisabled();
  await page.locator('#inquiry').evaluate(f=>f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
  releaseResponse();
  await expect(page.locator('#form-status')).toContainText(success);expect(requests).toHaveLength(1);
  expect(requests[0].url()).toBe(endpoint);expect(requests[0].headers().accept).toBe('application/json');
  expect(requests[0].postDataJSON()).toMatchObject({name:'Test visitor',contact:'visitor@example.com',email:'visitor@example.com',message:'A custom woodwork enquiry.',consent:true});
  await expect(page.locator('#name')).toHaveValue('');
 });
}
test('Formspree rate limits and network errors preserve phone enquiries for retry',async({page})=>{
 const payloads=[];let attempt=0;
 await page.route('https://formspree.io/**',async route=>{payloads.push(route.request().postDataJSON());attempt++;if(attempt===1)await route.fulfill({status:429,contentType:'application/json',body:'{"errors":[{"message":"Limit"}]}'});else if(attempt===2)await route.abort();else await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'})});
 await page.goto('/');await fill(page,'+370 600 12345');await page.locator('#inquiry [type=submit]').click();await expect(page.locator('#form-status')).toContainText('Pabandykite po kelių minučių');await expect(page.locator('#contact')).toHaveValue('+370 600 12345');
 await page.locator('#inquiry [type=submit]').click();await expect(page.locator('#form-status')).toContainText('išsiųsti nepavyko');await expect(page.locator('#message')).toHaveValue('A custom woodwork enquiry.');
 await page.locator('#inquiry [type=submit]').click();await expect(page.locator('#form-status')).toContainText('Užklausa išsiųsta');
 for(const payload of payloads){expect(payload.contact).toBe('+370 600 12345');expect(payload).not.toHaveProperty('email')}
});
