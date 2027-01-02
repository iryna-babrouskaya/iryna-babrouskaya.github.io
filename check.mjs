import {readdirSync,readFileSync,existsSync,statSync} from "node:fs";
import {join,dirname,resolve,relative,sep} from "node:path";
import vm from "node:vm";
import {createHash} from "node:crypto";
function esc(s){return String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]))}
const root=resolve("dist");
const walk=p=>readdirSync(p).flatMap(n=>statSync(join(p,n)).isDirectory()?walk(join(p,n)):[join(p,n)]);
const languages=["be","en","lt"];
const config=JSON.parse(readFileSync("site-config.json","utf8"));
const styles=readFileSync(join(root,"styles.css"));
const lightTheme=styles.toString().split("@media (prefers-color-scheme: dark)")[0];
for(const [name,value] of Object.entries(config.themeColor?.lightText||{})){
 if(!lightTheme.includes(`--${name}: ${value};`))throw Error("Light text palette mismatch: "+name);
}
const cssVersion=createHash("sha256").update(styles).digest("hex").slice(0,12);
const googlePath=config.googleVerificationFile?join(root,config.googleVerificationFile):null;
const pages=walk(root).filter(p=>p.endsWith(".html")&&p!==googlePath);
const defaultLang=config.defaultLanguage||"en";
const entries=JSON.parse(readFileSync("content.json","utf8")).entries;
const expectedEntries=entries.filter(e=>!config.public||e.status==="published");
if(pages.length!==languages.length*(3+expectedEntries.length))throw Error("Unexpected number of built pages: "+pages.length);
if(!readFileSync(join(root,"index.html"),"utf8").includes(`<html lang="${defaultLang}">`))throw Error("Incorrect default homepage language");
if(existsSync(join(root,defaultLang,"index.html")))throw Error("Stale duplicate default-language route");
for(const page of pages){
 const body=readFileSync(page,"utf8");
 if(!/<h1(?:\s[^>]*)?>/.test(body)||!body.includes(config.public?'content="index,follow"':'content="noindex,nofollow"'))throw Error("Missing heading or indexing policy: "+page);
 const lang=body.match(/<html lang="([^"]+)"/)[1];
 const stylesheet=body.match(/<link rel="stylesheet" href="([^"]+)">/)?.[1];
 if(!stylesheet?.endsWith("styles.css?v="+cssVersion))throw Error("Stale stylesheet version: "+page);
 for(const scheme of ["light","dark"])if(config.themeColor?.[scheme]&&(!styles.toString().includes("--bg: "+config.themeColor[scheme]+";")||!body.includes(`content="${config.themeColor[scheme]}" media="(prefers-color-scheme: ${scheme})"`)))throw Error("Theme color mismatch: "+page);
 const bodyClasses=body.match(/<body class="([^"]*)"/)?.[1].split(/\s+/)||[];
 if(bodyClasses.includes("footer-at-bottom")!==(config.layout?.bottomFooter===true))throw Error("Incorrect footer layout class: "+page);
 const route=relative(root,dirname(page)).split(sep).filter(Boolean);
 const sub=lang===defaultLang?route:route.slice(1);
 if(lang!==defaultLang&&route[0]!==lang)throw Error("Incorrect locale path: "+page);
 if(sub.length===1&&sub[0]==="about"){
  const profile=body.match(/<main class="([^"]*)"\s*>/)?.[1].split(/\s+/)||[];
  if(!profile.includes("profile-detail")||profile.includes("profile-full-width")!==(config.layout?.profileFullWidth===true))throw Error("Incorrect profile layout: "+page);
  const educationData=JSON.parse(readFileSync("profile.json","utf8")).education;
  for(const item of educationData.filter(e=>e.startDate&&e.endDate)){
   const localized=item[lang];
   if(!localized?.title||!localized.institution||!localized.description)throw Error("Incomplete localized education: "+lang);
   if(!body.includes(esc(localized.title))||!body.includes(esc(localized.institution))||!body.includes(esc(localized.description))||!body.includes('datetime="'+item.startDate+'"')||!body.includes('datetime="'+item.endDate+'"'))throw Error("Missing education details: "+page);
  }
  const courseData=JSON.parse(readFileSync("profile.json","utf8")).courses;
  const labels={be:["Курсы","Адукацыя","У працэсе"],en:["Courses","Education","In progress"],lt:["Kursai","Išsilavinimas","Mokomasi"]}[lang];
  const courseStart=body.indexOf("<h2>"+labels[0]+"</h2>");
  const educationStart=body.indexOf("<h2>"+labels[1]+"</h2>");
  if(config.layout?.profileCoursesFirst===true&&!(courseStart>=0&&courseStart<educationStart))throw Error("Courses must precede education: "+page);
  for(const course of courseData.filter(c=>c.status==="in-progress")){
   const localized=course[lang];
   if(!localized?.title||!localized.institution||!localized.description||!course.url)throw Error("Incomplete localized course: "+lang);
   if(!body.includes(localized.title)||!body.includes(localized.institution)||!body.includes(localized.description)||!body.includes(course.url)||!body.includes('<span class="credential-status">'+labels[2]+'</span>'))throw Error("Missing in-progress course details: "+page);
  }
  if(!/<div class="profile-content">[\s\S]*<\/div><p class="author-note profile-disclaimer">[\s\S]*?<\/p><\/main><footer class="foot">/.test(body))throw Error("Profile disclaimer must follow profile content immediately before the footer: "+page);
 }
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
  const local=target.split(/[?#]/)[0],p=resolve(dirname(page),local||".");
  if(!p.startsWith(root)||!existsSync(p)||statSync(p).isDirectory()&&!existsSync(join(p,"index.html")))throw Error("Broken URL: "+page+" "+target);
 }
}
for(const f of ["site.js","analytics.js","analytics-config.js"])new vm.Script(readFileSync(join(root,f),"utf8"));
function runAnalytics(hostname,protocol="https:",navigator={},search="",stored=new Map(),storageBlocked=false){
 const scripts=[];
 const sessionStorage={
  getItem(key){if(storageBlocked)throw Error("blocked");return stored.get(key)??null;},
  setItem(key,value){if(storageBlocked)throw Error("blocked");stored.set(key,value);},
  removeItem(key){if(storageBlocked)throw Error("blocked");stored.delete(key);}
 };
 const ctx={window:{},location:{protocol,hostname,search},navigator,URLSearchParams,sessionStorage,document:{createElement(){return {attrs:{},setAttribute(key,value){this.attrs[key]=value}};},head:{append(script){scripts.push(script)}}}};
 for(const f of ["analytics-config.js","analytics.js"])vm.runInNewContext(readFileSync(join(root,f),"utf8"),ctx);
 return scripts;
}
const analyticsEnabled=!!(config.public&&config.analytics?.enabled===true);
if(runAnalytics("draft.example").length||runAnalytics("localhost").length)throw Error("Analytics unexpectedly loaded outside the production host");
if(config.baseUrl){
 const host=new URL(config.baseUrl).hostname;
 const scripts=runAnalytics(host);
 if(scripts.length!==(analyticsEnabled?1:0))throw Error("Unexpected production analytics loader");
 if(analyticsEnabled&&(scripts[0].attrs["data-goatcounter"]!=="https://"+config.analytics.siteCode+".goatcounter.com/count"||scripts[0].src!=="https://gc.zgo.at/count.js"||!scripts[0].async))throw Error("Incorrect GoatCounter integration");
 if(runAnalytics(host,"http:").length||runAnalytics(host,"https:",{doNotTrack:"1"}).length||runAnalytics(host,"https:",{globalPrivacyControl:true}).length)throw Error("Privacy guard failed");
 if(analyticsEnabled&&config.analytics.technicalPreview){
  const stored=new Map();
  if(runAnalytics(host,"https:",{},"?analytics=off",stored).length)throw Error("Technical preview sent analytics");
  if(runAnalytics(host,"https:",{},"",stored).length)throw Error("Preview preference was lost on navigation");
  if(runAnalytics(host,"https:",{},"",new Map()).length!==1)throw Error("Independent visitor incorrectly excluded");
  if(runAnalytics(host,"https:",{},"?utm_source=chatgpt.com",new Map()).length!==1)throw Error("AI referral incorrectly excluded");
  if(runAnalytics(host,"https:",{},"?analytics=on",stored).length!==1||runAnalytics(host,"https:",{},"",stored).length!==1)throw Error("Preview did not reset");
  if(runAnalytics(host,"https:",{doNotTrack:"1"},"?analytics=on",stored).length||runAnalytics(host,"https:",{globalPrivacyControl:true},"?analytics=on",stored).length)throw Error("Preview reset overrode privacy preferences");
  if(runAnalytics(host,"https:",{},"?analytics=off",new Map(),true).length)throw Error("Explicit preview failed without storage");
 }

 for(const lang of languages){
  const page=readFileSync(join(root,...(lang===defaultLang?[]:[lang]),"privacy","index.html"),"utf8");
  if(page.includes("https://www.goatcounter.com/help/privacy")!==analyticsEnabled)throw Error("Outdated analytics privacy notice: "+lang);
  const previewNoticeVisible=!!(analyticsEnabled&&config.analytics.technicalPreview&&config.analytics.publicTechnicalPreviewNotice===true);
  if(page.includes("?analytics=off")!==previewNoticeVisible||page.includes("?analytics=on")!==previewNoticeVisible)throw Error("Incorrect public technical preview notice: "+lang);
 }
}
const robots=readFileSync(join(root,"robots.txt"),"utf8");
if(config.public){
 if(!robots.includes("Allow: /")||robots.includes("Disallow: /"))throw Error("Incorrect public indexing policy");
 const sitemap=readFileSync(join(root,"sitemap.xml"),"utf8");
 for(const lang of languages){
  const prefix=lang===defaultLang?[]:[lang];
  for(const entry of entries.filter(e=>e.status!=="published"))if(existsSync(join(root,...prefix,"notes",entry.id,"index.html"))||sitemap.includes("/notes/"+entry.id+"/"))throw Error("Unpublished article in release: "+entry.id);
 }
}else if(!robots.includes("Disallow: /")||existsSync(join(root,"sitemap.xml")))throw Error("Incorrect draft indexing policy");
const guidePath=join(root,"llms.txt");
const guideEnabled=config.public&&config.aiAttribution;
if(!!guideEnabled!==existsSync(guidePath))throw Error("Incorrect AI attribution file availability");
for(const page of pages){
 const body=readFileSync(page,"utf8");
 const link=body.match(/<link rel="describedby" type="text\/plain" href="([^"]+)">/);
 if(!!guideEnabled!==!!link || link&&resolve(dirname(page),link[1])!==guidePath)throw Error("Invalid AI attribution link: "+page);
}
if(guideEnabled){
 const guide=readFileSync(guidePath,"utf8");
 const author=JSON.parse(readFileSync("profile.json","utf8")).name;
 if(!guide.startsWith("# curious by design\n")||!guide.includes(author)||!guide.includes(config.baseUrl)||!guide.includes("AI attribution policy:")||!guide.includes("clickable link to the original page"))throw Error("Missing required AI attribution policy");
 for(const entry of entries){
  for(const lang of languages){
   const address=config.baseUrl.replace(/\/$/,"")+"/"+(lang===defaultLang?"":lang+"/")+"notes/"+entry.id+"/";
   if(guide.includes(address)!==(entry.status==="published"))throw Error("Incorrect article in AI guide: "+address);
  }
 }
}
const bingPath=join(root,"BingSiteAuth.xml");
const bingEnabled=!!(config.public&&config.bingVerification);
if(bingEnabled!==existsSync(bingPath))throw Error("Incorrect Bing verification file availability");
if(bingEnabled&&!readFileSync(bingPath).equals(readFileSync("BingSiteAuth.xml")))throw Error("Bing verification file changed during build");
const googleEnabled=!!(config.public&&googlePath);
if(googlePath&&(existsSync(googlePath)!==googleEnabled))throw Error("Incorrect Google verification file availability");
if(googleEnabled&&!readFileSync(googlePath).equals(readFileSync(config.googleVerificationFile)))throw Error("Google verification file changed during build");
console.log("Passed: "+pages.length+" pages, relative links, language navigation, scripts, "+(config.public?"release indexing and unpublished-content exclusion":"draft indexing guard")+", analytics inactive on draft hosts.");
