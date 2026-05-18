const state = {
  currentTest: null,
  answers: {}
};

let searchCache = null;
let lastSummary = null;

function startClock() {
  const el = document.getElementById('timeNow');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString();
  }
  tick();
  setInterval(tick, 1000);
}

function setupRealtime() {
  try {
    const es = new EventSource('/api/stream-summary');
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        renderLiveSummary(data);
      } catch (ex) {
        console.error('SSE parse', ex);
      }
    };
    es.onerror = (err) => {
      console.warn('SSE error, closing', err);
      es.close();
    };
  } catch (err) {
    console.warn('SSE not supported');
  }
  // polling fallback
  setInterval(refreshSummary, 12000);
}

function renderSearchResults(containerId, results) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!results || !results.length) {
    container.innerHTML = '<div class="search-empty">No results</div>';
    return;
  }

  container.innerHTML = results
    .slice(0, 8)
    .map(
      (r) => `
      <div class="search-item" data-target="${r.type}" data-name="${r.name}">
        <strong>${r.name}</strong>
        <div class="search-meta">${r.type}${r.extra ? ' • ' + r.extra : ''}</div>
      </div>
    `
    )
    .join('');

  // attach click handlers
  container.querySelectorAll('.search-item').forEach((el) => {
    el.addEventListener('click', () => {
      const name = el.dataset.name;
      navigate('/subjects');
    });
  });
}

async function fetchJson(path) {
  const response = await fetch(path);
  return response.json();
}

function navigate(url) {
  history.pushState({}, '', url);
  router();
}

function linkHandler(e) {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href) return;
  if (href.startsWith('http') || a.target === '_blank') return;
  e.preventDefault();
  navigate(href);
}

window.addEventListener('popstate', router);
document.addEventListener('click', linkHandler);

function renderSubjects(subjects) {
  const container = document.getElementById('subjectGrid');
  if (!container) return;
  container.innerHTML = subjects
    .map(
      (subject) => `
        <article class="subject-card card">
          <h3>${subject.title}</h3>
          <p>${subject.description}</p>
          <ul>
            ${subject.topics.map((topic) => `<li>• ${topic}</li>`).join('')}
          </ul>
        </article>
      `
    )
    .join('');
}

function renderTopics(topics) {
  const container = document.getElementById('topicGrid');
  container.innerHTML = topics
    .map(
      (topic) => `
        <article class="topic-card card">
          <h3>${topic.topic}</h3>
          <p>${topic.subject}</p>
        </article>
      `
    )
    .join('');
}

function renderPYQs(pyqs) {
  const container = document.getElementById('pyqList');
  if (!container) return;
  container.innerHTML = pyqs
    .map(
      (item) => `
        <article class="pyq-card card">
          <div>
            <strong>${item.paper} • ${item.year}</strong>
          </div>
          <h3>${item.topic}</h3>
          <p>${item.question}</p>
          <ul>
            ${item.options.map((option) => `<li>• ${option}</li>`).join('')}
          </ul>
          <p><strong>Answer:</strong> ${item.answer}</p>
        </article>
      `
    )
    .join('');
}

function renderPapers(papers) {
  const container = document.getElementById('paperGrid');
  if (!container) return;
  if (!papers.length) {
    container.innerHTML = `<article class="card"><p>No paper PDFs available yet. Upload one to begin.</p></article>`;
    return;
  }

  container.innerHTML = papers
    .map(
      (group) => `
        <article class="card">
          <h3>${group.year}</h3>
          <ul>
            ${group.files
              .map(
                (file) => `
                  <li><a href="${file.url}" target="_blank" rel="noreferrer">${file.name}</a></li>
                `
              )
              .join('')}
          </ul>
        </article>
      `
    )
    .join('');
}

async function handleUpload(event) {
  event.preventDefault();
  const form = document.getElementById('uploadForm');
  const formData = new FormData(form);

  const response = await fetch('/api/upload-pdf', {
    method: 'POST',
    body: formData
  });

  const result = await response.json();
  const status = document.getElementById('uploadStatus');
  if (response.ok) {
    status.textContent = `Uploaded ${result.file} for year ${result.year}.`;
    status.style.color = '#22c55e';
    form.reset();
    refreshPapers();
  } else {
    status.textContent = `Upload failed: ${result.error || 'Invalid file'}`;
    status.style.color = '#f87171';
  }
}

async function refreshPapers() {
  const papers = await fetchJson('/api/papers');
  renderPapers(papers);
}

async function loadAndRenderSubjectsInto(containerId) {
  const subjects = await fetchJson('/api/subjects');
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = subjects
    .map(
      (subject) => `
        <article class="subject-card card">
          <h3>${subject.title}</h3>
          <p>${subject.description}</p>
          <ul>
            ${subject.topics.map((topic) => `<li>• ${topic}</li>`).join('')}
          </ul>
        </article>
      `
    )
    .join('');
}

function renderMocks(mockTests) {
  const container = document.getElementById('mockGrid');
  if (!container) return;
  container.innerHTML = mockTests
    .map(
      (mock) => `
        <article class="mock-card card">
          <div>
            <h3>${mock.title}</h3>
            <p>${mock.description}</p>
          </div>
          <div class="btn-row">
            <button class="primary-btn" onclick="openMock(${mock.id})">Attempt Test</button>
            <button class="secondary-btn" onclick="showMockSummary(${mock.id})">Review Questions</button>
          </div>
        </article>
      `
    )
    .join('');
}

function renderLiveSummary(summary) {
  if (!summary) return;
  const elNext = document.getElementById('nextMock');
  if (elNext) elNext.textContent = summary.nextMock || '--';
  const elProg = document.getElementById('progress');
  if (elProg) elProg.textContent = `${summary.progressPercentage || 0}%`;
  const elFocus = document.getElementById('focusTopic');
  if (elFocus) elFocus.textContent = summary.focusSubject || '--';
  const elDays = document.getElementById('daysLeft');
  if (elDays) elDays.textContent = summary.daysLeft || '--';

  const weakList = document.getElementById('weakTopics');
  if (weakList && summary.weakTopics) weakList.innerHTML = summary.weakTopics.map((topic) => `<li>${topic}</li>`).join('');

  // update progress ring
  const ring = document.getElementById('progressRing');
  if (ring) {
    const pct = Math.max(0, Math.min(100, summary.progressPercentage || 0));
    ring.style.background = `conic-gradient(var(--accent) ${pct}%, rgba(255,255,255,0.06) ${pct}% )`;
    ring.textContent = pct + '%';
  }

  // update timeline
  const timeline = document.getElementById('liveTimeline');
  if (timeline) {
    if (!lastSummary || lastSummary.progressPercentage !== summary.progressPercentage || lastSummary.completedMocks !== summary.completedMocks) {
      const li = document.createElement('li');
      const t = new Date().toLocaleTimeString();
      li.textContent = `${t} — Progress ${summary.progressPercentage || 0}% • Completed ${summary.completedMocks || 0}`;
      timeline.insertBefore(li, timeline.firstChild);
      while (timeline.children.length > 8) timeline.removeChild(timeline.lastChild);
    }
  }

  lastSummary = summary;
}

function renderChart() {
  const ctx = document.getElementById('accuracyChart');
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mock 1', 'Mock 2', 'Mock 3', 'Mock 4', 'Mock 5'],
      datasets: [
        {
          label: 'Accuracy %',
          data: [55, 62, 68, 74, 81],
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.18)',
          borderWidth: 3,
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#cbd5e1' } }
      },
      scales: {
        x: { ticks: { color: '#94a3b8' } },
        y: { ticks: { color: '#94a3b8' }, beginAtZero: true, max: 100 }
      }
    }
  });
}

function showMockPanel(show) {
  const panel = document.getElementById('testPanel');
  panel.classList.toggle('hidden', !show);
}

function renderTestForm(test) {
  const form = document.getElementById('testForm');
  form.innerHTML = test.questions
    .map(
      (question, index) => `
        <section class="question-card">
          <h4>${index + 1}. ${question.question}</h4>
          <div class="options-row">
            ${question.options
              .map(
                (option) => `
                  <label class="option-label">
                    <input type="radio" name="q-${question.id}" value="${option}" />
                    <span>${option}</span>
                  </label>
                `
              )
              .join('')}
          </div>
        </section>
      `
    )
    .join('');
}

async function openMock(testId) {
  const tests = await fetchJson('/api/mock-tests');
  const test = tests.find((item) => item.id === testId);
  if (!test) return;

  state.currentTest = test;
  state.answers = {};

  document.getElementById('testTitle').textContent = test.title;
  document.getElementById('testDescription').textContent = test.description;
  renderTestForm(test);
  showMockPanel(true);
}

function showMockSummary(testId) {
  openMock(testId);
}

async function submitTest(event) {
  event.preventDefault();
  if (!state.currentTest) return;

  const form = document.getElementById('testForm');
  const data = new FormData(form);
  const answers = {};

  state.currentTest.questions.forEach((question) => {
    answers[question.id] = data.get(`q-${question.id}`) || '';
  });

  const response = await fetch(`/api/mock-tests/${state.currentTest.id}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers })
  });

  const result = await response.json();
  const resultNode = document.getElementById('testResult');
  if (response.ok) {
    resultNode.textContent = `Score: ${result.score}/${result.total} — ${result.passed ? 'Passed' : 'Review needed'}`;
    refreshSummary();
  } else {
    resultNode.textContent = `Error: ${result.error || 'Could not submit test'}`;
  }
}

function closeTestPanel() {
  showMockPanel(false);
}

async function refreshSummary() {
  const summary = await fetchJson('/api/summary');
  renderLiveSummary(summary);
}

async function initialize() {
  // initial summary load for header panels
  const summary = await fetchJson('/api/summary');
  renderLiveSummary(summary);
  setInterval(refreshSummary, 12000);

  // Start router
  router();
}

// start clock and SSE when DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  startClock();
  setupRealtime();
});

// Router and views
function baseLayout(title, introHtml = '') {
  return `
    <section class="hero-section compact">
      <div class="hero-copy">
        <span class="eyebrow">GATE CSE</span>
        <h2>${title}</h2>
        <p class="section-description">${introHtml}</p>
        <div class="hero-buttons">
          <a class="primary-btn" href="/mock">Start Mock</a>
          <a class="secondary-btn" href="/explore">Explore</a>
        </div>
      </div>
      <div class="hero-panel glass-panel" id="rightPanel"></div>
    </section>
  `;
}

async function renderHomeView() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="hero-section compact">
      <div class="hero-copy">
        <span class="eyebrow">GATE CSE</span>
        <h2>Focused revision, anytime</h2>
        <p class="section-description">Short landing with quick search and featured subjects to get you started fast.</p>

        <div class="search-wrap">
          <input id="quickSearch" class="search-input" placeholder="Search subjects or topics (e.g. Algorithms)" />
          <div id="searchResults" class="search-results"></div>
        </div>

        <div class="hero-buttons">
          <a class="primary-btn" href="/mock">Start Mock</a>
          <a class="secondary-btn" href="/explore">Explore</a>
        </div>
      </div>
      <div class="hero-panel glass-panel" id="rightPanel">
        <h3>Live Summary</h3>
        <div class="summary-grid">
          <div><p class="summary-label">Next Mock</p><strong id="nextMock">--</strong></div>
          <div><p class="summary-label">Progress</p><strong id="progress">--</strong></div>
          <div><p class="summary-label">Focus Topic</p><strong id="focusTopic">--</strong></div>
          <div><p class="summary-label">Days Left</p><strong id="daysLeft">--</strong></div>
        </div>

        <div class="live-tracking">
          <div class="progress-ring" id="progressRing">--%</div>
          <ul id="liveTimeline" class="live-timeline"></ul>
        </div>

        <div style="margin-top:18px">
          <h4 style="margin:0 0 10px">Featured Subjects</h4>
          <div id="featuredSubjects" class="card-grid"></div>
        </div>
      </div>
    </section>
  `;

  const [summary, subjects] = await Promise.all([fetchJson('/api/summary'), fetchJson('/api/subjects')]);
  renderLiveSummary(summary);

  // populate featured subjects (first 4)
  const featured = subjects.slice(0, 4);
  const featuredEl = document.getElementById('featuredSubjects');
  if (featuredEl) {
    featuredEl.innerHTML = featured
      .map(
        (s) => `
        <article class="subject-card card">
          <h4>${s.title}</h4>
          <p class="muted">${s.description}</p>
          <div style="margin-top:8px"><a class="secondary-btn" href="/subjects">Open</a></div>
        </article>
      `
      )
      .join('');
  }

  // prepare search cache
  searchCache = subjects.flatMap((s) => [{ type: 'Subject', name: s.title }, ...s.topics.map((t) => ({ type: 'Topic', name: t, extra: s.title }))]);

  // wire search
  const input = document.getElementById('quickSearch');
  const results = document.getElementById('searchResults');
  input.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return (results.innerHTML = '');
    const matched = searchCache.filter((it) => it.name.toLowerCase().includes(q));
    renderSearchResults('searchResults', matched);
  });
}

async function renderExploreView() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="section-block">
      <div class="section-header">
        <div>
          <p class="eyebrow">Explore</p>
          <h2>Jump to a section</h2>
        </div>
        <p class="section-description">Beautiful cards for quick navigation.</p>
      </div>
      <div class="card-grid" id="exploreGrid"></div>
    </section>
  `;

  const grid = document.getElementById('exploreGrid');
  // fetch live counts
  const [subjects, papers, mocks] = await Promise.all([
    fetchJson('/api/subjects'),
    fetchJson('/api/papers'),
    fetchJson('/api/mock-tests')
  ]);

  const paperFiles = papers.reduce((sum, g) => sum + (g.files ? g.files.length : 0), 0);

  const items = [
    { href: '/subjects', title: 'Subjects', desc: 'Study core topics and subtopics.', count: subjects.length, icon: '📚' },
    { href: '/papers', title: 'Papers', desc: 'Download year-wise PDFs.', count: paperFiles, icon: '📄' },
    { href: '/mock', title: 'Mocks', desc: 'Attempt full-length mock tests.', count: mocks.length, icon: '📝' },
    { href: '/analytics', title: 'Analytics', desc: 'Track your progress.', count: null, icon: '📊' }
  ];

  grid.innerHTML = items
    .map(
      (item) => `
        <article class="card glass-panel route-card">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="route-icon">${item.icon}</div>
            <div>
              <h3>${item.title}</h3>
              <p>${item.desc}</p>
            </div>
          </div>
          <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <a class="primary-btn" href="${item.href}">Open</a>
            ${item.count !== null ? `<div class="route-count">${item.count} items</div>` : ''}
          </div>
        </article>
      `
    )
    .join('');
}

async function renderSubjectsView() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="section-block">
      <div class="section-header">
        <div>
          <p class="eyebrow">Core subjects</p>
          <h2>Important GATE CSE Subjects</h2>
        </div>
      </div>
      <div id="subjectGrid" class="card-grid"></div>
    </section>
  `;
  await loadAndRenderSubjectsInto('subjectGrid');
}

async function renderPapersView() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="section-block">
      <div class="section-header">
        <div>
          <p class="eyebrow">Papers</p>
          <h2>Year-wise PDFs</h2>
        </div>
      </div>
      <div id="paperGrid" class="card-grid"></div>
    </section>
  `;
  const papers = await fetchJson('/api/papers');
  renderPapers(papers);
}

async function renderMockView() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="section-block">
      <div class="section-header">
        <div>
          <p class="eyebrow">Mocks</p>
          <h2>Attempt Full-Length Mock Papers</h2>
        </div>
      </div>
      <div id="mockGrid" class="card-grid"></div>
      <div id="testPanel" class="glass-panel hidden">
        <div class="test-header">
          <div>
            <h3 id="testTitle">Mock Test</h3>
            <p id="testDescription">Answer the questions below.</p>
          </div>
          <button id="closeTest" class="ghost-btn">Close</button>
        </div>
        <form id="testForm" class="test-form"></form>
        <div class="test-actions">
          <button id="submitTest" class="primary-btn">Submit Answers</button>
          <div id="testResult" class="test-result"></div>
        </div>
      </div>
    </section>
  `;
  const mockTests = await fetchJson('/api/mock-tests');
  renderMocks(mockTests);
  document.getElementById('submitTest').addEventListener('click', submitTest);
  document.getElementById('closeTest').addEventListener('click', closeTestPanel);
}

async function router() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === '/' || path === '/home') return renderHomeView();
  if (path === '/explore') return renderExploreView();
  if (path === '/subjects') return renderSubjectsView();
  if (path === '/papers') return renderPapersView();
  if (path === '/mock') return renderMockView();
  // fallback to home
  return renderHomeView();
}

initialize();
startClock();
setupRealtime();
