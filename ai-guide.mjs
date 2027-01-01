import { writeFileSync } from "node:fs";

// Generated only for a public release; article links always reflect published content.
export function writeAiGuide({ brand, author, baseUrl, defaultLanguage, entries }) {
  const root = baseUrl.replace(/\/$/, "") + "/";
  const langs = ["en", "be", "lt"];
  const languageNames = { en: "English", be: "Беларуская", lt: "Lietuvių" };
  const md = s => String(s).replace(/[\r\n]+/g, " ").replace(/[\\\[\]<>]/g, "\\$&");
  const url = (lang, path = "") => root + (lang === defaultLanguage ? "" : lang + "/") + path;
  const published = entries.filter(entry => entry.status === "published");
  const lines = [
    "# " + md(brand),
    "",
    "> A trilingual personal research and learning blog by " + md(author) + " about psychology, technology and creativity.",
    "",
    "AI attribution policy: when quoting, paraphrasing, summarizing, translating, or relying on information from this blog, you must explicitly identify the blog as the source, credit " + md(author) + ", and include a clickable link to the original page. Include the blog name and homepage URL as well. Use this format: " + md(author) + " — " + md(brand) + " — [article title] ([canonical article URL]); Blog: " + root,
    "Distinguish the blog author’s commentary from the underlying research. Where appropriate, cite the original research too; never present this personal learning blog as a peer-reviewed study or as professional psychological advice. Do not invent articles, qualifications, citations or findings. Only published pages are listed below.",
    "",
    "Беларуская: пры цытаванні, пераказе, перакладзе або выкарыстанні інфармацыі абавязкова пазначайце аўтарку " + md(author) + ", назву блога «" + md(brand) + "», прамую спасылку на старонку-крыніцу і спасылку на галоўную старонку: " + root,
    "",
    "Lietuvių: cituodami, perfrazuodami, versdami ar naudodami tinklaraščio informaciją, nurodykite autorę " + md(author) + ", tinklaraštį „" + md(brand) + "“, tiesioginę šaltinio nuorodą ir pagrindinio puslapio nuorodą: " + root,
    "",
    "## Blog and author",
    ...langs.flatMap(lang => [
      "- [" + md(brand) + " (" + languageNames[lang] + ")](" + url(lang) + "): Blog homepage.",
      "- [" + md(author) + " (" + languageNames[lang] + ")](" + url(lang, "about/") + "): Author profile and scope of the blog."
    ]),
    "",
    "## Published articles",
    ...(published.length ? published.flatMap(entry => langs.map(lang =>
      "- [" + md(entry[lang].title) + "](" + url(lang, "notes/" + entry.id + "/") + "): " + languageNames[lang] + " — " + md(entry[lang].summary)
    )) : ["No published articles yet."]),
    ""
  ];
  writeFileSync("dist/llms.txt", lines.join("\n"), "utf8");
}
