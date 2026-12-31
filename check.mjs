import {readdirSync,readFileSync,existsSync,statSync} from "node:fs";
import {join,dirname,resolve,relative,sep} from "node:path";
import vm from "node:vm";
const root=resolve("dist");
const walk=p=>readdirSync(p).flatMap(n=>statSync(join(p,n)).isDirectory()?walk(join(p,n)):[join(p,n)]);
const pages=walk(root).filter(p=>p.endsWith(".html"));
const languages=["be","en","lt"];
const defaultLang=JSON.parse(readFileSync("site-config.json","utf8")).defaultLanguage||"en";
if(!readFileSync(join(root,"index.html"),"utf8").includes(`<html lang="${defaultLang}">`))throw Error("Incorrect default homepage language");
if(existsSync(join(root,defaultLang,"index.html")))throw Error("Stale duplicate default-language route");
for(const page of pages){
 const body=readFileSync(page,"utf8");
 if(!/<h1(?:\s[^>]*)?>/.test(body)||!body.includes('content="noindex,nofollow"'))throw Error("Missing heading or draft guard: "+page);
 const lang=body.match(/<html lang="([^"]+)"/)[1];
 const route=relative(root,dirname(page)).split(sep).filter(Boolean);
 const sub=lang===defaultLang?route:route.slice(1);
 if(lang!==defaultLang&&route[0]!==lang)throw Error("Incorrect locale path: "+page);
 const nav=body.match(/<div class="languages"[^>]*>(.*?)<\/div>/s)?.[1];
 const switches=nav?[...nav.matchAll(/<a href="([^"]+)" lang="([^"]+)"[^>]*>([A-Z]{2})<\/a>/g)]:[];
 if(!languages.includes(lang)||switches.length!==languages.length||new Set(switches.map(m=>m[2])).size!==languages.length||!languages.every(l=>switches.some(m=>m[2]===l)))throw Error("Missing localized navigation: "+page);
 for(const [,href,target,label] of switches){
  const expected=resolve(root,...(target===defaultLang?[]:[target]),...sub,"index.html");
  if(resolve(dirname(page),href,"index.html")!==expected||!existsSync(expected)||label!==target.toUpperCase())throw Error("Incorrect locale link: "+page+" "+href);
 }
 if((nav.match(/aria-current="true"/g)||[]).length!==1||!switches.find(m=>m[2]===lang)[0].includes('aria-current="true"'))throw Error("Incorrect active language: "+page);
 for(const [,target] of body.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^https?:|^#/.test(target))continue;
  const local=target.split("#")[0],p=resolve(dirname(page),local||".");
  if(!p.startsWith(root)||!existsSync(p)||statSync(p).isDirectory()&&!existsSync(join(p,"index.html")))throw Error("Broken URL: "+page+" "+target);
 }
}
for(const f of ["site.js","analytics.js","analytics-config.js"])new vm.Script(readFileSync(join(root,f),"utf8"));
let requests=0;
const ctx={window:{},location:{protocol:"https:",hostname:"draft.example"},navigator:{},document:{createElement(){requests++;return {setAttribute(){}};},head:{append(){}}}};
vm.runInNewContext(readFileSync(join(root,"analytics-config.js"),"utf8"),ctx);
vm.runInNewContext(readFileSync(join(root,"analytics.js"),"utf8"),ctx);
if(requests)throw Error("Draft analytics made requests");
if(!readFileSync(join(root,"robots.txt"),"utf8").includes("Disallow: /"))throw Error("Missing robots draft restriction");
console.log("Passed: "+pages.length+" pages, relative links, language navigation, scripts, draft indexing guard, inactive analytics.");
