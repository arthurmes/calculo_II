(() => {
  const current = document.documentElement.lang === 'en' ? 'en' : 'pt';
  const here = new URL(location.href);
  const targets = {pt: document.documentElement.dataset.pt, en: document.documentElement.dataset.en};
  const requested = here.searchParams.get('lang');
  const valid = value => value === 'pt' || value === 'en';
  const key = 'arthurmes.calculo_II.language';
  function destination(lang) {
    const url = new URL(targets[lang], location.href);
    url.hash = location.hash;
    url.search = location.search;
    url.searchParams.delete('lang');
    return url;
  }
  let chosen = false;
  function apply(lang) {
    if (chosen) return;
    if (lang !== current) location.replace(destination(lang));
    else document.documentElement.classList.remove('locating');
  }
  function updateLinks() {
    document.querySelectorAll('[data-language]').forEach(a => {
      const lang = a.dataset.language;
      const url = destination(lang);
      url.searchParams.set('lang', lang);
      a.href = url.href;
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    updateLinks();
    window.addEventListener('hashchange', updateLinks);
    document.querySelectorAll('[data-language]').forEach(a => {
      a.addEventListener('click', () => {
        chosen = true;
        try { localStorage.setItem(key, a.dataset.language); } catch {}
      });
    });
  });
  if (valid(requested)) {
    if (requested !== current) {
      const url = destination(requested);
      url.searchParams.set('lang', requested);
      location.replace(url);
    }
    return;
  }
  // An explicit English URL always opens in English.
  if (current === 'en') return;
  try {
    const preference = localStorage.getItem(key);
    if (valid(preference)) return apply(preference);
  } catch {}
  try {
    const session = sessionStorage.getItem(key);
    if (valid(session)) return apply(session);
  } catch {}
  const fallback = () => /^pt-BR(?:-|$)/i.test(navigator.language) ? 'pt' : 'en';
  document.documentElement.classList.add('locating');
  let finished = false;
  function finish(lang, cache) {
    if (finished || chosen) return;
    finished = true;
    clearTimeout(timer);
    if (cache) {
      try { sessionStorage.setItem(key, lang); } catch {}
    }
    apply(lang);
  }
  const timer = setTimeout(() => finish(fallback(), false), 1800);
  if (!window.fetch) return finish(fallback(), false);
  fetch('https://api.country.is/', {credentials:'omit', referrerPolicy:'no-referrer'})
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      const code = data?.country;
      if (!/^[A-Z]{2}$/.test(code || '') || code === 'XX') return finish(fallback(), false);
      finish(code === 'BR' ? 'pt' : 'en', true);
    }).catch(() => finish(fallback(), false));
})();
