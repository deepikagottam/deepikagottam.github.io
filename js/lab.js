// Engineering Lab: public repositories and language distribution from the GitHub API.
// Falls back to a dated snapshot (taken from the GitHub API on 11 Dec 2026) if the API
// is unreachable or rate-limited. Nothing here is estimated or invented.

const USER = 'deepikagottam';
const CACHE_KEY = 'dg-lab-v2';
const CACHE_MS = 60 * 60 * 1000;
// Excluded: forks, and a repository that holds another team's coursework.
const HIDE = new Set(['lunar-landing']);
// Local descriptions for repos that have none on GitHub.
const DESCRIBE = {
  'Side-Channel-Cryptanalysis': 'Educational side-channel attack demos: DPA on AES, SPA on ECC, kleptographic RSA.',
  'dp-portfolio-test': 'This portfolio: hand-built HTML, CSS and vanilla JavaScript on GitHub Pages.',
};
// Color follows the language (fixed slots from a CVD-validated palette), never its rank.
const LANG_COLORS = {
  Python: '#338ced',
  'Jupyter Notebook': '#e76624',
  HTML: '#00a888',
  CSS: '#d28e05',
  JavaScript: '#e24d8b',
  Shell: '#9887ef',
};
const OTHER = '#5d667c';

const SNAPSHOT = {
  date: '11 Dec 2026',
  repos: [
    { name: 'safewalk-manhattan', description: 'Time-aware safe walking route planner for Manhattan using NYC open data, OSMnx and LightGBM', language: 'Jupyter Notebook', pushed_at: '2026-12-11T22:05:06Z', stargazers_count: 0 },
    { name: 'dp-portfolio-test', description: null, language: 'HTML', pushed_at: '2026-12-11T23:20:43Z', stargazers_count: 0 },
    { name: 'cost-aware-llm-router', description: 'Routes each LLM query to a cheap or expensive model by predicted quality-loss-per-dollar. Cuts a $393K/yr GPT-4 bill to $182K at 95% quality retention.', language: 'Python', pushed_at: '2026-09-23T23:04:05Z', stargazers_count: 0 },
    { name: 'Side-Channel-Cryptanalysis', description: null, language: 'Python', pushed_at: '2025-11-13T21:53:24Z', stargazers_count: 0 },
    { name: 'Real-Time-Anomaly-Detection', description: 'Real-time network anomaly detection integrating Snort with unsupervised machine learning methods.', language: 'Python', pushed_at: '2025-11-11T03:38:23Z', stargazers_count: 0 },
  ],
};

export async function initLab(root) {
  if (!root) return;
  const status = document.querySelector('[data-lab-status]');
  const list = root.querySelector('[data-repos]');
  const bar = root.querySelector('[data-langbar]');
  const legend = root.querySelector('[data-langlegend]');
  const basis = root.querySelector('[data-lang-basis]');
  const contrib = root.querySelector('[data-contrib]');

  list.innerHTML = '<li><div class="skeleton"></div></li><li><div class="skeleton"></div></li><li><div class="skeleton"></div></li>';

  // Contribution chart image: hide gracefully if the renderer is unavailable.
  const img = contrib?.querySelector('img');
  if (img) {
    const fail = () => {
      contrib.textContent = '';
      const p = document.createElement('p');
      p.className = 'contrib-fallback';
      p.textContent = 'The contribution chart could not be loaded right now. Activity is always visible on the GitHub profile.';
      contrib.append(p);
    };
    img.addEventListener('error', fail, { once: true });
    if (img.complete && img.naturalWidth === 0 && img.src) fail();
  }

  let data;
  try {
    data = await loadLive();
    status.textContent = `Live from the GitHub API · ${data.repos.length} public repositories`;
  } catch {
    data = { repos: filter(SNAPSHOT.repos) };
    status.textContent = `The GitHub API is unavailable right now, so this is a snapshot from ${SNAPSHOT.date}.`;
  }

  renderRepos(list, data.repos);
  renderLanguages(bar, legend, basis, data);
}

function filter(repos) {
  return repos.filter((r) => !r.fork && !HIDE.has(r.name));
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

async function loadLive() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.t < CACHE_MS) return cached.data;
  } catch { /* storage unavailable */ }

  const all = await getJSON(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`);
  const repos = filter(all).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
  const data = {
    repos: repos.map(({ name, description, language, pushed_at, stargazers_count, html_url }) => ({ name, description, language, pushed_at, stargazers_count, html_url })),
  };
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch { /* ignore */ }
  return data;
}

function rel(iso) {
  const days = Math.round((Date.now() - new Date(iso)) / 86400000);
  if (days < 1) return 'today';
  if (days < 30) return `${days}d ago`;
  const months = Math.round(days / 30.4);
  if (months < 12) return `${months}mo ago`;
  return `${Math.round(months / 12)}y ago`;
}

function renderRepos(list, repos) {
  list.textContent = '';
  for (const r of repos.slice(0, 6)) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = r.html_url || `https://github.com/${USER}/${r.name}`;
    a.target = '_blank';
    a.rel = 'noopener';
    const name = span('repo-name', r.name);
    const meta = span('repo-meta', '');
    if (r.language) {
      const dot = document.createElement('i');
      dot.style.background = LANG_COLORS[r.language] || OTHER;
      meta.append(dot, `${r.language} · `);
    }
    meta.append(`updated ${rel(r.pushed_at)}`);
    if (r.stargazers_count > 0) meta.append(` · ★ ${r.stargazers_count}`);
    const desc = span('repo-desc', r.description || DESCRIBE[r.name] || '');
    a.append(name, meta);
    if (desc.textContent) a.append(desc);
    li.append(a);
    list.append(li);
  }
}

function renderLanguages(bar, legend, basis, data) {
  // Counted by each repository's primary language (as GitHub labels it). Byte counts are
  // not used: notebook outputs inflate them and would misrepresent what I write.
  const counts = {};
  for (const r of data.repos) if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  const entries = Object.entries(counts);
  basis.textContent = `Primary language of each public repository (${data.repos.length} repos)`;
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (!total) { basis.textContent = 'No language data available.'; return; }
  entries.sort((a, b) => b[1] - a[1]);

  // Up to six named languages; the rest fold into "Other".
  const named = entries.filter(([k]) => LANG_COLORS[k]).slice(0, 6);
  const rest = entries.filter((e) => !named.includes(e)).reduce((s, [, v]) => s + v, 0);
  const rows = named.map(([k, v]) => ({ k, v, c: LANG_COLORS[k] }));
  if (rest) rows.push({ k: 'Other', v: rest, c: OTHER });

  bar.textContent = '';
  legend.textContent = '';
  const summary = [];
  for (const row of rows) {
    const pct = (row.v / total) * 100;
    const label = `${row.v} ${row.v === 1 ? 'repo' : 'repos'} · ${Math.round(pct)}%`;
    const seg = document.createElement('span');
    seg.style.width = `${pct}%`;
    seg.style.background = row.c;
    seg.dataset.tip = `${row.k}: ${label}`;
    bar.append(seg);
    const li = document.createElement('li');
    const sw = document.createElement('i');
    sw.style.background = row.c;
    const b = document.createElement('b');
    b.textContent = label;
    li.append(sw, row.k, b);
    legend.append(li);
    summary.push(`${row.k} ${label}`);
  }
  bar.setAttribute('aria-label', `Language distribution: ${summary.join(', ')}`);
}

function span(cls, text) {
  const s = document.createElement('span');
  if (cls) s.className = cls;
  s.textContent = text;
  return s;
}
