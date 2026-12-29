const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

function activeTheme() {
  if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function renderThemeIcon() {
  if (!themeBtn) return;
  const dark = activeTheme() === 'dark';
  themeBtn.innerHTML = dark ? SUN : MOON;
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

const savedTheme = localStorage.getItem('sysande-theme');
if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;
renderThemeIcon();

themeBtn?.addEventListener('click', () => {
  const next = activeTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('sysande-theme', next);
  renderThemeIcon();
});

/* ── Copy Prompt Helpers ────────────────────────────────────────────────── */

const BASE_PROMPT = `Use sysande to help me design this system.
Read https://gokerdev.github.io/sysande/llms.txt
Start with the init questions.
Do not generate diagrams before the initial coverage plan is reviewed.
Do not generate implementation source code, package manifests, build config, or framework scaffolds.`;

const promptSource = document.getElementById('prompt-source');
const copyStatus = document.querySelector('.copy-status');
const chatgptLink = document.getElementById('chatgpt-launch');
const selectedViews = new Set(['Context / C4 Context', 'Container / C4 Container', 'Container / Data Flow']);

function buildPrompt() {
  if (selectedViews.size === 0) return BASE_PROMPT;
  const list = [...selectedViews].map((v) => `- ${v}`).join('\n');
  return `${BASE_PROMPT}\n\nInitial candidate coverage views to discuss after discovery:\n${list}`;
}

function syncPrompt() {
  const prompt = buildPrompt();
  if (promptSource) promptSource.textContent = prompt;
  if (chatgptLink) {
    chatgptLink.href = `https://chatgpt.com/?prompt=${encodeURIComponent(prompt)}`;
  }
}

async function copyText(text, targetEl) {
  try {
    await navigator.clipboard.writeText(text);
    if (targetEl) {
      const prev = targetEl.textContent;
      targetEl.textContent = 'Copied';
      setTimeout(() => { targetEl.textContent = prev; }, 1600);
    } else if (copyStatus) {
      copyStatus.textContent = 'Copied';
      setTimeout(() => { copyStatus.textContent = ''; }, 1600);
    }
  } catch {
    if (copyStatus) copyStatus.textContent = 'Copy failed';
  }
}

document.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
  btn.addEventListener('click', () => copyText(buildPrompt()));
});

/* ── Interactive Coverage Matrix Planner ────────────────────────────────── */

const cellButtons = [...document.querySelectorAll('.cell-btn')];
const countEl = document.getElementById('selected-count');

function updateMatrixCount() {
  if (countEl) {
    countEl.textContent = `${selectedViews.size} view${selectedViews.size === 1 ? '' : 's'} selected`;
  }
}

cellButtons.forEach((btn) => {
  const id = btn.dataset.view;
  if (id && selectedViews.has(id)) btn.setAttribute('aria-pressed', 'true');
  btn.addEventListener('click', () => {
    if (!id) return;
    if (selectedViews.has(id)) {
      selectedViews.delete(id);
      btn.setAttribute('aria-pressed', 'false');
    } else {
      selectedViews.add(id);
      btn.setAttribute('aria-pressed', 'true');
    }
    updateMatrixCount();
    syncPrompt();
  });
});

document.getElementById('clear-coverage')?.addEventListener('click', () => {
  selectedViews.clear();
  cellButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  updateMatrixCount();
  syncPrompt();
});

updateMatrixCount();
syncPrompt();

/* ── Live Prompts, Definitions & Templates Explorer ─────────────────────── */

const DOC_FILES = [
  { group: 'AI Entry Points', path: 'llms.txt', label: 'llms.txt' },
  { group: 'AI Entry Points', path: 'AGENTS.md', label: 'AGENTS.md' },
  { group: 'Prompts', path: 'prompts/00-init.md', label: '00-init.md' },
  { group: 'Prompts', path: 'prompts/01-discovery.md', label: '01-discovery.md' },
  { group: 'Prompts', path: 'prompts/02-coverage-plan.md', label: '02-coverage-plan.md' },
  { group: 'Prompts', path: 'prompts/03-design-view.md', label: '03-design-view.md' },
  { group: 'Prompts', path: 'prompts/04-review-view.md', label: '04-review-view.md' },
  { group: 'Prompts', path: 'prompts/05-consistency-review.md', label: '05-consistency-review.md' },
  { group: 'Definitions', path: 'definitions/workflow.md', label: 'workflow.md' },
  { group: 'Definitions', path: 'definitions/coverage.md', label: 'coverage.md' },
  { group: 'Definitions', path: 'definitions/scope.md', label: 'scope.md' },
  { group: 'Definitions', path: 'definitions/c4-output.md', label: 'c4-output.md' },
  { group: 'Definitions', path: 'definitions/terminology.md', label: 'terminology.md' },
  { group: 'Templates', path: 'templates/coverage.md', label: 'coverage.md' },
  { group: 'Templates', path: 'templates/assumptions.md', label: 'assumptions.md' },
  { group: 'Templates', path: 'templates/decisions.md', label: 'decisions.md' },
];

const fileListEl = document.getElementById('explorer-files');
const searchEl = document.getElementById('explorer-search');
const viewerPathEl = document.getElementById('viewer-path');
const viewerContentEl = document.getElementById('viewer-content');
const viewerCopyBtn = document.getElementById('viewer-copy');
const cache = new Map();
let activePath = 'prompts/00-init.md';

async function loadDoc(path) {
  activePath = path;
  if (viewerPathEl) viewerPathEl.textContent = path;
  document.querySelectorAll('.file-btn').forEach((btn) => {
    btn.setAttribute('aria-current', btn.dataset.path === path ? 'true' : 'false');
  });
  if (cache.has(path)) {
    if (viewerContentEl) viewerContentEl.textContent = cache.get(path);
    return;
  }
  if (viewerContentEl) viewerContentEl.textContent = 'Loading…';
  try {
    const res = await fetch(`./${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    cache.set(path, text);
    if (activePath === path && viewerContentEl) viewerContentEl.textContent = text;
  } catch {
    if (viewerContentEl) viewerContentEl.textContent = `Could not fetch ./${path}. Open it on GitHub instead.`;
  }
}

function renderFileList(query = '') {
  if (!fileListEl) return;
  const q = query.trim().toLowerCase();
  fileListEl.innerHTML = '';
  let lastGroup = '';
  for (const item of DOC_FILES) {
    if (q && !`${item.group} ${item.path} ${item.label}`.toLowerCase().includes(q)) continue;
    if (item.group !== lastGroup) {
      const lbl = document.createElement('div');
      lbl.className = 'file-group-label';
      lbl.textContent = item.group;
      fileListEl.appendChild(lbl);
      lastGroup = item.group;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'file-btn';
    btn.dataset.path = item.path;
    btn.textContent = item.label;
    btn.setAttribute('aria-current', item.path === activePath ? 'true' : 'false');
    btn.addEventListener('click', () => loadDoc(item.path));
    fileListEl.appendChild(btn);
  }
}

searchEl?.addEventListener('input', () => renderFileList(searchEl.value));
viewerCopyBtn?.addEventListener('click', () => {
  const txt = viewerContentEl?.textContent ?? '';
  if (txt) copyText(txt, viewerCopyBtn);
});

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchEl?.focus();
    searchEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

renderFileList();
loadDoc(activePath);

/* ── Mouse-tracking goker footer eyes ───────────────────────────────────── */

const logo = document.querySelector('.goker-logo');
const leftPupil = logo?.querySelector('[data-pupil="left"]');
const rightPupil = logo?.querySelector('[data-pupil="right"]');

if (logo && leftPupil && rightPupil && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const moveEye = (pupil, ex, ey, mx, my) => {
    const angle = Math.atan2(my - ey, mx - ex);
    pupil.style.transform = `translate(${(Math.cos(angle) * 14).toFixed(1)}px, ${(Math.sin(angle) * 14).toFixed(1)}px)`;
  };
  window.addEventListener('pointermove', (e) => {
    const rect = logo.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (546.34 / rect.width);
    const my = (e.clientY - rect.top) * (278.08 / rect.height);
    moveEye(leftPupil, 74.3, 96.5, mx, my);
    moveEye(rightPupil, 195.1, 92.4, mx, my);
  }, { passive: true });
}
