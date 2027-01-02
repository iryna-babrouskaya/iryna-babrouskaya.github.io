import {readFileSync,writeFileSync,mkdirSync,rmSync,cpSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {writeAiGuide} from "./ai-guide.mjs";
const content=JSON.parse(readFileSync("content.json","utf8"));
const config=JSON.parse(readFileSync("site-config.json","utf8"));
const cssVersion=createHash("sha256").update(readFileSync("assets/styles.css")).digest("hex").slice(0,12);
const profile=JSON.parse(readFileSync("profile.json","utf8"));
const brand="curious by design";
const analyticsEnabled=config.public&&config.analytics?.enabled===true;
if(analyticsEnabled&&(config.analytics.provider!=="goatcounter"||!/^[a-z0-9][a-z0-9-]*$/.test(config.analytics.siteCode||"")))throw Error("Invalid analytics configuration");
const googleFile=config.googleVerificationFile;
if(googleFile&&!/^google[a-f0-9]+\.html$/.test(googleFile))throw Error("Invalid Google verification filename");
if(config.public && (config.showPlannedEntries || !/^https:\/\//.test(config.baseUrl)))throw Error("Public release requires a HTTPS base URL and no planned entries");
const demoHidden=config.hideDemoEntries && !content.entries.some(e=>e.status==="published");
const notesAnchor=demoHidden?"":"#notes";
const langs=["be","en","lt"];
const defaultLang=config.defaultLanguage||"en";
if(!langs.includes(defaultLang))throw Error("Unsupported default language: "+defaultLang);
const languageNames={be:"Беларуская",en:"English",lt:"Lietuvių"};
const labels={
  be:{nav:"Навігацыя",language:"Мова",tags:"Тэгі",filter:"Фільтр паводле тэгаў",education:"Адукацыя",courses:"Курсы",certificates:"Сертыфікаты",inProgress:"У працэсе",empty:"Пакуль не дададзена."},
  en:{nav:"Navigation",language:"Language",tags:"Tags",filter:"Filter by tag",education:"Education",courses:"Courses",certificates:"Certificates",inProgress:"In progress",empty:"Not added yet."},
  lt:{nav:"Navigacija",language:"Kalba",tags:"Žymos",filter:"Filtruoti pagal žymas",education:"Išsilavinimas",courses:"Kursai",certificates:"Sertifikatai",inProgress:"Mokomasi",empty:"Dar neįtraukta."}
};
const t={
be:{home:"Нататкі",about:"Пра мяне",privacy:"Прыватнасць",label:"Асабісты творчы дзённік",hero:"Псіхалогія, тэхналогіі і творчасць",lead:"Агляды навуковай літаратуры, нататкі пра навучанне і даследчыя пытанні",asideTitle:"Праз прызму допытлівасці",aside:"Ад інжынернага мыслення — да разумення чалавека.",entries:"Нататкі і даследаванні",all:"Усе",psychology:"Псіхалогія",technology:"Тэхналогіі",creativity:"Творчасць",wellbeing:"Дабрабыт",research:"Метадалогія","art-therapy":"Арт-тэрапія",planned:"У планах",dateLabel:"Дэманстрацыйная дата",more:"Больш тэгаў",starLabel:"Пра аўтарку і межы блога",note:"Чарнавыя планы артыкулаў. Даты дэманстрацыйныя.",empty:"Тут з'явяцца артыкулы, калі будуць гатовыя.",aboutTitle:"Пра мяне",aboutFirst:"Frontend-інжынерка. Вывучаю псіхалогію і цікаўлюся ўплывам тэхналогій і творчасці на чалавека.",aboutSecond:"Гэты блог адлюстроўвае мой шлях навучання і не з’яўляецца прафесійнай псіхалагічнай дапамогай.",back:"Да ўсіх нататак",draft:"План артыкула. Гэты тэкст пакуль не з'яўляецца даследаваннем ці гатовай публікацыяй.",questions:"Пытанні для даследавання",sources:"Крыніцы",sourcesText:"Будуць дададзеныя правераныя крыніцы і бібліяграфія пасля вывучэння тэмы.",privacyTitle:"Прыватнасць",privacyText:"Аналітыка пакуль выключаная. У будучыні можа быць уключаная GoatCounter для агрэгаванай статыстыкі наведванняў, старонак і крыніц пераходаў. Сайт не выкарыстоўвае рэкламныя трэкеры. Да ўключэння аналітыкі гэтая старонка будзе ўдакладненая.",desc:"Асабісты даследчы дзённік пра псіхалогію, тэхналогіі і творчасць."},
en:{home:"Notes",about:"About",privacy:"Privacy",label:"A personal creative journal",hero:"Psychology, technology and creativity",lead:"Literature reviews, learning notes and questions for further research",asideTitle:"A curious perspective",aside:"From engineering thinking to understanding people.",entries:"Notes & research",all:"All",psychology:"Psychology",technology:"Technology",creativity:"Creativity",wellbeing:"Well-being",research:"Research methods","art-therapy":"Art therapy",planned:"Planned",dateLabel:"Illustrative date",more:"More tags",starLabel:"About the author and the scope of this blog",note:"Draft article outlines. Dates are illustrative.",empty:"Articles will appear here when they are ready.",aboutTitle:"About me",aboutFirst:"Frontend engineer exploring psychology and the ways technology and creativity shape human experience.",aboutSecond:"This blog documents my learning journey and is not a source of professional psychological advice.",back:"All notes",draft:"Article outline. This is not a completed study or published article.",questions:"Research questions",sources:"References",sourcesText:"Verified references and a bibliography will be added after reading and research.",privacyTitle:"Privacy",privacyText:"Analytics are currently disabled. GoatCounter may be enabled in the future for aggregate visit, page and referral statistics. There are no advertising trackers. This notice will be reviewed before analytics are enabled.",desc:"A personal research journal on psychology, technology and creativity."},
lt:{"home":"Užrašai","about":"Apie mane","privacy":"Privatumas","label":"Asmeninis kūrybos dienoraštis","hero":"Psichologija, technologijos ir kūryba","lead":"Mokslinės literatūros apžvalgos, mokymosi užrašai ir tyrimų klausimai","asideTitle":"Smalsumo žvilgsnis","aside":"Nuo inžinerinio mąstymo iki žmogaus supratimo.","entries":"Užrašai ir tyrimai","all":"Visi","psychology":"Psichologija","technology":"Technologijos","creativity":"Kūryba","wellbeing":"Gerovė","research":"Tyrimų metodika","art-therapy":"Meno terapija","planned":"Planuojama","dateLabel":"Pavyzdinė data","more":"Daugiau žymų","starLabel":"Apie autorę ir tinklaraščio ribas","note":"Straipsnių planų juodraščiai. Datos pavyzdinės.","empty":"Čia bus skelbiami parengti straipsniai.","aboutTitle":"Apie mane","aboutFirst":"Programinės įrangos inžinierė. Domiuosi psichologija ir technologijų bei kūrybos poveikiu žmogui.","aboutSecond":"Šis tinklaraštis atspindi mano mokymosi kelią ir nėra profesionali psichologinė pagalba.","back":"Visi užrašai","draft":"Straipsnio planas. Tai dar nėra baigtas tyrimas ar publikacija.","questions":"Tyrimo klausimai","sources":"Šaltiniai","sourcesText":"Patikrinti šaltiniai ir literatūros sąrašas bus pridėti išnagrinėjus temą.","privacyTitle":"Privatumas","privacyText":"Lankomumo analizė šiuo metu išjungta. Ateityje gali būti įjungta „GoatCounter“ suvestinei apsilankymų, puslapių peržiūrų ir nukreipimo šaltinių statistikai rinkti. Svetainėje nenaudojamos reklamos sekimo priemonės. Prieš įjungiant lankomumo analizę, šis pranešimas bus patikslintas.","desc":"Asmeninis tyrinėjimų dienoraštis apie psichologiją, technologijas ir kūrybą."}
};
const analyticsPrivacy={
  "be": "Блог выкарыстоўвае GoatCounter для статыстыкі наведванняў і разумення таго, як чытачы знаходзяць сайт. Сэрвіс можа збіраць шляхі старонак, крыніцы пераходаў, прыблізную краіну, браўзер, аперацыйную сістэму, мову і шырыню экрана. Па змаўчанні статыстыка агрэгаваная; IP-адрас і User-Agent часова апрацоўваюцца ў памяці да 8 гадзін для адрознення паўторных наведванняў і не захоўваюцца ў базе ў зыходным выглядзе. Аналітыка не выкарыстоўвае cookies або рэкламныя ідэнтыфікатары. Мы не загружаем яе, калі браўзер перадае Do Not Track або Global Privacy Control. GitHub Pages можа запісваць IP-адрасы наведвальнікаў для забеспячэння бяспекі.",
  "en": "This blog uses GoatCounter to measure visits and understand how readers discover the site. The service may collect page paths, referral sources, approximate country, browser, operating system, language and screen width. Statistics are aggregated by default; IP addresses and full user-agent strings are processed temporarily in memory for up to eight hours to distinguish repeat visits, not stored in the database in their original form. Analytics does not use cookies or advertising identifiers. We do not load analytics when the browser signals Do Not Track or Global Privacy Control. GitHub Pages may log visitors’ IP addresses for security purposes.",
  "lt": "Šiame tinklaraštyje naudojama „GoatCounter“ lankomumo statistikai ir tam, kad suprastume, kaip skaitytojai randa svetainę. Paslauga gali rinkti puslapių kelius, nukreipimo šaltinius, apytikslę šalį, naršyklę, operacinę sistemą, kalbą ir ekrano plotį. Pagal numatytuosius nustatymus statistika kaupiama suvestine forma; IP adresai ir visos naudotojo agento (User-Agent) eilutės iki 8 valandų laikinai apdorojami atmintyje, kad būtų galima atskirti pasikartojančius apsilankymus, tačiau duomenų bazėje originalia forma nesaugomi. Lankomumo analizė nenaudoja slapukų ar reklamos identifikatorių. Analizės neįjungiame, kai naršyklė perduoda „Do Not Track“ arba „Global Privacy Control“ signalą. „GitHub Pages“ gali registruoti lankytojų IP adresus saugumo tikslais."
};
const privacyLinkLabels={
  "be": [
    "Палітыка прыватнасці GoatCounter",
    "Прыватнасць GitHub"
  ],
  "en": [
    "GoatCounter privacy policy",
    "GitHub privacy statement"
  ],
  "lt": [
    "„GoatCounter“ privatumo politika",
    "„GitHub“ privatumo pareiškimas"
  ]
};
const privacyMeta={
  "be": "Прыватнасць і статыстыка наведванняў блога curious by design.",
  "en": "Privacy and visit statistics on curious by design.",
  "lt": "„curious by design“ privatumas ir lankomumo statistika."
};
const previewNotice={
  "be": " Для тэхнічных праверак можна выключыць аналітыку ў бягучай укладцы параметрам URL ?analytics=off. Гэтая настройка захоўваецца ў sessionStorage на час сесіі ўкладкі; ?analytics=on скідае яе.",
  "en": " For technical checks, the URL parameter ?analytics=off disables analytics in the current tab. This preference is stored in sessionStorage for the tab’s session; ?analytics=on clears it.",
  "lt": " Techninėms patikroms URL parametras ?analytics=off išjungia lankomumo analizę dabartiniame skirtuke. Ši nuostata saugoma sessionStorage skirtuko seanso metu; ?analytics=on ją pašalina."
};
if(analyticsEnabled)for(const lang of langs)t[lang].privacyText=analyticsPrivacy[lang]+(config.analytics.technicalPreview&&config.analytics.publicTechnicalPreviewNotice===true?previewNotice[lang]:"");
function esc(s){return String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]))}
function path(lang,sub=""){return (lang===defaultLang?"":lang+"/")+sub}
function html(lang,sub="",title="",description="",body="",pageClass="",indexable=true){
 const v=t[lang], label=labels[lang];
 const depth=path(lang,sub).split("/").filter(Boolean).length, rel="../".repeat(depth)||"./";
 const root=rel+path(lang), home=root||"./";
 const languageLinks=langs.map(l=>`<a href="${l===lang?"./":rel+path(l,sub)}" lang="${l}" hreflang="${l}" aria-label="${esc(languageNames[l])}"${l===lang?' aria-current="true"':""}>${l.toUpperCase()}</a>`).join("");
 const fullUrl=config.baseUrl?config.baseUrl.replace(/\/$/,"")+"/"+path(lang,sub):"";
 return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · ${esc(brand)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${config.public&&indexable?"index,follow":"noindex,nofollow"}"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="${esc(config.themeColor?.light||"#faf9f2")}" media="(prefers-color-scheme: light)"><meta name="theme-color" content="${esc(config.themeColor?.dark||"#101722")}" media="(prefers-color-scheme: dark)"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} · ${esc(brand)}"><meta property="og:description" content="${esc(description)}">${fullUrl?`<link rel="canonical" href="${esc(fullUrl)}">${langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${esc(config.baseUrl.replace(/\/$/,"")+"/"+path(l,sub))}">`).join("")}<link rel="alternate" hreflang="x-default" href="${esc(config.baseUrl.replace(/\/$/,"")+"/"+path(defaultLang,sub))}">`:""}${config.public&&config.aiAttribution?`<link rel="describedby" type="text/plain" href="${rel}llms.txt">`:""}<link rel="stylesheet" href="${rel}styles.css?v=${cssVersion}"><script defer src="${rel}analytics-config.js"></script><script defer src="${rel}analytics.js"></script><script defer src="${rel}site.js"></script></head><body class="${[pageClass,config.layout?.bottomFooter===true?"footer-at-bottom":""].filter(Boolean).join(" ")}"><div class="shell"><header class="top"><a href="${home}" class="brand" aria-label="${esc(brand)} — ${v.home}">${esc(brand)}</a><nav class="menu" aria-label="${label.nav}"><a href="${home}${notesAnchor}">${v.home}</a><a href="${home}about/">${v.about}</a><div class="languages" aria-label="${label.language}">${languageLinks}</div></nav></header>${body}<footer class="foot"><span>© ${Math.max(2027,new Date().getFullYear())} ${esc(profile.name)}</span><a href="${home}privacy/">${v.privacy}</a></footer></div></body></html>`;
}
function save(lang,sub,doc){const dir=join("dist",path(lang,sub));mkdirSync(dir,{recursive:true});writeFileSync(join(dir,"index.html"),doc)}
// Rebuild the static output from source assets; never retain obsolete routes.
rmSync("dist",{recursive:true,force:true});
cpSync("assets","dist",{recursive:true});
// Runtime config is generated from the release settings, not enabled on draft builds.
writeFileSync("dist/analytics-config.js","window.FIELD_NOTES_ANALYTICS = "+JSON.stringify({enabled:!!analyticsEnabled,siteCode:analyticsEnabled?config.analytics.siteCode:"",productionHosts:analyticsEnabled?[new URL(config.baseUrl).hostname]:[],technicalPreview:!!(analyticsEnabled&&config.analytics.technicalPreview)},null,2)+";\n");
const tagOrder=["psychology","technology","creativity","research","wellbeing","art-therapy"];
for(const e of content.entries) {
  for(const lang of langs) if(!e[lang]?.title||!e[lang]?.summary||(e.status!=="published"&&!Array.isArray(e[lang]?.questions)))throw Error("Missing localized article: "+e.id+" / "+lang);
  if(!Array.isArray(e.tags)||e.tags.length<1||e.tags.length>3||new Set(e.tags).size!==e.tags.length||e.tags.some(t=>!tagOrder.includes(t)))throw Error("Invalid article tags: "+e.id);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date||"") || Number.isNaN(Date.parse(e.date)))throw Error("Use a YYYY-MM-DD date: "+e.id);
}
for (const lang of langs){
 const v=t[lang];
 const visible=content.entries.filter(e=>e.status==="published"||(config.showPlannedEntries&&(!config.hideDemoEntries||demoHidden)));
 const activeTags=tagOrder.filter(tag=>visible.some(e=>e.tags.includes(tag)));
 const entries=visible.map(e=>`<article class="entry" data-tags="${esc(e.tags.join(" "))}"><div class="entry-top"><h2 class="entry-title"><a href="notes/${e.id}/">${esc(e[lang].title)}</a></h2><time class="entry-date" datetime="${esc(e.date)}"${e.status!=="published"?` aria-label="${esc(v.dateLabel)}: ${esc(e.date)}"`:""}>${esc(e.date)}</time></div><p class="entry-desc">${esc(e[lang].summary)}</p><div class="entry-tags" aria-label="${labels[lang].tags}">${e.tags.map(tag=>`<button type="button" class="tag" data-tag-link="${esc(tag)}">#${esc(v[tag].toLowerCase().replace(/\s+/g,"-"))}</button>`).join("")}</div></article>`).join("");
 const filters=["all",...activeTags].map(c=>`<button type="button" data-filter="${c}" aria-pressed="${c==="all"}">${v[c]}</button>`).join("");
 const body=`<main class="journal"><section class="intro"><h1 class="intro-title">${v.hero}</h1><p class="lead">${v.lead}<a class="footnote-star" href="#about" aria-label="${esc(v.starLabel)}">*</a></p></section><section id="notes" class="section${demoHidden?" demo-hidden":""}" aria-label="${esc(v.entries)}">${entries?`<div class="filters" aria-label="${labels[lang].filter}"><div class="filter-line">${filters}</div><div class="filter-more" hidden><button type="button" class="more-toggle" aria-label="${v.more}" aria-expanded="false" aria-controls="extra-filters" data-label="${v.more}">⋯</button><div id="extra-filters" class="filter-dropdown" hidden>${filters}</div></div></div>`:""}<div class="entries">${entries||`<p>${v.empty}</p>`}</div>${config.showPlannedEntries&&visible.some(e=>e.status!=="published")?`<p class="section-note">${v.note}</p>`:""}</section><section id="about" class="about" aria-label="${v.aboutTitle}"><article class="entry profile-entry"><div class="entry-top"><h2 class="entry-title"><a href="about/">${esc(profile.name)}</a></h2></div><p class="entry-desc">${esc(profile.role)}. ${esc(profile[lang].summary)}</p><p class="author-note"><span class="about-star" aria-hidden="true">*</span> ${v.aboutSecond}</p></article></section></main>`;
 save(lang,"",html(lang,"",v.hero,v.desc,body));
 for(const e of content.entries.filter(e=>!config.public || e.status==="published")){
  const d=e[lang],sub="notes/"+e.id+"/",back="../../",published=e.status==="published";
  const detailTags=e.tags.map(tag=>`<span class="tag">#${esc(v[tag].toLowerCase().replace(/\s+/g,"-"))}</span>`).join("");
  const contentBody=published?(d.body||[]).map(paragraph=>`<p>${esc(paragraph)}</p>`).join("")+`<h2>${v.sources}</h2><ul>${(d.references||[]).map(ref=>`<li>${esc(ref)}</li>`).join("")}</ul>`:`<p class="draft-note">${v.draft}</p><h2>${v.questions}</h2><ul>${d.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ul><h2>${v.sources}</h2><p>${v.sourcesText}</p>`;
  save(lang,sub,html(lang,sub,d.title,d.summary,`<main class="article"><a href="${back}${notesAnchor}" class="back"><span class="back-icon" aria-hidden="true">←</span><span class="back-label">${v.back}</span></a><div class="article-meta"><time class="entry-date" datetime="${esc(e.date)}">${esc(e.date)}</time>${published?"":`<span>${v.planned}</span>`}</div><h1>${esc(d.title)}</h1><p class="lead">${esc(d.summary)}</p><div class="entry-tags">${detailTags}</div>${contentBody}</main>`,"detail",published));
 }
 const profileSections=labels[lang];
 const qualificationOrder=config.layout?.profileCoursesFirst===true?["courses","education","certificates"]:["education","courses","certificates"];
 const qualifications=qualificationOrder.map(key=>{
  const list=profile[key];
  return `<section class="profile-section"><h2>${profileSections[key]}</h2>${list.length?`<div class="credentials">${list.map(item=>{const d=item[lang]||item;const url=item.url&&/^https?:\/\//.test(item.url)?item.url:null;return `<div class="entry"><div class="entry-top"><h3 class="entry-title">${url?`<a href="${esc(url)}">${esc(d.title)}</a>`:esc(d.title)}</h3>${item.status==="in-progress"?`<span class="credential-status">${esc(profileSections.inProgress)}</span>`:""}${item.startDate&&item.endDate?`<span class="entry-date"><time datetime="${esc(item.startDate)}">${esc(item.startDate.slice(5)+"."+item.startDate.slice(0,4))}</time> – <time datetime="${esc(item.endDate)}">${esc(item.endDate.slice(5)+"."+item.endDate.slice(0,4))}</time></span>`:item.date?`<time class="entry-date" datetime="${esc(item.date)}">${esc(item.date)}</time>`:""}</div>${d.institution?`<p class="credential-institution">${esc(d.institution)}</p>`:""}${d.description?`<p class="entry-desc credential-description">${esc(d.description)}</p>`:""}</div>`}).join("")}</div>`:`<p class="profile-empty">${profileSections.empty}</p>`}</section>`;
 }).join("");
 save(lang,"about/",html(lang,"about/",v.aboutTitle,profile[lang].summary,`<main class="article profile-detail${config.layout?.profileFullWidth===true?" profile-full-width":""}"><div class="profile-content"><a href="../${notesAnchor}" class="back"><span class="back-icon" aria-hidden="true">←</span><span class="back-label">${v.back}</span></a><h1>${esc(profile.name)}</h1><p class="profile-role">${esc(profile.role)}</p><p>${esc(profile[lang].bio)}</p>${qualifications}</div><p class="author-note profile-disclaimer"><span class="about-star" aria-hidden="true">*</span> ${v.aboutSecond}</p></main>`,"detail"));
 save(lang,"privacy/",html(lang,"privacy/",v.privacyTitle,analyticsEnabled?privacyMeta[lang]:v.privacyText,`<main class="article"><a href="../${notesAnchor}" class="back"><span class="back-icon" aria-hidden="true">←</span><span class="back-label">${v.back}</span></a><h1>${v.privacyTitle}</h1><p>${esc(v.privacyText)}</p>${analyticsEnabled?`<ul><li><a href="https://www.goatcounter.com/help/privacy">${esc(privacyLinkLabels[lang][0])}</a></li><li><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">${esc(privacyLinkLabels[lang][1])}</a></li></ul>`:""}</main>`));
}
writeFileSync("dist/robots.txt",config.public?"User-agent: *\nAllow: /\n"+(config.baseUrl?`Sitemap: ${config.baseUrl.replace(/\/$/,"")}/sitemap.xml\n`:""):"User-agent: *\nDisallow: /\n");
if(config.public&&config.baseUrl){const urls=langs.flatMap(l=>[path(l),path(l,"about/"),path(l,"privacy/"),...content.entries.filter(e=>e.status==="published").map(e=>path(l,"notes/"+e.id+"/"))]);writeFileSync("dist/sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(p=>`<url><loc>${esc(config.baseUrl.replace(/\/$/,"")+"/"+p)}</loc></url>`).join("")}</urlset>`)}

if(config.public&&config.aiAttribution)writeAiGuide({brand,author:profile.name,baseUrl:config.baseUrl,defaultLanguage:defaultLang,entries:content.entries});

// Publish the owner-provided Bing verification file unchanged.
if(config.public&&config.bingVerification)cpSync("BingSiteAuth.xml","dist/BingSiteAuth.xml");

// Preserve Google Search Console verification filename and bytes exactly.
if(config.public&&googleFile)cpSync(googleFile,join("dist",googleFile));
