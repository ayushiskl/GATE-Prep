const state = {
  currentTest: null,
  answers: {}
};

async function fetchJson(path) {
  const response = await fetch(path);
  return response.json();
}

function renderSubjects(subjects) {
  const container = document.getElementById('subjectGrid');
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

function renderMocks(mockTests) {
  const container = document.getElementById('mockGrid');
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
  document.getElementById('nextMock').textContent = summary.nextMock;
  document.getElementById('progress').textContent = `${summary.progressPercentage}%`;
  document.getElementById('focusTopic').textContent = summary.focusSubject;
  document.getElementById('daysLeft').textContent = summary.daysLeft;

  const weakList = document.getElementById('weakTopics');
  weakList.innerHTML = summary.weakTopics.map((topic) => `<li>${topic}</li>`).join('');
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
  const [subjects, topics, pyqs, papers, mockTests, summary] = await Promise.all([
    fetchJson('/api/subjects'),
    fetchJson('/api/topics'),
    fetchJson('/api/pyqs'),
    fetchJson('/api/papers'),
    fetchJson('/api/mock-tests'),
    fetchJson('/api/summary')
  ]);

  renderSubjects(subjects);
  renderTopics(topics);
  renderPYQs(pyqs);
  renderPapers(papers);
  renderMocks(mockTests);
  renderLiveSummary(summary);
  renderChart();

  document.getElementById('submitTest').addEventListener('click', submitTest);
  document.getElementById('closeTest').addEventListener('click', closeTestPanel);
  document.getElementById('uploadForm').addEventListener('submit', handleUpload);

  setInterval(refreshSummary, 12000);
}

initialize();
