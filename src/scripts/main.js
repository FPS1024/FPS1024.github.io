(function () {
  'use strict';

  /* ------------------------------------------------------------
     Theme
     ------------------------------------------------------------ */

  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function readTheme() {
    try {
      return localStorage.getItem('ceaser-theme');
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem('ceaser-theme', theme);
    } catch (error) {
      /* storage unavailable — ignore */
    }
  }

  function syncTheme() {
    const isLight = root.getAttribute('data-theme') === 'light';

    if (themeToggle) {
      themeToggle.textContent = isLight ? '☾' : '☼';
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#f5f5f3' : '#0a0a0b');
    }
  }

  const savedTheme = readTheme();

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  syncTheme();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const next =
        root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

      root.setAttribute('data-theme', next);
      saveTheme(next);
      syncTheme();
    });
  }

  /* ------------------------------------------------------------
     Footer year
     ------------------------------------------------------------ */

  document.querySelectorAll('[data-year]').forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* ------------------------------------------------------------
     Article filter + search (index page)
     ------------------------------------------------------------ */

  const filters = document.querySelectorAll('.filter');
  const articles = document.querySelectorAll('.article');
  const searchInput = document.getElementById('searchInput');
  const emptyMessage = document.getElementById('emptyMessage');

  if (filters.length && searchInput) {
    let currentCategory = 'all';

    function filterArticles() {
      const keyword = searchInput.value.toLowerCase().trim();
      let visibleCount = 0;

      articles.forEach(function (article) {
        const category = article.dataset.category;
        const content = article.textContent.toLowerCase();

        const categoryMatch =
          currentCategory === 'all' || category === currentCategory;
        const searchMatch = content.includes(keyword);
        const visible = categoryMatch && searchMatch;

        article.style.display = visible ? 'grid' : 'none';

        if (visible) visibleCount++;
      });

      if (emptyMessage) {
        emptyMessage.style.display =
          visibleCount === 0 ? 'block' : 'none';
      }
    }

    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        filters.forEach(function (item) {
          item.classList.remove('active');
        });

        button.classList.add('active');
        currentCategory = button.dataset.category;
        filterArticles();
      });
    });

    searchInput.addEventListener('input', filterArticles);
  }

  /* ------------------------------------------------------------
     Code copy buttons (article pages)
     ------------------------------------------------------------ */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      const textarea = document.createElement('textarea');

      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();

      try {
        document.execCommand('copy');
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(textarea);
      }
    });
  }

  document.querySelectorAll('.post-content pre').forEach(function (pre) {
    const code = pre.querySelector('code');

    if (!code) return;

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = 'COPY';
    button.setAttribute('aria-label', '复制代码');

    button.addEventListener('click', function () {
      copyText(code.innerText).then(function () {
        button.textContent = 'COPIED';
        button.classList.add('copied');

        setTimeout(function () {
          button.textContent = 'COPY';
          button.classList.remove('copied');
        }, 1600);
      }).catch(function () {
        button.textContent = 'FAILED';

        setTimeout(function () {
          button.textContent = 'COPY';
        }, 1600);
      });
    });

    pre.appendChild(button);
  });

  /* ------------------------------------------------------------
     Image zoom (article pages)
     ------------------------------------------------------------ */

  if (window.mediumZoom) {
    window.mediumZoom('.post-content img', {
      margin: 32,
      background: 'rgba(10, 10, 11, 0.92)'
    });
  }

  /* ------------------------------------------------------------
     Table of contents scroll spy
     ------------------------------------------------------------ */

  const tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc-link')
  );

  if (tocLinks.length) {
    const entries = [];

    tocLinks.forEach(function (link) {
      const href = link.getAttribute('href') || '';
      let id = href.slice(1);

      try {
        id = decodeURIComponent(id);
      } catch (error) {
        /* keep the raw id */
      }

      const heading = document.getElementById(id);

      if (heading) {
        entries.push({ heading: heading, link: link });
      }
    });

    function updateActiveToc() {
      const marker = window.scrollY + 140;
      let current = null;

      entries.forEach(function (entry) {
        const top = entry.heading.getBoundingClientRect().top + window.scrollY;

        if (top <= marker) current = entry.link;
      });

      tocLinks.forEach(function (link) {
        link.classList.toggle('active', link === current);
      });
    }

    let ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(function () {
        updateActiveToc();
        ticking = false;
      });
    }, { passive: true });

    updateActiveToc();
  }
})();
