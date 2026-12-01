import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/c2");
await fs.mkdir(out, { recursive: true });
const routes = ["/about", "/activities", ...["farm-management","agricultural-drones","agritech","export-supply"].map(s=>"/activities/"+s)];
const browser = await chromium.launch();
const records = [];
try {
  for (const locale of ["ar","en"]) for (const route of routes) for (const width of [320,390,768,1024,1366,1920]) {
    const prefix = locale === "en" ? "/en" : "";
    const context = await browser.newContext({viewport:{width,height:width<768?844:900}, reducedMotion:"reduce"});
    const page = await context.newPage();
    const errors=[]; const videos=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{if(/\.mp4(?:$|\?)/.test(r.url())) videos.push(r.url());});
    try {
      const response=await page.goto(base+prefix+route,{waitUntil:"load"});
      await page.evaluate(()=>document.fonts.ready);
      for(let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=600){
        await page.evaluate(y=>window.scrollTo(0,y),y); await page.waitForTimeout(45);
      }
      await page.waitForTimeout(350);
      const dom=await page.evaluate(()=>({
        lang:document.documentElement.lang,dir:document.documentElement.dir,
        h1:document.querySelectorAll("h1").length,
        overflow:document.documentElement.scrollWidth-innerWidth,
        broken:[...document.querySelectorAll("main img")].filter(i=>!i.complete||!i.naturalWidth).length,
        ar:document.querySelector('.adc-header-language a[lang="ar"]')?.getAttribute("href"),
        en:document.querySelector('.adc-header-language a[lang="en"]')?.getAttribute("href"),
        anchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
        links:[...document.querySelectorAll("main a[href], header a[href], footer a[href]")].map(a=>a.getAttribute("href")),
      }));
      const valid= response?.status()===200 && dom.lang===locale && dom.dir===(locale==="ar"?"rtl":"ltr") && dom.h1===1 && dom.overflow<=1 && dom.broken===0 && dom.ar===route && dom.en==="/en"+route && !dom.anchors.length && !errors.length && !videos.length;
      records.push({locale,route,width,valid,dom,errors,videos});
      if(width===390||width===1366){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(out,locale+"-"+route.slice(1).replaceAll("/","-")+"-"+width+".jpg"),fullPage:true,type:"jpeg",quality:76});}
    } catch(error){records.push({locale,route,width,valid:false,error:String(error)});}
    finally {await context.close();}
  }
} finally {await browser.close();}
await fs.writeFile(path.join(out,"validation.json"),JSON.stringify(records,null,2));
console.log("Profiles",records.length,"passed",records.filter(r=>r.valid).length);
if(records.some(r=>!r.valid))process.exitCode=1;
