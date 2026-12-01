import { chromium } from "@playwright/test";
const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const browser = await chromium.launch();
const paths = ["/", "/about", "/activities", ...["farm-management","agricultural-drones","agritech","export-supply"].map(x=>"/activities/"+x)];
let count=0;
try {
  for (const locale of ["ar","en"]) for (const path of paths) for (const width of [320,390,768,1366,1920]) {
    const prefix=locale==="ar"?"":"/en";
    const url=prefix+ (path==="/"&&prefix?"":path);
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    try {
      const response=await page.goto(base+url,{waitUntil:"load"});
      if(response?.status()!==200)throw Error("route response "+url);
      const header=page.locator(".adc-site-navigation");
      const actualAr=await header.locator('a[lang="ar"]').getAttribute("href");
      const actualEn=await header.locator('a[lang="en"]').getAttribute("href");
      if(actualAr!==path || actualEn!==(path==="/" ? "/en" : "/en"+path))throw Error("locale switch "+url);
      const mobile=width<1200;
      if(mobile)await header.locator(".adc-header-toggle").click();
      const selector=mobile?"#adc-activities-mobile":"#adc-activities-desktop";
      const toggle=header.locator('button[aria-controls="'+selector.slice(1)+'"]');
      if(await toggle.getAttribute("aria-expanded")!=="true")await toggle.click();
      const links=header.locator(selector+" a");
      if(await links.count()!==4 || !await links.first().isVisible())throw Error("activity menu "+url);
      for(const link of await links.all()) {
        const href=await link.getAttribute("href");
        if(!href?.startsWith(prefix+"/activities/"))throw Error("incorrect locale "+href);
      }
      await page.keyboard.press("Escape");
      if(mobile && await header.locator(".adc-header-toggle").getAttribute("aria-expanded")!=="false")throw Error("mobile Escape");
      if(!mobile && await toggle.getAttribute("aria-expanded")!=="false")throw Error("desktop Escape");
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
      if(overflow)throw Error("overflow "+url+" "+width);
      const overlap=await header.locator(".adc-header-inner").evaluate(el=>{
        const logo=el.querySelector(".adc-header-logo").getBoundingClientRect();
        const elements=[...el.querySelectorAll(".adc-header-desktop-nav a,.adc-header-toggle,.adc-header-language")].filter(x=>x.getClientRects().length);
        return elements.some(x=>{const r=x.getBoundingClientRect();return Math.min(r.right,logo.right)-Math.max(r.left,logo.left)>1 && Math.min(r.bottom,logo.bottom)-Math.max(r.top,logo.top)>1;});
      });
      if(overlap)throw Error("header overlap "+url+" "+width);
      count++;
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
console.log("Navigation profiles passed:",count);
