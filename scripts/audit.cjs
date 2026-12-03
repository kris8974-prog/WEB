const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
fs.mkdirSync('reports',{recursive:true});
for(const profile of ['mobile','desktop']){
 const args=['--yes','lighthouse','http://127.0.0.1:5173','--chrome-flags=--headless','--output=json',`--output-path=reports/${profile}.json`,'--quiet'];
 if(profile==='desktop')args.push('--preset=desktop');
 const result=spawnSync(process.platform==='win32'?'npx.cmd':'npx',args,{shell:process.platform==='win32',stdio:'inherit',env:{...process.env,CHROME_PATH:require('playwright').chromium.executablePath()}});
 if(result.status!==0)process.exit(result.status||1);
 const report=JSON.parse(fs.readFileSync(`reports/${profile}.json`));
 console.log(profile,JSON.stringify({scores:Object.fromEntries(Object.entries(report.categories).map(([key,value])=>[key,value.score])),LCP:report.audits['largest-contentful-paint'].displayValue,CLS:report.audits['cumulative-layout-shift'].displayValue}));
}
