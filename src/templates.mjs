const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

function head({ title, description, base = '', katex = false }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#0a0a0b">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${base}assets/main.css">
${katex ? `  <link rel="stylesheet" href="${base}assets/vendor/katex/katex.min.css">\n` : ''}</head>`;
}

function header(base = '') {
  const anchor = base ? `${base}index.html` : '';
  return `  <header>
    <div class="container nav">
      <a class="logo" href="${base}index.html">C<span>.</span> / ARCHIVE</a>

      <div class="nav-right">
        <ul class="nav-links">
          <li><a href="${anchor}#about">ABOUT</a></li>
          <li><a href="${anchor}#projects">WORK</a></li>
          <li><a href="${anchor}#articles">WRITING</a></li>
          <li><a href="${anchor}#contact">CONTACT</a></li>
        </ul>

        <button class="theme-btn" id="themeToggle" aria-label="切换主题" title="切换主题">☼</button>
      </div>
    </div>
  </header>`;
}

function footer() {
  return `  <footer>
    <div class="container footer-content">
      <div>© <span data-year></span> CEASER. ALL RIGHTS RESERVED.</div>
      <div class="footer-right">DESIGNED WITH CURIOSITY.</div>
    </div>
  </footer>`;
}

function articleItem(post) {
  return `          <a class="article" href="posts/${esc(post.slug)}.html" data-category="${esc(post.category)}">
            <div class="article-date">${esc(post.listDate)}</div>
            <div>
              <div class="article-title">${esc(post.title)}</div>
              <div class="article-description">${esc(post.description)}</div>
            </div>
            <div class="article-category">${esc(post.categoryLabel)}</div>
            <div class="article-arrow">↗</div>
          </a>`;
}

export function renderIndex({ posts, categories, site }) {
  const articleList = posts.length
    ? posts.map(articleItem).join('\n')
    : '';

  const filters = ['all', ...categories]
    .map(category => {
      const active = category === 'all' ? ' active' : '';
      const label = category === 'all' ? 'ALL' : category.toUpperCase();
      return `            <button class="filter${active}" data-category="${esc(category)}">${esc(label)}</button>`;
    })
    .join('\n');

  return `${head({
    title: site.title,
    description: site.description
  })}
<body>

${header()}

  <main>

    <!-- Hero -->
    <div class="container">
      <section class="hero" id="home" style="border:0">
        <div class="eyebrow">INDEPENDENT DIGITAL SPACE</div>

        <h1>
          Think.<br>
          Build.<br>
          <span>Explore.</span>
        </h1>

        <p class="hero-description">
          一个独立的数字空间。<br>
          记录技术、想法、实验与生活。<br>
          保持好奇，持续创造，探索未知的可能性。
        </p>

        <div class="hero-bottom">
          <div class="hero-location">
            PERSONAL ARCHIVE / EST. 2026
          </div>
          <a class="scroll-indicator" href="#about">
            SCROLL TO EXPLORE ↓
          </a>
        </div>
      </section>
    </div>

    <!-- About -->
    <section id="about">
      <div class="container">
        <div class="section-heading">
          <div>
            <div class="section-number">01 / INTRODUCTION</div>
            <h2 class="section-title">About Me.</h2>
          </div>
          <div class="section-note">A little about myself.</div>
        </div>

        <div class="about-grid">
          <div class="about-text">
            你好，我是 <strong>Ceaser</strong>。<br><br>

            一个对技术、硬件和创造充满兴趣的人。
            喜欢研究 Linux、嵌入式系统、网络设备，
            也喜欢把脑海中的想法变成真实的项目。<br><br>

            我相信技术不仅仅是工具，
            更是一种理解世界、探索边界的方式。<br><br>

            这里没有固定的主题，
            只是一个记录自己思考与成长的地方。
          </div>

          <div class="about-details">
            <div class="detail-item">
              <div class="detail-label">IDENTITY</div>
              <div class="detail-value">Independent Creator</div>
            </div>

            <div class="detail-item">
              <div class="detail-label">INTEREST</div>
              <div class="detail-value">Technology &amp; DIY</div>
            </div>

            <div class="detail-item">
              <div class="detail-label">ENVIRONMENT</div>
              <div class="detail-value">Linux / Open Source</div>
            </div>

            <div class="detail-item">
              <div class="detail-label">PHILOSOPHY</div>
              <div class="detail-value">Stay Curious.</div>
            </div>

            <div class="detail-item">
              <div class="detail-label">LOCATION</div>
              <div class="detail-value">Earth</div>
            </div>

            <div class="detail-item">
              <div class="detail-label">STATUS</div>
              <div class="detail-value">Always Exploring</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Projects -->
    <section id="projects">
      <div class="container">
        <div class="section-heading">
          <div>
            <div class="section-number">02 / SELECTED WORK</div>
            <h2 class="section-title">Projects.</h2>
          </div>
          <div class="section-note">Things I build and explore.</div>
        </div>

        <div class="project-grid">

          <a class="project" href="${esc(site.github)}">
            <div class="project-top">
              <span>01 / NETWORK</span>
              <span class="project-arrow">↗</span>
            </div>
            <h3>OpenWrt Lab</h3>
            <p>网络设备、路由系统、Docker 服务与家庭网络实验。</p>
          </a>

          <a class="project" href="${esc(site.github)}">
            <div class="project-top">
              <span>02 / EMBEDDED</span>
              <span class="project-arrow">↗</span>
            </div>
            <h3>HackerLink</h3>
            <p>基于 ESP32 的硬件实验平台，探索无线通信与电子技术。</p>
          </a>

          <a class="project" href="${esc(site.github)}">
            <div class="project-top">
              <span>03 / AUTOMOTIVE</span>
              <span class="project-arrow">↗</span>
            </div>
            <h3>Automotive DIY</h3>
            <p>汽车电子、辅助驾驶、摄像头系统与车载设备研究。</p>
          </a>

          <a class="project" href="${esc(site.github)}">
            <div class="project-top">
              <span>04 / SOFTWARE</span>
              <span class="project-arrow">↗</span>
            </div>
            <h3>UMC Community</h3>
            <p>一个关于社区、协作与互联网技术的独立项目。</p>
          </a>

        </div>
      </div>
    </section>

    <!-- Writing -->
    <section id="articles">
      <div class="container">
        <div class="section-heading">
          <div>
            <div class="section-number">03 / JOURNAL</div>
            <h2 class="section-title">Writing.</h2>
          </div>
          <div class="section-note">Thoughts, notes &amp; experiments.</div>
        </div>

        <div class="article-tools">
          <div class="filters">
${filters}
          </div>

          <input
            class="search"
            id="searchInput"
            type="search"
            placeholder="Search articles..."
            aria-label="搜索文章"
          >
        </div>

        <div class="article-list" id="articleList">

${articleList}

        </div>

        <div class="empty" id="emptyMessage">
          No articles found.
        </div>
      </div>
    </section>

    <!-- Interests -->
    <section id="interests">
      <div class="container">
        <div class="section-heading">
          <div>
            <div class="section-number">04 / INTERESTS</div>
            <h2 class="section-title">Exploring.</h2>
          </div>
          <div class="section-note">Things that keep me curious.</div>
        </div>

        <div class="interest-list">
          <span class="interest">Linux</span>
          <span class="interest">Open Source</span>
          <span class="interest">ESP32</span>
          <span class="interest">Embedded Systems</span>
          <span class="interest">PCB Design</span>
          <span class="interest">Networking</span>
          <span class="interest">Artificial Intelligence</span>
          <span class="interest">Automotive</span>
          <span class="interest">Electronics</span>
          <span class="interest">Web Development</span>
          <span class="interest">DIY</span>
        </div>
      </div>
    </section>

    <!-- Contact -->
    <section id="contact">
      <div class="container">
        <div class="section-number">05 / GET IN TOUCH</div>

        <div class="contact-content">
          <div>
            <h2 class="contact-title">
              Let's build<br>
              something.
            </h2>
            <p class="contact-description">
              Ideas, technology, collaboration or just a conversation.
            </p>
          </div>

          <a class="contact-link"
             href="${esc(site.github)}"
             target="_blank"
             rel="noopener noreferrer">
            FIND ME ON GITHUB ↗
          </a>
        </div>
      </div>
    </section>

  </main>

${footer()}

  <script src="assets/main.js"></script>
</body>
</html>
`;
}

export function renderPost({ post, site, tocHtml }) {
  const katex = post.html.includes('class="katex');

  return `${head({
    title: `${post.title} — ${site.author}`,
    description: post.description,
    base: '../',
    katex
  })}
<body class="post-page">

${header('../')}

  <main>
    <article>
      <div class="container">
        <header class="post-hero">
          <div class="post-meta">
            <span>${esc(post.listDate)}</span>
            <span>${esc(post.categoryLabel)}</span>
            <span>${post.readingTime} MIN READ</span>
          </div>

          <h1>${esc(post.title)}</h1>

          ${post.description ? `<p class="post-description">${esc(post.description)}</p>` : ''}
        </header>

        <div class="post-layout">
          <div class="post-content">
${post.html}
          </div>

${tocHtml ? `          <aside class="post-toc" aria-label="文章目录">
            <div class="toc-label">ON THIS PAGE</div>
            <nav>
${tocHtml}
            </nav>
          </aside>
` : ''}        </div>

        <div class="post-end">
          <a class="back-link" href="../index.html#articles">← BACK TO WRITING</a>
        </div>
      </div>
    </article>
  </main>

${footer()}

  <script src="../assets/vendor/medium-zoom.min.js"></script>
  <script src="../assets/main.js"></script>
</body>
</html>
`;
}
