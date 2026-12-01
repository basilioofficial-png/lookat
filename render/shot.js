const {chromium}=require('playwright');
(async()=>{const [,,page,out,w,h]=process.argv;
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:+w||1080,height:+h||1920}}); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('console',m.text())});
 await p.goto('file://'+require('path').resolve(page)); await p.waitForFunction('window.ready===true',{timeout:60000});
 await p.screenshot({path:out}); await b.close();})();
