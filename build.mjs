import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import taskLists from 'markdown-it-task-lists';
import katexModule from '@vscode/markdown-it-katex';
import hljs from 'highlight.js';
import DOMPurify from 'isomorphic-dompurify';
import GithubSlugger from 'github-slugger';

import { renderIndex, renderPost } from './src/templates.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'public');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const ATTACHMENTS_DIR = path.join(ROOT, 'content', 'attachments');
const katexPlugin =
  typeof katexModule === 'function' ? katexModule : katexModule.default;

const site = {
  title: 'Ceaser — Personal Archive',
  description: '一个关于技术、创造、探索与生活的个人数字档案。',
  author: 'Ceaser',
  github: 'https://github.com/FPS1024'
};

/* ---------------------------------------------------------------
   Markdown pipeline
   --------------------------------------------------------------- */

const slugger = new GithubSlugger();
let currentToc = [];

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight(code, lang) {
    const language = lang ? lang.trim().split(/\s+/)[0] : '';
    const hasLanguage = language && hljs.getLanguage(language);

    const highlighted = hasLanguage
      ? hljs.highlight(code, { language, ignoreIllegals: true }).value
      : md.utils.escapeHtml(code);

    const label = hasLanguage
      ? ` data-lang="${md.utils.escapeHtml(language)}"`
      : '';

    return `<pre class="hljs"${label}><code>${highlighted}</code></pre>`;
  }
});

md.use(anchor, {
  slugify: text => slugger.slug(text),
  callback(token, info) {
    if (token.tag === 'h2' || token.tag === 'h3') {
      currentToc.push({
        level: Number(token.tag.slice(1)),
        title: info.title,
        slug: info.slug
      });
    }
  }
});

md.use(taskLists);

if (katexPlugin) {
  md.use(katexPlugin);
}

const defaultImage = md.renderer.rules.image;

md.renderer.rules.image = function (tokens, idx, options, env, self) {
  tokens[idx].attrSet('loading', 'lazy');
  tokens[idx].attrSet('decoding', 'async');

  return defaultImage(tokens, idx, options, env, self);
};

const defaultLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, idx, options, env, self) =>
    self.renderToken(tokens, idx, options));

md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
  const href = tokens[idx].attrGet('href') || '';

  if (/^https?:\/\//i.test(href) && !tokens[idx].attrGet('target')) {
    tokens[idx].attrSet('target', '_blank');
    tokens[idx].attrSet('rel', 'noopener noreferrer');
  }

  return defaultLinkOpen(tokens, idx, options, env, self);
};

md.renderer.rules.table_open = () => '<div class="table-wrap">\n<table>\n';
md.renderer.rules.table_close = () => '</table>\n</div>\n';

/* ---------------------------------------------------------------
   Helpers
   --------------------------------------------------------------- */

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

function renderMarkdown(source) {
  slugger.reset();
  currentToc = [];

  const rendered = md.render(source);
  const html = DOMPurify.sanitize(rendered, { ADD_ATTR: ['target'] });

  return { html, toc: currentToc.slice() };
}

function buildToc(items) {
  if (!items.length) return '';

  const tree = [];
  const stack = [{ level: 1, children: tree }];

  for (const item of items) {
    while (
      stack.length > 1 &&
      item.level <= stack[stack.length - 1].level
    ) {
      stack.pop();
    }

    const node = { ...item, children: [] };

    stack[stack.length - 1].children.push(node);
    stack.push(node);
  }

  const renderNodes = nodes =>
    `<ul class="toc-list">\n${nodes
      .map(node => {
        const child = node.children.length
          ? `\n${renderNodes(node.children)}\n`
          : '';

        return `  <li><a class="toc-link" href="#${encodeURI(
          node.slug
        )}" data-level="${node.level}">${escapeHtml(
          node.title
        )}</a>${child}</li>`;
      })
      .join('\n')}\n</ul>`;

  return renderNodes(tree);
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}.${month}.${day}`;
}

function plainText(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeDescription(html) {
  const text = plainText(html);

  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
}

function readingTime(html) {
  const text = plainText(html);
  const cjk = (text.match(/[㐀-鿿豈-﫿]/g) || []).length;
  const words = (
    text
      .replace(/[㐀-鿿豈-﫿]/g, ' ')
      .match(/[A-Za-z0-9]+/g) || []
  ).length;

  return Math.max(1, Math.round(cjk / 300 + words / 200));
}

function normalizeDate(value, fallback) {
  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? fallback : date;
}

async function loadPosts() {
  const files = (await fsp.readdir(POSTS_DIR))
    .filter(file => file.endsWith('.md'))
    .sort();

  const posts = [];

  for (const file of files) {
    const raw = await fsp.readFile(path.join(POSTS_DIR, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = path.basename(file, '.md');
    const stat = await fsp.stat(path.join(POSTS_DIR, file));

    const { html, toc } = renderMarkdown(content);
    const date = normalizeDate(data.date, stat.mtime);
    const category = String(data.category || 'uncategorized')
      .trim()
      .toLowerCase();

    posts.push({
      slug,
      title: data.title || slug,
      date,
      listDate: formatDate(date),
      category,
      categoryLabel: category.toUpperCase(),
      tags: Array.isArray(data.tags) ? data.tags : [],
      description:
        data.description || makeDescription(html),
      html,
      tocHtml: buildToc(toc),
      readingTime: readingTime(html)
    });
  }

  return posts.sort((a, b) => b.date - a.date);
}

/* ---------------------------------------------------------------
   Build
   --------------------------------------------------------------- */

async function copyAsset(from, to) {
  await fsp.mkdir(path.dirname(to), { recursive: true });
  await fsp.copyFile(from, to);
}

async function copyAssets() {
  await copyAsset(
    path.join(ROOT, 'src/styles/main.css'),
    path.join(OUT, 'assets/main.css')
  );
  await copyAsset(
    path.join(ROOT, 'src/scripts/main.js'),
    path.join(OUT, 'assets/main.js')
  );
  await copyAsset(
    path.join(ROOT, 'src/static/favicon.svg'),
    path.join(OUT, 'assets/favicon.svg')
  );
  await copyAsset(
    path.join(ROOT, 'node_modules/medium-zoom/dist/medium-zoom.min.js'),
    path.join(OUT, 'assets/vendor/medium-zoom.min.js')
  );
  await copyAsset(
    path.join(ROOT, 'node_modules/katex/dist/katex.min.css'),
    path.join(OUT, 'assets/vendor/katex/katex.min.css')
  );

  await fsp.cp(
    path.join(ROOT, 'node_modules/katex/dist/fonts'),
    path.join(OUT, 'assets/vendor/katex/fonts'),
    { recursive: true }
  );

  if (fs.existsSync(ATTACHMENTS_DIR)) {
    await fsp.cp(
      ATTACHMENTS_DIR,
      path.join(OUT, 'attachments'),
      { recursive: true }
    );
  }

  await fsp.writeFile(path.join(OUT, '.nojekyll'), '');
}

async function build() {
  const started = Date.now();

  await fsp.rm(OUT, { recursive: true, force: true });
  await fsp.mkdir(OUT, { recursive: true });

  const posts = await loadPosts();

  const categories = [];

  posts.forEach(post => {
    if (!categories.includes(post.category)) {
      categories.push(post.category);
    }
  });

  await fsp.writeFile(
    path.join(OUT, 'index.html'),
    renderIndex({ posts, categories, site })
  );

  const postsOut = path.join(OUT, 'posts');

  await fsp.mkdir(postsOut, { recursive: true });

  for (const post of posts) {
    await fsp.writeFile(
      path.join(postsOut, `${post.slug}.html`),
      renderPost({ post, site, tocHtml: post.tocHtml })
    );
  }

  await copyAssets();

  console.log(
    `✓ 构建完成：${posts.length} 篇文章，${categories.length} 个分类，${Date.now() - started}ms`
  );
}

/* ---------------------------------------------------------------
   Dev server
   --------------------------------------------------------------- */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.conf': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.wasm': 'application/wasm'
};

function serve() {
  const port = Number(process.env.PORT || 4321);

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://localhost:${port}`);
      let pathname = decodeURIComponent(url.pathname);

      if (pathname.endsWith('/')) pathname += 'index.html';

      const filePath = path.join(OUT, pathname.replace(/^\/+/, ''));

      if (!filePath.startsWith(OUT)) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }

      const stat = await fsp.stat(filePath).catch(() => null);

      if (!stat || !stat.isFile()) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('404 — Not Found');
        return;
      }

      const type = MIME[path.extname(filePath).toLowerCase()]
        || 'application/octet-stream';

      response.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': 'no-cache'
      });

      fs.createReadStream(filePath).pipe(response);
    } catch (error) {
      response.writeHead(500);
      response.end('500 — Internal Server Error');
    }
  });

  server.listen(port, () => {
    console.log(`\n  本地预览 → http://localhost:${port}\n`);
    console.log('  监听 content/ 与 src/，修改后自动重新构建。\n');
  });

  let timer;

  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        await build();
      } catch (error) {
        console.error('构建失败：', error);
      }
    }, 150);
  };

  fs.watch(path.join(ROOT, 'content'), { recursive: true }, rebuild);
  fs.watch(path.join(ROOT, 'src'), { recursive: true }, rebuild);
}

const wantsServe = process.argv.includes('--serve');

build()
  .then(() => {
    if (wantsServe) serve();
  })
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
