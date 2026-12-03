// Compare rendered layout/style snapshots before and after a CSS refactor.
const {chromium}=require('playwright');
const fs=require('node:fs');
const zlib=require('node:zlib');
(async()=>{
 const browser=await chromium.launch();
 const snapshots={};
 try{
  for(const language of ['index.html','en.html']) for(const width of [375,768,1024,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.goto('http://127.0.0.1:5173/'+language);
   await page.evaluate(()=>document.fonts.ready);
   await page.mouse.move(0,0);
   const capture=async(state)=>{
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    snapshots[`${language}-${width}-${state}`]=await page.evaluate(()=>{
     const properties=['display','position','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','borderTopColor','textDecorationLine','outlineStyle','gap','alignItems','justifyContent'];
     return [...document.querySelectorAll('body,body *')].filter(e=>e.getClientRects().length).map(e=>{
      const box=e.getBoundingClientRect(),style=getComputedStyle(e);
      return {element:e.tagName+'#'+e.id+'.'+e.className,box:['x','y','width','height'].map(k=>Math.round(box[k]*1000)/1000),style:properties.map(k=>style[k])};
     });
    });
   };
   await capture('page');
   if(width<=1000){await page.locator('.menu-toggle').click();await capture('menu');await page.keyboard.press('Escape')}
   await page.locator('[data-privacy]').first().click();await capture('privacy');
   await page.close();
  }
 }finally{await browser.close()}
 if(process.argv[2]==='baseline'){
  fs.writeFileSync('reports/css-parity-before.json.gz',zlib.gzipSync(JSON.stringify(snapshots)));
  console.log(`Captured ${Object.keys(snapshots).length} baseline states.`);
 }else{
  const before=JSON.parse(zlib.gunzipSync(fs.readFileSync('reports/css-parity-before.json.gz')).toString('utf8'));
  // Resized image decoding can round intrinsic boxes by a browser layout unit.
  // Styles and element order must match exactly; allow only 1/16 CSS pixel in geometry.
  const changed=Object.keys(snapshots).filter(key=>{
   const left=before[key],right=snapshots[key];
   return left.length!==right.length || left.some((item,index)=>{
    const other=right[index];
    return item.element!==other.element || JSON.stringify(item.style)!==JSON.stringify(other.style) || item.box.some((value,k)=>Math.abs(value-other.box[k])>1/16);
   });
  });
  if(changed.length){
   fs.writeFileSync('reports/css-parity-after.json',JSON.stringify(snapshots));
   console.error('Changed states:',changed.join(', '));process.exitCode=1;
  }else console.log(`Matched all ${Object.keys(snapshots).length} states: exact typography/colors/spacing/control styles; geometry within 1/16 CSS pixel.`);
 }
})().catch(error=>{console.error(error);process.exitCode=1});
