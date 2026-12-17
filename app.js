const JET = {
  lastUpdated: "2026-12-17",
  jambDate: "2027-03-15",
  fourthDefault: "CRS",
  contacts: {
    channel: "https://whatsapp.com/channel/0029VbDbTzfHFxP7vA5FKj0B",
    jetPhone: "+2348022724861",
    uploadPhone: "+2349165924915",
    drive: "https://drive.google.com/drive/folders/1cVpEWsMiC_xT4BK7JsdB_UNoXnrzNbSm",
  },
  quotes: [
    { text: "Success is the sum of small efforts, repeated day in and day out.", by: "Robert Collier" },
    { text: "The future belongs to those who prepare for it today.", by: "Malcolm X" },
    { text: "Don’t watch the clock; do what it does. Keep going.", by: "Sam Levenson" },
    { text: "Excellence is not an act but a habit.", by: "Aristotle" },
    { text: "You do not rise to the level of your goals. You fall to the level of your systems.", by: "James Clear" },
    { text: "Hard work beats talent when talent doesn’t work hard.", by: "Tim Notke" },
    { text: "A little progress each day adds up to big results.", by: "Unknown" },
    { text: "The secret of getting ahead is getting started.", by: "Mark Twain" },
    { text: "Discipline is choosing between what you want now and what you want most.", by: "Abraham Lincoln" },
    { text: "It always seems impossible until it’s done.", by: "Nelson Mandela" },
    { text: "Read. Practise. Repeat. The UTME rewards preparation.", by: "JET Art & English" },
    { text: "Your today’s effort is your tomorrow’s admission letter.", by: "JET Art & English" },
    { text: "One past question a day keeps failure away.", by: "JET Art & English" },
    { text: "Focus on the process; the score will follow.", by: "JET Art & English" },
    { text: "Every correct answer is one step closer to your dream course.", by: "JET Art & English" }
  ],
  jambInfo: [
    { title: "UTME 2027 date", body: "JAMB UTME 2027 begins on Monday, 15 March 2027. Confirm the exact schedule on official JAMB notices." },
    { title: "Registration", body: "JAMB registration is usually done at accredited CBT centres. Watch the official JAMB website and the JET channel for the registration window." },
    { title: "Subjects for Arts", body: "Most Arts courses use English, Literature, Government, and one of CRS or IRS. Check your specific course requirements on the JAMB brochure." },
    { title: "CBT practice", body: "Practise on a computer or phone regularly. The UTME is computer-based, so familiarity with the screen helps you stay calm." },
    { title: "Exam day", body: "Arrive early, carry your JAMB slip and ID, and follow all CBT centre rules. No phones or unauthorised materials." },
    { title: "Deadlines", body: "Never wait until the last day to register or correct your details. Watch for JAMB deadlines and confirm on official channels." }
  ]
};

const STORAGE = {
  answers: "jet-answers",
  mockHistory: "jet-mock-history",
  fourth: "jet-fourth",
  marked: "jet-marked",
  profile: "jet-profile",
};

const state = {
  fourth: localStorage.getItem(STORAGE.fourth) || JET.fourthDefault,
  answers: loadJSON(STORAGE.answers, {}),
  mockHistory: loadJSON(STORAGE.mockHistory, []),
  marked: loadJSON(STORAGE.marked, {}),
  practice: { subject: null, index: 0, selected: null, checked: false },
  mock: { active: false, questions: [], answers: [], index: 0, timeLeft: 0, timerId: null },
  profile: loadJSON(STORAGE.profile, { name: "" }),
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function saveAll() {
  saveJSON(STORAGE.answers, state.answers);
  saveJSON(STORAGE.mockHistory, state.mockHistory);
  saveJSON(STORAGE.marked, state.marked);
  saveJSON(STORAGE.fourth, state.fourth);
  saveJSON(STORAGE.profile, state.profile);
}

function activeSubjects() {
  const fourth = state.fourth === "IRS" ? "IRS" : "CRS";
  return ["English Language", "Literature in English", "Government", fourth];
}
function bankFor(subject) {
  return window.JET_BANK && window.JET_BANK[subject] ? window.JET_BANK[subject] : [];
}
function questionId(subject, index) {
  return `${subject.toLowerCase().replace(/\s+/g, "-")}-${index}`;
}
function dayStart(dateString) { return new Date(`${dateString}T00:00:00+01:00`); }
function tickCountdown() {
  const target = dayStart(JET.jambDate);
  const diff = target - Date.now();
  const box = document.getElementById("jambCountdown");
  if (!box) return;

  if (diff <= 0) {
    box.textContent = box.dataset.done;
    box.classList.add("done");
    return;
  }

  const total = Math.floor(diff / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  set("cd-days", days);
  set("cd-hours", String(hours).padStart(2, "0"));
  set("cd-minutes", String(minutes).padStart(2, "0"));
  set("cd-seconds", String(seconds).padStart(2, "0"));
}

function quoteOfTheDay() {
  const day = Math.floor(Date.now() / 86400000);
  return JET.quotes[day % JET.quotes.length];
}
function renderQuote() {
  const box = document.getElementById("quoteBox");
  if (!box) return;
  const q = quoteOfTheDay();
  box.innerHTML = "";
  const p = document.createElement("p");
  p.className = "quote-text";
  p.textContent = `“${q.text}”`;
  const by = document.createElement("p");
  by.className = "quote-by";
  by.textContent = `— ${q.by}`;
  box.append(p, by);
}

function renderFourthToggle() {
  document.querySelectorAll("[data-fourth]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.fourth === state.fourth);
    btn.addEventListener("click", () => {
      state.fourth = btn.dataset.fourth;
      saveAll();
      renderHome();
    });
  });
}

function renderSubjectGrid() {
  const grid = document.getElementById("subjectGrid");
  if (!grid) return;
  grid.innerHTML = "";

  activeSubjects().forEach((subject) => {
    const bank = bankFor(subject);
    const card = document.createElement("article");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = subject;

    const count = document.createElement("p");
    count.textContent = `${bank.length} questions in this bank`;

    const btn = document.createElement("a");
    btn.className = "btn btn-ghost";
    btn.href = "#practice";
    btn.textContent = "Practise";
    btn.addEventListener("click", () => {
      state.practice = { subject, index: 0, selected: null, checked: false };
      renderPractice();
      showView("practice");
    });

    card.append(title, count, btn);
    grid.append(card);
  });
}

function renderHome() {
  renderFourthToggle();
  renderSubjectGrid();
  renderQuote();
  renderJambQuick();
  renderContactQuick();
}
function renderPracticeFilters() {
  const bar = document.getElementById("practiceFilters");
  if (!bar) return;
  bar.innerHTML = "";

  activeSubjects().forEach((subject) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill" + (state.practice.subject === subject ? " active" : "");
    btn.textContent = subject;
    btn.addEventListener("click", () => {
      state.practice = { subject, index: 0, selected: null, checked: false };
      renderPractice();
    });
    bar.append(btn);
  });
}

function renderPractice() {
  renderPracticeFilters();
  const box = document.getElementById("quizBox");
  const actions = document.getElementById("quizActions");
  if (!box || !actions) return;

  const subject = state.practice.subject || activeSubjects()[0];
  state.practice.subject = subject;
  const bank = bankFor(subject);

  if (!bank.length) {
    box.innerHTML = "<p>No questions in this bank yet.</p>";
    actions.innerHTML = "";
    return;
  }

  const index = Math.min(state.practice.index, bank.length - 1);
  state.practice.index = index;
  const q = bank[index];
  const id = questionId(subject, index);

  box.innerHTML = "";

  const meta = document.createElement("p");
  meta.className = "q-meta";
  meta.textContent = `${subject} · Question ${index + 1} of ${bank.length}`;

  const text = document.createElement("p");
  text.className = "q-text";
  text.textContent = q.q;

  const options = document.createElement("div");
  options.className = "options";

  q.o.forEach((optionText, optionIndex) => {
    const label = document.createElement("label");
    label.className = "option";
    if (state.practice.checked) label.classList.add("locked");
    if (state.practice.checked) {
      if (optionIndex === q.a) label.classList.add("correct");
      else if (optionIndex === state.practice.selected) label.classList.add("wrong");
    }

    const input = document.createElement("input");
    input.type = "radio";
    input.name = `practice-${id}`;
    input.value = String(optionIndex);
    input.checked = state.practice.selected === optionIndex;
    input.disabled = state.practice.checked;

    input.addEventListener("change", () => {
      state.practice.selected = optionIndex;
    });

    const span = document.createElement("span");
    span.textContent = optionText;

    label.append(input, span);
    options.append(label);
  });

  box.append(meta, text, options);

  if (state.practice.checked) {
    const exp = document.createElement("div");
    exp.className = "explanation";
    exp.textContent = q.e;
    box.append(exp);
  }

  actions.innerHTML = "";

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "btn btn-ghost";
  prevBtn.textContent = "Previous";
  prevBtn.disabled = index === 0;
  prevBtn.addEventListener("click", () => {
    state.practice.index = Math.max(0, index - 1);
    const nextId = questionId(subject, state.practice.index);
    state.practice.checked = Boolean(state.answers[nextId]);
    state.practice.selected = state.answers[nextId] ? state.answers[nextId].selected : null;
    renderPractice();
  });

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "btn";
  checkBtn.textContent = state.practice.checked ? "Next question" : "Check answer";
  checkBtn.addEventListener("click", () => {
    if (!state.practice.checked) {
      if (state.practice.selected === null) return;
      state.practice.checked = true;
      state.answers[id] = { selected: state.practice.selected, correct: state.practice.selected === q.a };
      saveAll();
      renderPractice();
      renderProgress();
    } else {
      state.practice.index = Math.min(bank.length - 1, index + 1);
      const nextId = questionId(subject, state.practice.index);
      state.practice.checked = Boolean(state.answers[nextId]);
      state.practice.selected = state.answers[nextId] ? state.answers[nextId].selected : null;
      renderPractice();
    }
  });

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "btn btn-ghost";
  nextBtn.textContent = "Next";
  nextBtn.disabled = index === bank.length - 1;
  nextBtn.addEventListener("click", () => {
    state.practice.index = Math.min(bank.length - 1, index + 1);
    const nextId = questionId(subject, state.practice.index);
    state.practice.checked = Boolean(state.answers[nextId]);
    state.practice.selected = state.answers[nextId] ? state.answers[nextId].selected : null;
    renderPractice();
  });

  actions.append(prevBtn, checkBtn, nextBtn);
}
function startMock() {
  const subjects = activeSubjects();
  const questions = [];
  subjects.forEach((subject) => {
    const bank = bankFor(subject);
    const picked = shuffle([...bank]).slice(0, 5);
    picked.forEach((q, i) => questions.push({ subject, q, id: questionId(subject, i) }));
  });

  state.mock = {
    active: true,
    questions: shuffle(questions).slice(0, 20),
    answers: [],
    index: 0,
    timeLeft: 20 * 60,
    timerId: null,
  };

  document.getElementById("mockIntro").hidden = true;
  document.getElementById("mockRun").hidden = false;
  document.getElementById("mockResult").hidden = true;

  state.mock.timerId = setInterval(() => {
    state.mock.timeLeft -= 1;
    updateMockTimer();
    if (state.mock.timeLeft <= 0) {
      finishMock();
    }
  }, 1000);

  renderMockQuestion();
}

function updateMockTimer() {
  const timer = document.getElementById("mockTimer");
  if (!timer) return;
  const m = Math.floor(state.mock.timeLeft / 60);
  const s = state.mock.timeLeft % 60;
  timer.textContent = `${m}:${String(s).padStart(2, "0")}`;
  timer.classList.toggle("warn", state.mock.timeLeft <= 120);
}

function renderMockQuestion() {
  const box = document.getElementById("mockRun");
  if (!box) return;
  const item = state.mock.questions[state.mock.index];
  const total = state.mock.questions.length;

  box.innerHTML = "";

  const top = document.createElement("div");
  top.className = "quiz-top";
  const meta = document.createElement("p");
  meta.className = "q-meta";
  meta.textContent = `${item.subject} · Question ${state.mock.index + 1} of ${total}`;
  const timer = document.createElement("span");
  timer.className = "timer";
  timer.id = "mockTimer";
  top.append(meta, timer);

  const text = document.createElement("p");
  text.className = "q-text";
  text.textContent = item.q.q;

  const options = document.createElement("div");
  options.className = "options";

  item.q.o.forEach((optionText, optionIndex) => {
    const label = document.createElement("label");
    label.className = "option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "mock-option";
    input.value = String(optionIndex);
    input.checked = state.mock.answers[state.mock.index] === optionIndex;
    input.addEventListener("change", () => {
      state.mock.answers[state.mock.index] = optionIndex;
    });
    const span = document.createElement("span");
    span.textContent = optionText;
    label.append(input, span);
    options.append(label);
  });

  const nav = document.createElement("div");
  nav.className = "card-actions";

  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "btn btn-ghost";
  prev.textContent = "Previous";
  prev.disabled = state.mock.index === 0;
  prev.addEventListener("click", () => {
    state.mock.index -= 1;
    renderMockQuestion();
  });

  const next = document.createElement("button");
  next.type = "button";
  next.className = "btn";
  next.textContent = state.mock.index === total - 1 ? "Finish" : "Next";
  next.addEventListener("click", () => {
    if (state.mock.index === total - 1) finishMock();
    else { state.mock.index += 1; renderMockQuestion(); }
  });

  nav.append(prev, next);
  box.append(top, text, options, nav);
  updateMockTimer();
}

function finishMock() {
  clearInterval(state.mock.timerId);
  let correct = 0;
  const perSubject = {};

  state.mock.questions.forEach((item, i) => {
    const chosen = state.mock.answers[i];
    const isCorrect = chosen === item.q.a;
    if (isCorrect) correct += 1;
    if (!perSubject[item.subject]) perSubject[item.subject] = { correct: 0, total: 0 };
    perSubject[item.subject].total += 1;
    if (isCorrect) perSubject[item.subject].correct += 1;
  });

  const record = {
    date: new Date().toISOString(),
    score: correct,
    total: state.mock.questions.length,
    perSubject,
  };
  state.mockHistory.unshift(record);
  state.mockHistory = state.mockHistory.slice(0, 20);
  saveAll();

  document.getElementById("mockRun").hidden = true;
  const result = document.getElementById("mockResult");
  result.hidden = false;
  result.innerHTML = "";

  const h = document.createElement("h3");
  h.textContent = `You scored ${correct} out of ${state.mock.questions.length}`;
  result.append(h);

  Object.entries(perSubject).forEach(([subject, data]) => {
    const p = document.createElement("p");
    p.textContent = `${subject}: ${data.correct} / ${data.total}`;
    result.append(p);
  });

  const reviewTitle = document.createElement("h3");
  reviewTitle.textContent = "Review";
  result.append(reviewTitle);

  state.mock.questions.forEach((item, i) => {
    const chosen = state.mock.answers[i];
    const p = document.createElement("p");
    p.textContent = `${i + 1}. ${item.q.q}`;
    const ans = document.createElement("p");
    ans.className = "muted";
    ans.textContent = `Correct: ${item.q.o[item.q.a]}${chosen === undefined ? " · You skipped this" : chosen === item.q.a ? " · You were right" : ` · You chose: ${item.q.o[chosen]}`}`;
    const exp = document.createElement("div");
    exp.className = "explanation";
    exp.textContent = item.q.e;
    result.append(p, ans, exp);
  });

  const again = document.createElement("button");
  again.type = "button";
  again.className = "btn";
  again.textContent = "Retake the mock";
  again.addEventListener("click", () => {
    document.getElementById("mockResult").hidden = true;
    document.getElementById("mockIntro").hidden = false;
  });
  result.append(again);

  renderProgress();
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function renderProgress() {
  const subjectsBox = document.getElementById("progressSubjects");
  if (!subjectsBox) return;
  subjectsBox.innerHTML = "";

  activeSubjects().forEach((subject) => {
    const bank = bankFor(subject);
    let attempted = 0;
    let correct = 0;
    bank.forEach((_, index) => {
      const id = questionId(subject, index);
      if (state.answers[id]) {
        attempted += 1;
        if (state.answers[id].correct) correct += 1;
      }
    });

    const percent = bank.length ? Math.round((attempted / bank.length) * 100) : 0;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;

    const wrap = document.createElement("div");
    wrap.className = "subject-progress";

    const head = document.createElement("div");
    head.className = "head";
    const name = document.createElement("span");
    name.textContent = subject;
    const stats = document.createElement("span");
    stats.textContent = `${attempted}/${bank.length} attempted · ${accuracy}% accuracy`;
    head.append(name, stats);

    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${percent}%`;
    bar.append(fill);

    wrap.append(head, bar);
    subjectsBox.append(wrap);
  });

  const historyBox = document.getElementById("mockHistory");
  if (historyBox) {
    historyBox.innerHTML = "";
    if (!state.mockHistory.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No mock attempts yet.";
      historyBox.append(p);
    } else {
      state.mockHistory.forEach((item) => {
        const p = document.createElement("p");
        const date = new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
        p.textContent = `${date} — ${item.score}/${item.total}`;
        historyBox.append(p);
      });
    }
  }
}

function renderJambQuick() {
  const box = document.getElementById("jambQuick");
  if (!box) return;
  box.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = `JAMB UTME 2027 begins on Monday, 15 March 2027. Register early, practise daily, and confirm all rules on official JAMB channels.`;
  box.append(p);
}

function renderJambInfo() {
  const box = document.getElementById("jambInfo");
  if (!box) return;
  box.innerHTML = "";
  JET.jambInfo.forEach((item) => {
    const panel = document.createElement("div");
    panel.className = "panel";
    const h = document.createElement("h3");
    h.textContent = item.title;
    const p = document.createElement("p");
    p.textContent = item.body;
    panel.append(h, p);
    box.append(panel);
  });
}

function renderContactQuick() {
  const box = document.getElementById("contactQuick");
  if (!box) return;
  box.innerHTML = "";

  const p1 = document.createElement("p");
  p1.textContent = "Follow the JET Art & English channel for updates and study tips.";

  const follow = document.createElement("a");
  follow.className = "btn";
  follow.href = JET.contacts.channel;
  follow.target = "_blank";
  follow.rel = "noopener";
  follow.textContent = "Follow the WhatsApp channel";

  box.append(p1, follow);
}

function renderContactList() {
  const box = document.getElementById("contactList");
  if (!box) return;
  box.innerHTML = "";

  const items = [
    {
      title: "WhatsApp channel",
      text: "Follow JET Art & English for updates, study tips and announcements.",
      action: "Open channel",
      href: JET.contacts.channel,
    },
    {
      title: "JET tutorials info",
      text: "For more information on tutorials, call or WhatsApp +234 802 272 4861.",
      action: "Chat on WhatsApp",
      href: `https://wa.me/2348022724861?text=${encodeURIComponent("Hello JET, I want more info on tutorials.")}`,
    },
    {
      title: "Adeh — upload files / guidance",
      text: "To upload files to the study folder or ask for guidance, message +234 916 592 4915.",
      action: "Chat on WhatsApp",
      href: `https://wa.me/2349165924915?text=${encodeURIComponent("Hello Adeh, I need guidance / I want to upload a study file.")}`,
    },
    {
      title: "JAMB study files",
      text: "Open the shared Google Drive folder for the JAMB study files.",
      action: "Open the folder",
      href: JET.contacts.drive,
    },
  ];

  items.forEach((item) => {
    const panel = document.createElement("div");
    panel.className = "panel";
    const h = document.createElement("h3");
    h.textContent = item.title;
    const p = document.createElement("p");
    p.textContent = item.text;
    const a = document.createElement("a");
    a.className = "btn";
    a.href = item.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = item.action;
    panel.append(h, p, a);
    box.append(panel);
  });
}

function showView(name) {
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `view-${name}`);
  });
  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupRouter() {
  const routes = ["home", "practice", "mock", "progress", "jamb", "contact"];
  const applyHash = () => {
    const hash = (location.hash || "#home").replace("#", "");
    const name = routes.includes(hash) ? hash : "home";
    showView(name);
    if (name === "practice") renderPractice();
    if (name === "progress") renderProgress();
  };
  window.addEventListener("hashchange", applyHash);
  applyHash();
}

function setupShare() {
  const url = location.href.split(/[?#]/)[0];
  document.querySelectorAll("[data-share]").forEach((link) => {
    const text = "JET Art & English — JAMB study app: countdown, practice questions, weekly mock and JAMB info.";
    link.href = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
    link.target = "_blank";
    link.rel = "noopener";
  });
}

function setupReset() {
  const btn = document.getElementById("resetProgress");
  if (!btn) return;
  btn.addEventListener("click", () => {
    if (!window.confirm("Clear all your saved answers, mock history and ticks on this phone?")) return;
    localStorage.removeItem(STORAGE.answers);
    localStorage.removeItem(STORAGE.mockHistory);
    localStorage.removeItem(STORAGE.marked);
    state.answers = {};
    state.mockHistory = [];
    state.marked = {};
    renderPractice();
    renderProgress();
  });
}

function setupServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const startMockBtn = document.getElementById("startMockBtn");
if (startMockBtn) startMockBtn.addEventListener("click", startMock);

renderHome();
renderPractice();
renderProgress();
renderJambInfo();
renderContactList();
setupRouter();
setupShare();
setupReset();
setupServiceWorker();

tickCountdown();
setInterval(tickCountdown, 1000);