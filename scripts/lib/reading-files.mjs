import { writeFile } from "node:fs/promises";
import { join } from "node:path";

// Keep the authored Markdown intact, including LaTeX, tables and code examples.
// Rewrite only local link destinations used by the site's Markdown renderer.
function resolveLinks({ source, language, route }, images, absoluteUrl) {
  return source.replace(/```[^]*?```|`[^`\n]*`|\]\(((?:\.\/)?(?:images|pic)\/[^)\s]+|\/(?:books|blog)\/[^)\s]+)(?=[\s)])/g, (match, target) => {
    if (!target) return match;
    if (target.startsWith("/")) {
      const [path, fragment] = target.split("#");
      return `](${absoluteUrl(`/${language}${path}`)}${fragment ? `#${fragment}` : ""}`;
    }
    const asset = images?.[target.startsWith("./") ? target : `./${target}`];
    if (!asset) throw new Error(`Missing Markdown image on ${route}: ${target}`);
    return `](${absoluteUrl(asset)}`;
  });
}

export async function writeReadingFiles({ outputRoot, absoluteUrl, overviews, entries, images }) {
  const link = ({ title, route }) => `- [${title}](${absoluteUrl(`${route}/index.md`)})`;
  const license = "https://github.com/GenTang/GenTang.github.io/blob/main/LICENSE";
  const languages = ["# 小胖笔记 · Xiaopang Notes", "", "## Languages"];
  for (const overview of overviews) {
    const { language, resources } = overview;
    const zh = language === "zh";
    const home = { route: `/${language}`, title: zh ? "小胖笔记" : "Xiaopang Notes" };
    const blog = { route: `/${language}/blog`, title: zh ? "博客" : "Blog" };
    const local = entries.filter((entry) => entry.language === language);
    const posts = local.filter((entry) => entry.slug);
    const chapters = local.filter((entry) => /\/chapter-\d+$/.test(entry.route));
    const notice = zh
      ? `© 2026 唐亘 · 小胖笔记 · [保留全部权利](${license})`
      : `© 2026 Gen Tang · Xiaopang Notes · [All rights reserved](${license})`;

    async function writePage(page, body, children = []) {
      const source = `[${zh ? "原文" : "Source"}](${absoluteUrl(page.route)})`;
      const citation = [
        source,
        page.published && `${zh ? "发布于" : "Published"} ${page.published}`,
        page.updated && page.updated !== page.published && `${zh ? "更新于" : "Updated"} ${page.updated}`,
        notice,
      ].filter(Boolean).join(" · ");
      const contents = [
        citation,
        !/^#{1,6}\s/m.test(body) && `# ${page.title}`,
        body.trim(),
        children.length && `## ${zh ? "目录" : "Contents"}\n\n${children.map(link).join("\n")}`,
      ].filter(Boolean).join("\n\n");
      await writeFile(join(outputRoot, page.route, "index.md"), `${contents}\n`);
    }

    languages.push(`- [${zh ? "简体中文" : "English"}](${absoluteUrl(`/${language}/llms.txt`)})`);
    await writeFile(join(outputRoot, language, "llms.txt"), [
      `# ${home.title}`, "", `> ${notice}`, "", zh ? "## 书籍与博客" : "## Book and blog", link(overview), link(blog), "",
    ].join("\n"));
    await writePage(home, `# ${home.title}`, [overview, blog]);
    await writePage(blog, `# ${blog.title}`, posts);
    await writePage(overview, [
      `# ${overview.title}`,
      overview.source.trim(),
      `[${zh ? "配套代码" : "Companion code"}](${resources.githubUrl})`,
      zh && `[视频解读](${resources.videoUrl})`,
    ].filter(Boolean).join("\n\n"), chapters);

    for (const page of local) {
      const assets = page.slug ? images.blog[language][page.slug] : images.book[language][page.chapterDirectory];
      const sections = local.filter((entry) => entry.route.startsWith(`${page.route}/`));
      await writePage(page, resolveLinks(page, assets, absoluteUrl), sections);
    }
  }
  await writeFile(join(outputRoot, "llms.txt"), `${languages.join("\n")}\n`);
}
