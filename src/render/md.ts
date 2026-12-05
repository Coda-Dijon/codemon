import hljs from 'highlight.js/lib/common';
import { Marked } from 'marked';

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const marked = new Marked({
  renderer: {
    // Coloration au build, comme sur codadvent.fr : aucun JS côté client.
    code({ text, lang }) {
      const language = lang && hljs.getLanguage(lang) ? lang : undefined;
      const html = language ? hljs.highlight(text, { language }).value : esc(text);
      return `<pre><code class="hljs${language ? ` language-${language}` : ''}">${html}</code></pre>\n`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:/.test(href);
      return `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
    },
  },
});

export const md = (s: string) => marked.parse(s, { async: false });
export const mdInline = (s: string) => marked.parseInline(s, { async: false });

export interface TocEntry {
  level: 2 | 3;
  id: string;
  text: string;
}

/** Ancre façon GitHub (« Ta fiche de préparation » → « ta-fiche-de-préparation ») : les liens internes marchent sur GitHub et sur le site. */
export const slug = (text: string) =>
  text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Markdown → HTML avec une ancre sur chaque titre H2/H3, et le sommaire correspondant. */
export function mdWithToc(s: string): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const html = md(s).replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level: string, inner: string) => {
    const text = decode(inner);
    const id = slug(text);
    toc.push({ level: Number(level) as 2 | 3, id, text });
    return `<h${level} id="${esc(id)}">${inner} <a class="anchor" href="#${esc(id)}" aria-label="Lien vers cette section">#</a></h${level}>`;
  });
  return { html, toc };
}
