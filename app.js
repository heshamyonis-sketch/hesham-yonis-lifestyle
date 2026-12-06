/* =========================================================
   Hesham Yonis Lifestyle — app
   كل الداتا بتتحفظ في localStorage على جهاز المستخدم.
   ========================================================= */
'use strict';

const STORE_KEY = 'hyl-v1';

const ROUTINE = [
  { id: 'fajr',   label: 'الفجر والصلوات',   part: 'am' },
  { id: 'water',  label: '٣ لتر مية',        part: 'am' },
  { id: 'sport',  label: 'رياضة ٣٠ دقيقة',   part: 'am' },
  { id: 'quran',  label: 'ورد القرآن',       part: 'am' },
  { id: 'review', label: 'مراجعة اليوم',     part: 'pm' },
  { id: 'sleep',  label: 'نوم قبل ١٢',       part: 'pm' },
  { id: 'learn',  label: 'تعلّم حاجة جديدة', part: 'pm' }
];

const CATS = [
  { id: 'sleep',    label: 'نوم',     color: '#22385A' },
  { id: 'work',     label: 'شغل',     color: '#5CA5DC' },
  { id: 'study',    label: 'دراسة',   color: '#8B93C7' },
  { id: 'family',   label: 'عائلة',   color: '#2E8B84' },
  { id: 'exercise', label: 'رياضة',   color: '#3E9B6B' },
  { id: 'free',     label: 'وقت حر',  color: '#D8C49A' }
];

const SECTIONS = [
  { key: 'home',   title: 'مساحتي',  icon: 'i-home',      color: '#6FA8DC', img: 0,
    desc: 'يومك كله: التساكات، الروتين، الصلوات، والأكل.' },
  { key: 'goals',  title: 'الأهداف', icon: 'i-target',    color: '#C8A24C', img: 1,
    desc: 'من هدف السنة للربع للشهر لصفحة النهارده.' },
  { key: 'month',  title: 'الشهر',   icon: 'i-calendar',  color: '#2F4A6E', img: 2,
    desc: 'كالندر الشهر: المهام والمواعيد وأهداف الشهر.' },
  { key: 'health', title: 'الصحة',   icon: 'i-heart',     color: '#1F8A80', img: 3,
    desc: 'الوزن، الجيم، ٣ لتر مية، و٧ ساعات نوم.' },
  { key: 'dev',    title: 'التطوير', icon: 'i-book',      color: '#5B5F94', img: 4,
    desc: 'الكورسات، المكتبة، والتعلّم المستمر.' },
  { key: 'work',   title: 'الشغل',   icon: 'i-briefcase', color: '#B08A34', img: 5,
    desc: 'صفحة لكل عميل: التساكات والمستحقات.' },
  { key: 'money',  title: 'الفلوس',  icon: 'i-wallet',    color: '#1F8A80', img: 6,
    desc: 'الدخل والمصاريف، و٪١٠ صدقة محسوبة.' },
  { key: 'log',    title: 'السجل',   icon: 'i-history',   color: '#B23B3B', img: 7,
    desc: 'سكور كل يوم: ارجع لأي يوم وقارن.' }
];

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const DOW_SHORT = ['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'];
const DOW_HEAD = ['س','ح','ن','ث','ر','خ','ج']; // السبت أول الأسبوع

/* ---------------- utils ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

function keyOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function parseKey(k) {
  const p = k.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}
const todayKey = () => keyOf(new Date());
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function weekStart(d) { // السبت بداية الأسبوع
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (x.getDay() + 1) % 7; // السبت=0
  return addDays(x, -diff);
}
function fmtDate(k, opts) {
  return new Intl.DateTimeFormat('ar-EG', opts || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parseKey(k));
}
function fmtTime(d) {
  return new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit' }).format(d);
}
function money(n) {
  return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' ج.م';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function icon(id, cls) { return '<svg class="ico ' + (cls || '') + '"><use href="#' + id + '"/></svg>'; }

/* ---------------- state ---------------- */
function blankState() {
  return {
    v: 1,
    name: 'هشام يونس',
    days: {},
    goals: [],
    events: [],
    learning: [],
    clients: [],
    money: [],
    pinned: [],
    log: [],
    settings: { waterGoal: 12, sleepGoal: 7, weightGoal: null, dayStart: '07:00' },
    timer: { running: false, startedAt: null, acc: 0, day: null },
    ui: { calMonth: null, monthMonth: null, paint: 'work', routinePart: 'am' }
  };
}

let S = blankState();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      S = Object.assign(blankState(), parsed);
      S.settings = Object.assign(blankState().settings, parsed.settings || {});
      S.ui = Object.assign(blankState().ui, parsed.ui || {});
      S.timer = Object.assign(blankState().timer, parsed.timer || {});
    }
  } catch (e) {
    console.warn('load failed', e);
  }
}
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
  } catch (e) {
    toast('مش قادر أحفظ الداتا — المساحة على الجهاز مليانة؟');
  }
  schedulePushSync();
}

function day(key) {
  const k = key || todayKey();
  if (!S.days[k]) {
    S.days[k] = { tasks: [], routine: {}, timeline: {}, water: 0, health: { weight: null, sleep: null, ex: null }, notes: [] };
  }
  const d = S.days[k];
  if (!d.tasks) d.tasks = [];
  if (!d.routine) d.routine = {};
  if (!d.timeline) d.timeline = {};
  if (!d.health) d.health = { weight: null, sleep: null, ex: null };
  if (!d.notes) d.notes = [];
  if (typeof d.water !== 'number') d.water = 0;
  return d;
}

function addLog(text) {
  S.log.unshift({ ts: Date.now(), text: text });
  if (S.log.length > 400) S.log.length = 400;
}

/* ---------------- scoring ---------------- */
function dayStats(d) {
  const rDone = ROUTINE.filter(r => d.routine[r.id]).length;
  const rTotal = ROUTINE.length;
  const tTotal = d.tasks.length;
  const tDone = d.tasks.filter(t => t.done).length;
  const rScore = (rDone / rTotal) * 100;
  const tScore = tTotal ? (tDone / tTotal) * 100 : null;
  const score = tScore === null ? Math.round(rScore) : Math.round(rScore * 0.4 + tScore * 0.6);
  return { rDone, rTotal, tTotal, tDone, score };
}

function hasActivity(d) {
  return d && (d.tasks.length > 0 || ROUTINE.some(r => d.routine[r.id]) || Object.keys(d.timeline).length > 0 || d.water > 0);
}

function weekData() {
  const start = weekStart(new Date());
  const out = [];
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(start, i));
    const d = S.days[k];
    out.push({ key: k, date: addDays(start, i), score: d ? dayStats(d).score : 0, active: hasActivity(d), isToday: k === todayKey() });
  }
  const active = out.filter(x => x.active);
  const avg = active.length ? Math.round(active.reduce((a, b) => a + b.score, 0) / active.length) : 0;
  return { days: out, score: avg, start };
}

function streak() {
  let n = 0;
  let k = todayKey();
  // لو النهاردة لسه صفر، ابدأ من إمبارح
  if (dayStats(day(k)).score < 60) k = keyOf(addDays(new Date(), -1));
  for (let i = 0; i < 400; i++) {
    const d = S.days[k];
    if (!d || dayStats(d).score < 60) break;
    n++;
    k = keyOf(addDays(parseKey(k), -1));
  }
  return n;
}

function goalPct(g) {
  if (!g.target) return 0;
  return clamp(Math.round((g.current / g.target) * 100), 0, 100);
}
function monthGoals() { return S.goals.filter(g => g.horizon === 'month'); }
function monthProgress() {
  const gs = monthGoals();
  if (!gs.length) return null;
  return Math.round(gs.reduce((a, g) => a + goalPct(g), 0) / gs.length);
}

/* ---------------- toast / modal ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

let modalOk = null;
function openModal(opts) {
  $('#modalTitle').textContent = opts.title || '';
  $('#modalBody').innerHTML = opts.body || '';
  $('#modalOk').textContent = opts.okLabel || 'حفظ';
  $('#modalCancel').textContent = opts.cancelLabel || 'إلغاء';
  modalOk = opts.onOk || null;
  $('#modal').hidden = false;
  const first = $('#modalBody input, #modalBody textarea');
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() { $('#modal').hidden = true; modalOk = null; }

/* ---------------- rings ---------------- */
function ringSVG(value, color, size) {
  const s = size || 64, r = (s / 2) - 5, c = 2 * Math.PI * r;
  const v = clamp(value, 0, 100);
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '">' +
    '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="#F1EADC" stroke-width="6"/>' +
    '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="6" ' +
    'stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - v / 100)) + '"/>' +
    '</svg><div class="ring-txt">' + ar(v) + '٪</div>';
}

/* =========================================================
   HEADER + CLOCK
   ========================================================= */
function renderHeader() {
  const now = new Date();
  $('#hDate').textContent = fmtDate(todayKey());
  $('#hTime').textContent = fmtTime(now);
  $('#bandDate').textContent = fmtDate(todayKey(), { weekday: 'long', day: 'numeric', month: 'long' });
  const ws = weekStart(now);
  const weekNo = Math.ceil((((ws - new Date(ws.getFullYear(), 0, 1)) / 86400000) + 1) / 7);
  $('#weekPill').textContent = 'الأسبوع ' + ar(weekNo) + ' من ' + MONTHS[ws.getMonth()];
  $('#bandStart').textContent = 'اليوم يبدأ ' + time12(S.settings.dayStart);

  const h = now.getHours();
  const greet = h < 12 ? 'صباح الخير' : (h < 18 ? 'مساء الخير' : 'مساء الخير');
  $('#ccGreet').textContent = greet + ' هشام';
  $('#ccTime').textContent = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit' }).format(now).replace(/\s?(ص|م)$/, '');
  $('#ccAmPm').textContent = h < 12 ? 'ص' : 'م';
  $('#ccDate').textContent = fmtDate(todayKey());
  $('#monthName').textContent = MONTHS[now.getMonth()] + ' ' + ar(now.getFullYear());
}

function time12(hhmm) {
  const p = String(hhmm || '07:00').split(':').map(Number);
  const h = p[0] % 12 === 0 ? 12 : p[0] % 12;
  return ar(h) + ':' + String(p[1] || 0).padStart(2, '0') + ' ' + (p[0] < 12 ? 'ص' : 'م');
}

/* =========================================================
   HOME
   ========================================================= */
function renderHome() {
  const k = todayKey();
  const d = day(k);
  const st = dayStats(d);
  const wk = weekData();
  const streakN = streak();
  const mp = monthProgress();

  $('#dayRing').innerHTML = ringSVG(st.score, '#6FA8DC');
  $('#dayScoreNum').textContent = ar(st.score);
  $('#dayScoreSub').textContent = ar(st.rDone) + ' روتين / ' + ar(st.tDone) + ' من ' + ar(st.tTotal) + ' تساكات';

  $('#weekRing').innerHTML = ringSVG(wk.score, '#C8A24C');
  $('#weekScoreNum').textContent = ar(wk.score);
  $('#weekPills').innerHTML = wk.days.map(x => '<i class="' + (x.score >= 60 ? 'on' : '') + '" title="' + DOW_SHORT[x.date.getDay()] + ' ' + ar(x.score) + '٪"></i>').join('');

  $('#streakNum').textContent = ar(streakN);
  $('#streakSub').textContent = streakN === 0 ? 'لسه محتاج يوم ٦٠٪' : (streakN === 1 ? 'يوم واحد ورا بعض' : ar(streakN) + ' أيام ورا بعض');

  $('#monthProgBar').style.width = (mp === null ? 0 : mp) + '%';
  $('#monthProgSub').textContent = mp === null
    ? 'لسه محتاج أهداف الشهر — ضيف من تبويب الأهداف'
    : ar(monthGoals().length) + ' أهداف · متوسط التقدّم ' + ar(mp) + '٪';

  const openTasks = d.tasks.filter(t => !t.done).length;
  $('#quickHint').textContent = d.tasks.length
    ? (openTasks ? ar(openTasks) + ' تسكات مفتوحة النهاردة' : 'كل تساكات النهاردة خلصت')
    : 'لسه مفيش تساكات النهاردة';

  renderSections();
  renderTimeline(d);
  renderRoutine(d);
  renderTasks(d);
  renderPinned();
  renderLastEdit();
  renderCalendar();
  renderStartDay(d);
  renderTimer();
  renderVoiceNotes();
  renderPrayer();
  renderAlerts();
}

function renderSections() {
  const k = todayKey();
  const d = day(k);
  const st = dayStats(d);
  const year = new Date().getFullYear();
  const pending = S.clients.reduce((a, c) => a + c.tasks.filter(t => !t.done && t.amount).reduce((x, t) => x + Number(t.amount || 0), 0), 0);
  const bal = moneyBalance();
  const subs = {
    home: d.tasks.length ? ar(st.tDone) + ' من ' + ar(st.tTotal) + ' النهارده' : 'ابدأ يومك من هنا',
    goals: S.goals.length ? ar(S.goals.length) + ' أهداف ' + ar(year) : 'لسه مفيش أهداف',
    month: monthProgress() === null ? 'خطة الشهر جاهزة' : 'تقدّم ' + ar(monthProgress()) + '٪',
    health: d.health.weight ? 'وزنك النهاردة ' + ar(d.health.weight) + ' كجم' : 'لسه محتاج الداتا',
    dev: S.learning.length ? ar(S.learning.length) + ' حاجات بتتعلّمها' : 'لسه محتاج الداتا',
    work: S.clients.length ? ar(S.clients.length) + ' عملاء · ' + money(pending) + ' مستحق' : 'لسه مفيش عملاء',
    money: S.money.length ? 'الرصيد ' + money(bal) : 'لسه محتاج الداتا',
    log: Object.keys(S.days).length ? ar(Object.keys(S.days).length) + ' يوم متسجل' : 'لسه مفيش أيام'
  };

  $('#sectionCards').innerHTML = SECTIONS.map((s, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    return '<article class="scard" data-go="' + s.key + '" style="--sc:' + s.color + '">' +
      '<div class="scard-img" style="background-position:' + (col * 100 / 3) + '% ' + (row * 100) + '%"></div>' +
      '<div class="scard-badge">' + icon(s.icon) + '</div>' +
      '<div class="scard-title">' + s.title + '</div>' +
      '<div class="scard-sub">' + subs[s.key] + '</div>' +
      '<div class="scard-desc">' + s.desc + '</div>' +
      '</article>';
  }).join('');
}

/* ---------------- timeline ---------------- */
function renderTimeline(d) {
  $('#chartTitle').textContent = fmtDate(todayKey(), { weekday: 'long', day: 'numeric', month: 'long' });
  $('#chartRange').textContent = '٢٤ ساعة · من ١٢ ص لـ ١٢ م';
  $('#palette').innerHTML = CATS.map(c =>
    '<button class="pchip' + (S.ui.paint === c.id ? ' is-on' : '') + '" data-paint="' + c.id + '"><i style="background:' + c.color + '"></i>' + c.label + '</button>'
  ).join('') + '<button class="pchip erase' + (S.ui.paint === 'erase' ? ' is-on' : '') + '" data-paint="erase">مسح</button>';

  let cells = '';
  for (let h = 0; h < 24; h++) {
    const c = CATS.find(x => x.id === d.timeline[h]);
    cells += '<div class="cell" data-h="' + h + '" title="' + ar(h) + ':00" style="background:' + (c ? c.color : 'transparent') + '"></div>';
  }
  $('#timeline').innerHTML = cells;
  let hours = $('#timeline').parentElement.querySelector('.tl-hours');
  if (!hours) {
    hours = document.createElement('div');
    hours.className = 'tl-hours';
    $('#timeline').parentElement.appendChild(hours);
  }
  let labels = '';
  for (let h = 0; h < 24; h++) labels += '<span>' + (h % 3 === 0 ? ard(String(h).padStart(2, '0')) : '') + '</span>';
  hours.innerHTML = labels;

  $('#tlLegend').innerHTML = CATS.map(c => '<b><i style="background:' + c.color + '"></i>' + c.label + '</b>').join('');

  const now = new Date();
  const frac = (now.getHours() * 60 + now.getMinutes()) / 1440;
  const nowEl = $('#tlNow');
  nowEl.classList.add('on');
  nowEl.style.left = (frac * 100) + '%';
  $('#tlNowLabel').textContent = 'دلوقتي ' + fmtTime(now);
}

/* ---------------- routine ---------------- */
function renderRoutine(d) {
  const part = S.ui.routinePart || 'am';
  $$('#routineTabs .rtab').forEach(b => b.classList.toggle('is-active', b.dataset.part === part));

  $('#waterNum').textContent = ar(d.water);
  $('#waterGoal').textContent = ar(S.settings.waterGoal);
  $('#waterVal').textContent = ar(d.water);
  const wp = clamp(Math.round(d.water / (S.settings.waterGoal || 12) * 100), 0, 100);
  const wb = $('#waterBar');
  if (wb) wb.style.width = wp + '%';

  const items = ROUTINE.filter(r => r.part === part);
  $('#routineList').innerHTML = items.map(r => {
    const on = !!d.routine[r.id];
    return '<li class="rt-item' + (on ? ' done' : '') + '" data-r="' + r.id + '">' +
      '<button class="check' + (on ? ' on' : '') + '">' + icon('i-check') + '</button>' +
      '<span>' + r.label + '</span></li>';
  }).join('');
}

/* ---------------- tasks ---------------- */
function renderTasks(d) {
  $('#tasksHint').textContent = d.tasks.length
    ? ar(d.tasks.filter(t => t.done).length) + ' خلصوا من ' + ar(d.tasks.length)
    : 'مفيش تساكات مكتوبة لليوم ده — اكتب تاسك تحت.';
  $('#taskList').innerHTML = d.tasks.map(t =>
    '<li class="task' + (t.done ? ' done' : '') + '" data-t="' + t.id + '">' +
    '<button class="check' + (t.done ? ' on' : '') + '">' + icon('i-check') + '</button>' +
    '<span class="task-t">' + esc(t.title) + (t.remindAt ? ' <span class="muted small">· ' + fmtTime(new Date('2000-01-01T' + t.remindAt)) + '</span>' : '') + '</span>' +
    '<button class="del" data-del="' + t.id + '" aria-label="حذف">' + icon('i-trash') + '</button></li>'
  ).join('');
}

/* ---------------- pinned + last edit ---------------- */
function renderPinned() {
  const body = $('#pinnedBody');
  if (!S.pinned.length) { body.innerHTML = 'لسه محتاج الداتا — مفيش حاجة مثبتة.'; return; }
  body.innerHTML = '<ul>' + S.pinned.map((p, i) =>
    '<li><span>' + esc(p) + '</span><button class="del" data-unpin="' + i + '" aria-label="شيل">×</button></li>'
  ).join('') + '</ul>';
}

function renderLastEdit() {
  const body = $('#lastEditBody');
  if (!S.log.length) { body.textContent = 'لسه محتاج الداتا — أي تعديل هيتسجل هنا.'; return; }
  body.innerHTML = '<ul>' + S.log.slice(0, 3).map(l =>
    '<li><span>' + esc(l.text) + '</span><time class="muted small">' + fmtTime(new Date(l.ts)) + '</time></li>'
  ).join('') + '</ul>';
}

/* ---------------- calendar (sidebar) ---------------- */
function renderCalendar() {
  const now = new Date();
  const base = S.ui.calMonth ? parseKey(S.ui.calMonth + '-01') : new Date(now.getFullYear(), now.getMonth(), 1);
  $('#calTitle').textContent = MONTHS[base.getMonth()] + ' ' + ar(base.getFullYear());
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const startPad = (first.getDay() + 1) % 7;
  const daysIn = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  let html = DOW_HEAD.map(d => '<div class="dow">' + d + '</div>').join('');
  for (let i = 0; i < startPad; i++) html += '<div></div>';
  for (let dayN = 1; dayN <= daysIn; dayN++) {
    const k = keyOf(new Date(base.getFullYear(), base.getMonth(), dayN));
    const dd = S.days[k];
    const cls = ['day'];
    if (k === todayKey()) cls.push('today');
    if (hasActivity(dd)) cls.push('has');
    html += '<div class="' + cls.join(' ') + '" data-day="' + k + '">' + ar(dayN) + '</div>';
  }
  $('#calGrid').innerHTML = html;
  const st = dayStats(day(todayKey()));
  $('#calFoot').textContent = 'النهارده · ' + ar(st.tTotal) + ' تساكات · ' + ar(st.rDone) + ' من ' + ar(st.rTotal) + ' روتين';
}

/* ---------------- sidebar start-of-day ---------------- */
function renderStartDay(d) {
  const items = [
    { c: '#6FA8DC', t: d.health.sleep ? 'نومت ' + ar(d.health.sleep) + ' ساعات' : 'نمت — لسه محتاج الداتا' },
    { c: '#C8A24C', t: d.routine.fajr ? 'الفجر ✓' : 'الفجر — لسه محتاج الداتا' },
    { c: '#1F8A80', t: 'النهارده · ' + ar(d.tasks.length) + ' تساكات · ' + ar(dayStats(d).rDone) + ' من ' + ar(ROUTINE.length) + ' روتين' }
  ];
  $('#sdList').innerHTML = items.map(i => '<li><i style="background:' + i.c + '"></i>' + i.t + '</li>').join('');
}

/* ---------------- timer ---------------- */
function timerMs() {
  const t = S.timer;
  if (t.day !== todayKey()) return 0;
  return (t.acc || 0) + (t.running && t.startedAt ? Date.now() - t.startedAt : 0);
}
function renderTimer() {
  const ms = timerMs();
  const s = Math.floor(ms / 1000);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  $('#timerFace').textContent = hh + ':' + mm + ':' + ss;
  const running = S.timer.running && S.timer.day === todayKey();
  $('#timerToggle').innerHTML = running ? icon('i-pause') + ' وقف' : icon('i-play') + ' شغّل';
}

/* =========================================================
   HELPERS
   ========================================================= */
const ard = v => String(v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

function moneyBalance() {
  return S.money.reduce((a, m) => a + (m.type === 'in' ? Number(m.amount) : -Number(m.amount)), 0);
}
function moneyTotals() {
  const income = S.money.filter(m => m.type === 'in').reduce((a, m) => a + Number(m.amount), 0);
  const expense = S.money.filter(m => m.type === 'out').reduce((a, m) => a + Number(m.amount), 0);
  return { income, expense, balance: income - expense, charity: income * 0.1 };
}
function last7() {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const dt = addDays(new Date(), -i);
    const k = keyOf(dt);
    out.push({ key: k, date: dt, d: S.days[k] || null });
  }
  return out;
}

/* =========================================================
   الأهداف
   ========================================================= */
function renderGoals() {
  const groups = [
    { h: 'year', label: 'أهداف السنة', cls: 'y' },
    { h: 'quarter', label: 'أهداف الربع', cls: 'q' },
    { h: 'month', label: 'أهداف الشهر', cls: '' }
  ];
  const host = $('#goalsList');
  if (!S.goals.length) {
    host.innerHTML = '<div class="card"><div class="empty">لسه مفيش أهداف. اكتب هدف فوق وحدد الهدف والوحدة (مثال: ١٢ مرة، ٢٠ كتاب، ٦٠ يوم).</div></div>';
    return;
  }
  host.innerHTML = groups.map(g => {
    const items = S.goals.filter(x => x.horizon === g.h);
    if (!items.length) return '';
    return '<h3 class="bh" style="margin-top:18px"><i></i>' + g.label + '</h3>' + items.map(goalCard).join('');
  }).join('');
}

function goalCard(g) {
  const p = goalPct(g);
  const tag = g.horizon === 'year' ? '<span class="goal-tag y">سنة</span>' : (g.horizon === 'quarter' ? '<span class="goal-tag q">ربع</span>' : '<span class="goal-tag">شهر</span>');
  return '<div class="goalcard" data-g="' + g.id + '">' +
    '<div class="goal-top"><div class="goal-title">' + esc(g.title) + '</div><div class="goal-acts">' + tag +
    '<button class="minibtn" data-gminus="' + g.id + '" aria-label="ناقص">' + icon('i-minus') + '</button>' +
    '<button class="minibtn" data-gplus="' + g.id + '" aria-label="زود">' + icon('i-plus') + '</button>' +
    '<button class="minibtn" data-gdel="' + g.id + '" aria-label="حذف">' + icon('i-trash') + '</button></div></div>' +
    '<div class="goal-bar"><i style="width:' + p + '%"></i></div>' +
    '<div class="goal-meta"><span>' + ar(g.current) + ' من ' + ar(g.target) + ' ' + esc(g.unit || '') + '</span><span>' + ar(p) + '٪</span></div>' +
    '</div>';
}

/* =========================================================
   الشهر
   ========================================================= */
function renderMonth() {
  const now = new Date();
  const base = S.ui.monthMonth ? parseKey(S.ui.monthMonth + '-01') : new Date(now.getFullYear(), now.getMonth(), 1);
  $('#monthTitle').textContent = MONTHS[base.getMonth()] + ' ' + ar(base.getFullYear());
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const startPad = (first.getDay() + 1) % 7;
  const daysIn = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  let html = DOW_HEAD.map(d => '<div class="dow">' + d + '</div>').join('');
  for (let i = 0; i < startPad; i++) html += '<div></div>';
  for (let n = 1; n <= daysIn; n++) {
    const k = keyOf(new Date(base.getFullYear(), base.getMonth(), n));
    const dd = S.days[k];
    const cls = ['day'];
    if (k === todayKey()) cls.push('today');
    if (hasActivity(dd)) cls.push('has');
    const ev = S.events.some(e => e.date === k);
    html += '<div class="' + cls.join(' ') + '" data-day="' + k + '" title="' + (dd ? ar(dayStats(dd).score) + '٪' : '') + '">' + ar(n) + (ev ? '<b style="color:#C8A24C">•</b>' : '') + '</div>';
  }
  $('#monthGrid').innerHTML = html;

  const mg = monthGoals();
  $('#monthGoalsMini').innerHTML = mg.length
    ? '<ul class="plainlist">' + mg.map(g => '<li><span>' + esc(g.title) + '</span><span class="tag">' + ar(goalPct(g)) + '٪</span></li>').join('') + '</ul>'
    : '<div class="empty">لسه مفيش أهداف للشهر.</div>';

  const evs = S.events.slice().sort((a, b) => a.date.localeCompare(b.date));
  $('#eventList').innerHTML = evs.length
    ? evs.map(e => '<li><span>' + esc(e.title) + '</span><span class="muted small">' + fmtDate(e.date, { day: 'numeric', month: 'long' }) + '</span>' +
      '<button class="del" data-evd="' + e.id + '" aria-label="حذف">' + icon('i-trash') + '</button></li>').join('')
    : '<li class="empty">مفيش مواعيد متسجلة.</li>';
}

/* =========================================================
   الصحة
   ========================================================= */
function renderHealth() {
  const d = day(todayKey());
  $('#hWeight').value = d.health.weight || '';
  $('#hSleep').value = d.health.sleep || '';
  $('#hEx').value = d.health.ex || '';
  $('#hWater').value = d.water || '';

  const week = last7();
  const weights = Object.keys(S.days).sort().map(k => ({ k, w: S.days[k].health && S.days[k].health.weight })).filter(x => x.w);
  const lastW = weights.length ? weights[weights.length - 1].w : null;
  const sleeps = week.map(x => (x.d && x.d.health.sleep) || 0).filter(Boolean);
  const avgSleep = sleeps.length ? (sleeps.reduce((a, b) => a + b, 0) / sleeps.length) : 0;
  const exTotal = week.reduce((a, x) => a + ((x.d && x.d.health.ex) || 0), 0);

  $('#healthStats').innerHTML =
    '<div class="stat"><span>الوزن الحالي</span><b>' + (lastW ? ar(lastW) + ' كجم' : '—') + '</b></div>' +
    '<div class="stat teal"><span>متوسط النوم (٧ أيام)</span><b>' + (avgSleep ? ar(avgSleep.toFixed(1)) + ' س' : '—') + '</b></div>' +
    '<div class="stat gold"><span>رياضة (٧ أيام)</span><b>' + ar(exTotal) + ' دقيقة</b></div>' +
    '<div class="stat"><span>مية النهاردة</span><b>' + ar(d.water) + ' / ' + ar(S.settings.waterGoal) + '</b></div>';

  const maxSleep = Math.max(8, ...week.map(x => (x.d && x.d.health.sleep) || 0));
  const maxEx = Math.max(60, ...week.map(x => (x.d && x.d.health.ex) || 0));
  $('#healthBars').innerHTML = week.map(x => {
    const sl = (x.d && x.d.health.sleep) || 0;
    const ex = (x.d && x.d.health.ex) || 0;
    return '<div class="barcol" title="' + fmtDate(x.key, { day: 'numeric', month: 'long' }) + '">' +
      '<div class="barval">' + (sl ? ar(sl) : '') + '</div>' +
      '<div class="barstack">' +
      '<div class="bar" style="height:' + (sl / maxSleep * 100) + '%"></div>' +
      '<div class="bar b2" style="height:' + (ex / maxEx * 100) + '%"></div>' +
      '</div><div class="barlab">' + DOW_SHORT[x.date.getDay()] + '</div></div>';
  }).join('');
}

/* =========================================================
   التطوير
   ========================================================= */
function renderDev() {
  const host = $('#devList');
  if (!S.learning.length) {
    host.innerHTML = '<div class="card"><div class="empty">لسه مفيش حاجة. ضيف كورس أو كتاب وحدد عدد الوحدات (فصول/دروس).</div></div>';
    return;
  }
  host.innerHTML = S.learning.map(it => {
    const p = it.total ? clamp(Math.round(it.done / it.total * 100), 0, 100) : 0;
    return '<div class="goalcard" data-d="' + it.id + '">' +
      '<div class="goal-top"><div class="goal-title">' + esc(it.title) + '</div><div class="goal-acts">' +
      '<span class="goal-tag q">' + esc(it.type) + '</span>' +
      '<button class="minibtn" data-dminus="' + it.id + '">' + icon('i-minus') + '</button>' +
      '<button class="minibtn" data-dplus="' + it.id + '">' + icon('i-plus') + '</button>' +
      '<button class="minibtn" data-ddel="' + it.id + '">' + icon('i-trash') + '</button></div></div>' +
      '<div class="goal-bar"><i style="width:' + p + '%"></i></div>' +
      '<div class="goal-meta"><span>' + ar(it.done) + ' من ' + ar(it.total) + '</span><span>' + ar(p) + '٪</span></div></div>';
  }).join('');
}

/* =========================================================
   الشغل
   ========================================================= */
function renderWork() {
  const openTasks = S.clients.reduce((a, c) => a + c.tasks.filter(t => !t.done).length, 0);
  const due = S.clients.reduce((a, c) => a + c.tasks.filter(t => !t.done && t.amount).reduce((x, t) => x + Number(t.amount || 0), 0), 0);
  const paid = S.clients.reduce((a, c) => a + c.tasks.filter(t => t.done && t.amount).reduce((x, t) => x + Number(t.amount || 0), 0), 0);
  $('#workStats').innerHTML =
    '<div class="stat"><span>عملاء</span><b>' + ar(S.clients.length) + '</b></div>' +
    '<div class="stat gold"><span>تساكات مفتوحة</span><b>' + ar(openTasks) + '</b></div>' +
    '<div class="stat red"><span>مستحقات</span><b>' + money(due) + '</b></div>' +
    '<div class="stat teal"><span>اتحصّل</span><b>' + money(paid) + '</b></div>';

  const host = $('#clientsList');
  if (!S.clients.length) {
    host.innerHTML = '<div class="card"><div class="empty">لسه مفيش عملاء. ضيف عميل وابدأ تساكاته ومستحقاته.</div></div>';
    return;
  }
  host.innerHTML = S.clients.map(c => {
    const cDue = c.tasks.filter(t => !t.done && t.amount).reduce((x, t) => x + Number(t.amount || 0), 0);
    return '<div class="clientcard" data-c="' + c.id + '">' +
      '<div class="client-head"><div class="client-name">' + esc(c.name) + '</div>' +
      '<div class="goal-acts"><span class="tag">' + (cDue ? money(cDue) + ' مستحق' : 'مفيش مستحقات') + '</span>' +
      '<button class="minibtn" data-cdel="' + c.id + '">' + icon('i-trash') + '</button></div></div>' +
      '<ul class="task-list">' + c.tasks.map(t =>
        '<li class="task' + (t.done ? ' done' : '') + '" data-ct="' + t.id + '" data-cid="' + c.id + '">' +
        '<button class="check' + (t.done ? ' on' : '') + '">' + icon('i-check') + '</button>' +
        '<span class="task-t">' + esc(t.title) + '</span>' +
        '<span class="muted small">' + (t.amount ? money(t.amount) : '') + '</span>' +
        '<button class="del" data-ctdel="' + t.id + '" data-cid="' + c.id + '">' + icon('i-trash') + '</button></li>').join('') +
      '</ul>' +
      '<form class="addtask tight" data-addct="' + c.id + '">' +
      '<button class="btn ghost sm" type="submit">أضف</button>' +
      '<input class="input" name="title" placeholder="تاسك للعميل" required>' +
      '<input class="input narrow" name="amount" type="number" min="0" step="1" placeholder="مبلغ">' +
      '</form></div>';
  }).join('');
}

/* =========================================================
   الفلوس
   ========================================================= */
function renderMoney() {
  const t = moneyTotals();
  $('#moneyStats').innerHTML =
    '<div class="stat teal"><span>الدخل</span><b>' + money(t.income) + '</b></div>' +
    '<div class="stat red"><span>المصاريف</span><b>' + money(t.expense) + '</b></div>' +
    '<div class="stat"><span>الرصيد</span><b>' + money(t.balance) + '</b></div>' +
    '<div class="stat gold"><span>الصدقة (١٠٪)</span><b>' + money(t.charity) + '</b></div>';

  const list = S.money.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.ts - a.ts);
  $('#moneyList').innerHTML = list.length ? list.map(m =>
    '<li><span><span class="tag ' + (m.type === 'in' ? 'in' : 'out') + '">' + (m.type === 'in' ? 'دخل' : 'مصروف') + '</span> ' +
    esc(m.note || m.cat || '') + '</span>' +
    '<span class="muted small">' + (m.date ? fmtDate(m.date, { day: 'numeric', month: 'short' }) : '') + '</span>' +
    '<span style="font-weight:800;color:' + (m.type === 'in' ? '#22795A' : '#A33') + '">' + money(m.amount) + '</span>' +
    '<button class="del" data-mdel="' + m.id + '">' + icon('i-trash') + '</button></li>'
  ).join('') : '<li class="empty">مفيش حركة مالية متسجلة.</li>';
}

/* =========================================================
   السجل
   ========================================================= */
function renderLog() {
  const keys = Object.keys(S.days).sort().reverse();
  const active = keys.filter(k => hasActivity(S.days[k]));
  const scores = active.map(k => dayStats(S.days[k]).score);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const best = scores.length ? Math.max(...scores) : 0;
  $('#logStats').innerHTML =
    '<div class="stat"><span>أيام متسجلة</span><b>' + ar(active.length) + '</b></div>' +
    '<div class="stat gold"><span>متوسط السكور</span><b>' + ar(avg) + '٪</b></div>' +
    '<div class="stat teal"><span>أحسن يوم</span><b>' + ar(best) + '٪</b></div>' +
    '<div class="stat"><span>السلسلة</span><b>' + ar(streak()) + ' أيام</b></div>';

  $('#scoreHistory').innerHTML = active.slice(0, 30).map(k => {
    const s = dayStats(S.days[k]).score;
    return '<li><span>' + fmtDate(k, { weekday: 'short', day: 'numeric', month: 'long' }) + '</span>' +
      '<span class="tag" style="background:' + (s >= 60 ? '#EAF6F1' : '#F7F2E8') + ';color:' + (s >= 60 ? '#22795A' : '#8A7B5E') + '">' + ar(s) + '٪</span></li>';
  }).join('') || '<li class="empty">لسه مفيش أيام متسجلة.</li>';

  renderVoiceAll();

  $('#logList').innerHTML = S.log.slice(0, 60).map(l =>
    '<li><time>' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(l.ts)) + '</time><span>' + esc(l.text) + '</span></li>'
  ).join('') || '<li class="empty">مفيش تعديلات لسه.</li>';
}

/* =========================================================
   VIEWS
   ========================================================= */
let currentView = 'home';
function showView(v) {
  currentView = v;
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.view === v));
  $$('.view').forEach(s => s.classList.toggle('is-active', s.id === 'view-' + v));
  renderView(v);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function renderView(v) {
  if (v === 'home') renderHome();
  else if (v === 'goals') renderGoals();
  else if (v === 'month') renderMonth();
  else if (v === 'health') renderHealth();
  else if (v === 'dev') renderDev();
  else if (v === 'work') renderWork();
  else if (v === 'money') renderMoney();
  else if (v === 'log') renderLog();
}

/* =========================================================
   ACTIONS
   ========================================================= */
function toggleRoutine(id) {
  const d = day();
  d.routine[id] = !d.routine[id];
  addLog((d.routine[id] ? 'خلصت ' : 'شلت ') + (ROUTINE.find(r => r.id === id) || {}).label);
  commit();
}
function addTask(title, remindAt) {
  title = String(title || '').trim();
  if (!title) return false;
  const d = day();
  d.tasks.push({ id: uid(), title: title, done: false, ts: Date.now(), remindAt: remindAt || null });
  addLog('تاسك جديد: ' + title);
  commit();
  return true;
}
function toggleTask(id) {
  const d = day();
  const t = d.tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  addLog((t.done ? 'خلصت: ' : 'رجّعت: ') + t.title);
  commit();
}
function delTask(id) {
  const d = day();
  const t = d.tasks.find(x => x.id === id);
  if (!t) return;
  d.tasks = d.tasks.filter(x => x.id !== id);
  addLog('حذفت تاسك: ' + t.title);
  commit();
}
function setWater(n) {
  const d = day();
  d.water = clamp(n, 0, 40);
  d.routine.water = d.water >= S.settings.waterGoal ? true : d.routine.water;
  if (d.water >= S.settings.waterGoal && !d.routine.water) d.routine.water = true;
  if (d.water < S.settings.waterGoal) d.routine.water = false;
  commit();
}
function paint(h) {
  const d = day();
  if (S.ui.paint === 'erase') delete d.timeline[h];
  else d.timeline[h] = S.ui.paint;
  save();
  const cell = $('#timeline .cell[data-h="' + h + '"]');
  if (cell) {
    const c = CATS.find(x => x.id === d.timeline[h]);
    cell.style.background = c ? c.color : 'transparent';
  }
}

function commit() { save(); renderView(currentView); }

/* =========================================================
   EXPORT / IMPORT
   ========================================================= */
function exportData() { return exportWithAudio(); }
function exportDataLegacy() {
  const payload = JSON.stringify(S, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hesham-yonis-lifestyle-' + todayKey() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('تم تنزيل الباك أب');
}
function importData(file) { return importWithAudio(file); }
function importDataLegacy(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const parsed = JSON.parse(fr.result);
      if (!parsed || typeof parsed !== 'object' || !parsed.days) throw new Error('bad file');
      S = Object.assign(blankState(), parsed);
      S.settings = Object.assign(blankState().settings, parsed.settings || {});
      S.ui = Object.assign(blankState().ui, parsed.ui || {});
      S.timer = Object.assign(blankState().timer, parsed.timer || {});
      save();
      renderView(currentView);
      toast('تم استرجاع الباك أب');
    } catch (e) {
      toast('الملف مش باك أب صالح');
    }
  };
  fr.readAsText(file);
}

/* =========================================================
   MODALS
   ========================================================= */
function quickNote() {
  openModal({
    title: 'ملاحظة سريعة',
    body: '<p class="muted small">بتتسجل مع يوم النهاردة في السجل.</p><textarea id="noteText" placeholder="اكتب أي حاجة على بالك..."></textarea>',
    okLabel: 'احفظ',
    onOk: () => {
      const v = ($('#noteText') || {}).value || '';
      if (!v.trim()) return;
      day().notes.push({ ts: Date.now(), text: v.trim() });
      addLog('ملاحظة: ' + v.trim().slice(0, 60));
      commit();
      toast('اتسجلت');
    }
  });
}

function startDay() {
  openModal({
    title: 'ابدأ يومك',
    body: '<p class="muted small">اكتب أهم ٣ حاجات النهاردة — كل سطر يبقى تاسك.</p>' +
      '<textarea id="startText" placeholder="١) ...&#10;٢) ...&#10;٣) ..."></textarea>',
    okLabel: 'ابدأ',
    onOk: () => {
      const raw = ($('#startText') || {}).value || '';
      const lines = raw.split('\n').map(s => s.replace(/^[٠-٩0-9)\-. ]+/, '').trim()).filter(Boolean);
      lines.forEach(l => addTask(l));
      if (lines.length) toast('اتضاف ' + ar(lines.length) + ' تسكات');
    }
  });
}

function dayModal(k) {
  const dd = S.days[k];
  const st = dd ? dayStats(dd) : { score: 0, tTotal: 0, tDone: 0, rDone: 0, rTotal: ROUTINE.length };
  const tasks = dd ? dd.tasks : [];
  openModal({
    title: fmtDate(k),
    body: '<div class="statrow" style="margin:0">' +
      '<div class="stat"><span>سكور اليوم</span><b>' + ar(st.score) + '٪</b></div>' +
      '<div class="stat"><span>تساكات</span><b>' + ar(st.tDone) + ' / ' + ar(st.tTotal) + '</b></div>' +
      '<div class="stat"><span>روتين</span><b>' + ar(st.rDone) + ' / ' + ar(st.rTotal) + '</b></div></div>' +
      (tasks.length ? '<ul class="task-list" style="margin-top:10px">' + tasks.map(t => '<li class="task' + (t.done ? ' done' : '') + '"><span class="task-t">' + esc(t.title) + '</span></li>').join('') + '</ul>' : '<p class="muted small">مفيش تساكات في اليوم ده.</p>'),
    okLabel: 'تمام',
    cancelLabel: 'اقفل',
    onOk: null
  });
}

/* =========================================================
   EVENTS
   ========================================================= */
function bindEvents() {
  // tabs + section cards
  document.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (tab) { showView(tab.dataset.view); return; }
    const go = e.target.closest('[data-go]');
    if (go) { showView(go.dataset.go); return; }
    const pin = e.target.closest('[data-paint]');
    if (pin) { S.ui.paint = pin.dataset.paint; save(); renderTimeline(day()); return; }
    const cell = e.target.closest('#timeline .cell');
    if (cell) { paint(Number(cell.dataset.h)); return; }
    const rtab = e.target.closest('.rtab');
    if (rtab) { S.ui.routinePart = rtab.dataset.part; save(); renderRoutine(day()); return; }
    const rt = e.target.closest('[data-r]');
    if (rt) { toggleRoutine(rt.dataset.r); return; }
    const task = e.target.closest('[data-t]');
    if (task && !e.target.closest('[data-del]')) { toggleTask(task.dataset.t); return; }
    const del = e.target.closest('[data-del]');
    if (del) { delTask(del.dataset.del); return; }
    const unpin = e.target.closest('[data-unpin]');
    if (unpin) { S.pinned.splice(Number(unpin.dataset.unpin), 1); addLog('شلت حاجة من المأثرة'); commit(); return; }
    const gplus = e.target.closest('[data-gplus]');
    if (gplus) { bumpGoal(gplus.dataset.gplus, 1); return; }
    const gminus = e.target.closest('[data-gminus]');
    if (gminus) { bumpGoal(gminus.dataset.gminus, -1); return; }
    const gdel = e.target.closest('[data-gdel]');
    if (gdel) { delGoal(gdel.dataset.gdel); return; }
    const dplus = e.target.closest('[data-dplus]');
    if (dplus) { bumpDev(dplus.dataset.dplus, 1); return; }
    const dminus = e.target.closest('[data-dminus]');
    if (dminus) { bumpDev(dminus.dataset.dminus, -1); return; }
    const ddel = e.target.closest('[data-ddel]');
    if (ddel) { S.learning = S.learning.filter(x => x.id !== ddel.dataset.ddel); addLog('حذفت من التطوير'); commit(); return; }
    const cdel = e.target.closest('[data-cdel]');
    if (cdel) { delClient(cdel.dataset.cdel); return; }
    const ct = e.target.closest('[data-ct]');
    if (ct && !e.target.closest('[data-ctdel]')) { toggleClientTask(ct.dataset.cid, ct.dataset.ct); return; }
    const ctdel = e.target.closest('[data-ctdel]');
    if (ctdel) { delClientTask(ctdel.dataset.cid, ctdel.dataset.ctdel); return; }
    const mdel = e.target.closest('[data-mdel]');
    if (mdel) { S.money = S.money.filter(x => x.id !== mdel.dataset.mdel); addLog('حذفت حركة مالية'); commit(); return; }
    const evd = e.target.closest('[data-evd]');
    if (evd) { S.events = S.events.filter(x => x.id !== evd.dataset.evd); addLog('حذفت موعد'); commit(); return; }
    const play = e.target.closest('[data-play]');
    if (play) { playNote(play.dataset.play, play); return; }
    const vdel = e.target.closest('[data-vdel]');
    if (vdel) { delNote(vdel.dataset.vdel); return; }
    const calday = e.target.closest('.cal-grid .day[data-day]');
    if (calday) { dayModal(calday.dataset.day); return; }
    if (e.target.closest('#noticeClose')) { $('#notice').style.display = 'none'; return; }
    if (e.target.closest('#clockBtn')) { toast(fmtDate(todayKey()) + ' — ' + fmtTime(new Date())); return; }
  });

  // drag painting
  let dragging = false;
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('#timeline .cell')) dragging = true;
  });
  document.addEventListener('pointerup', () => { if (dragging) { dragging = false; addLog('حدّثت رسمة اليوم'); commit(); } });
  document.addEventListener('pointermove', e => {
    if (!dragging) return;
    const cell = document.elementFromPoint(e.clientX, e.clientY);
    if (cell && cell.closest('#timeline') && cell.dataset.h !== undefined) paint(Number(cell.dataset.h));
  });

  // forms
  $('#addTaskForm').addEventListener('submit', e => {
    e.preventDefault();
    const tEl = $('#taskTime');
    const at = tEl ? tEl.value : '';
    if (addTask($('#taskInput').value, at)) { $('#taskInput').value = ''; if (tEl) tEl.value = ''; }
  });
  $('#pinForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#pinInput').value.trim();
    if (!v) return;
    S.pinned.push(v);
    $('#pinInput').value = '';
    addLog('ثبّت: ' + v);
    commit();
  });
  $('#goalForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#goalTitle').value.trim();
    const target = Number($('#goalTarget').value);
    if (!title || !target) return;
    S.goals.push({ id: uid(), title: title, horizon: $('#goalHorizon').value, target: target, current: 0, unit: $('#goalUnit').value.trim() || 'مرة', ts: Date.now() });
    addLog('هدف جديد: ' + title);
    e.target.reset();
    commit();
  });
  $('#healthForm').addEventListener('submit', e => {
    e.preventDefault();
    const d = day();
    d.health.weight = Number($('#hWeight').value) || null;
    d.health.sleep = Number($('#hSleep').value) || null;
    d.health.ex = Number($('#hEx').value) || null;
    if ($('#hWater').value !== '') setWater(Number($('#hWater').value));
    addLog('سجلت بيانات الصحة');
    commit();
    toast('اتسجل النهاردة');
  });
  $('#devForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#devTitle').value.trim();
    const total = Number($('#devTotal').value);
    if (!title || !total) return;
    S.learning.push({ id: uid(), title: title, type: $('#devType').value, total: total, done: 0, ts: Date.now() });
    addLog('ضفت للتطوير: ' + title);
    e.target.reset();
    commit();
  });
  $('#clientForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#clientName').value.trim();
    if (!name) return;
    S.clients.push({ id: uid(), name: name, tasks: [] });
    addLog('عميل جديد: ' + name);
    e.target.reset();
    commit();
  });
  $('#moneyForm').addEventListener('submit', e => {
    e.preventDefault();
    const amount = Number($('#mAmount').value);
    if (!amount) return;
    S.money.push({ id: uid(), type: $('#mType').value, amount: amount, cat: $('#mCat').value.trim(), note: $('#mNote').value.trim(), date: $('#mDate').value || todayKey(), ts: Date.now() });
    addLog((S.money[S.money.length - 1].type === 'in' ? 'دخل: ' : 'مصروف: ') + money(amount));
    e.target.reset();
    $('#mDate').value = todayKey();
    commit();
  });
  $('#eventForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#eventTitle').value.trim();
    const date = $('#eventDate').value;
    if (!title || !date) return;
    const timeEl = $('#eventTime');
    S.events.push({ id: uid(), title: title, date: date, time: timeEl ? timeEl.value : '' });
    addLog('موعد: ' + title);
    e.target.reset();
    commit();
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-addct]');
    if (!f) return;
    e.preventDefault();
    const cid = f.dataset.addct;
    const client = S.clients.find(c => c.id === cid);
    if (!client) return;
    const title = f.querySelector('[name="title"]').value.trim();
    const amount = Number(f.querySelector('[name="amount"]').value) || 0;
    if (!title) return;
    client.tasks.push({ id: uid(), title: title, done: false, amount: amount });
    addLog('تاسك لـ ' + client.name + ': ' + title);
    commit();
  });

  // water
  $('#waterPlus').addEventListener('click', () => setWater(day().water + 1));
  $('#waterMinus').addEventListener('click', () => setWater(day().water - 1));

  // timer
  $('#timerToggle').addEventListener('click', () => {
    const t = S.timer;
    if (t.day !== todayKey()) { S.timer = { running: false, startedAt: null, acc: 0, day: todayKey() }; }
    if (S.timer.running) {
      S.timer.acc = timerMs();
      S.timer.running = false;
      S.timer.startedAt = null;
      addLog('وقفت التايمر');
    } else {
      S.timer.running = true;
      S.timer.startedAt = Date.now();
      S.timer.day = todayKey();
    }
    save();
    renderTimer();
  });
  $('#timerReset').addEventListener('click', () => {
    S.timer = { running: false, startedAt: null, acc: 0, day: todayKey() };
    addLog('صفّرت التايمر');
    commit();
  });

  // calendar nav
  $('#calPrev').addEventListener('click', () => shiftCal(-1));
  $('#calNext').addEventListener('click', () => shiftCal(1));
  $('#mPrev').addEventListener('click', () => shiftMonth(-1));
  $('#mNext').addEventListener('click', () => shiftMonth(1));

  // quick actions
  $('#startDay').addEventListener('click', startDay);
  $('#quickRec').addEventListener('click', openRecorder);
  $('#voiceRecBtn').addEventListener('click', openRecorder);
  $('#sdPlay').addEventListener('click', openRecorder);
  $('#sdShare').addEventListener('click', quickNote);
  $('#newTaskTop').addEventListener('click', () => {
    showView('home');
    const el = $('#taskInput');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => el.focus(), 300);
  });

  // export / import
  const nb = $('#notifBtn'); if (nb) nb.addEventListener('click', enableNotifs);
  const cs = $('#citySel'); if (cs) cs.addEventListener('change', () => { S.settings.city = cs.value; save(); renderPrayer(); renderAlerts(); addLog('غيّرت مدينة مواقيت الصلاة'); });
  const pa = $('#prayerAlerts'); if (pa) pa.addEventListener('change', () => { S.settings.prayerAlerts = pa.checked; save(); renderAlerts(); });
  $('#exportBtn').addEventListener('click', exportData);
  $('#importBtn').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (f) importData(f);
    e.target.value = '';
  });

  // modal
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalCancel').addEventListener('click', closeModal);
  $('#modalOk').addEventListener('click', () => {
    const fn = modalOk;
    closeModal();
    if (fn) fn();
  });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

function shiftCal(dir) {
  const now = new Date();
  const base = S.ui.calMonth ? parseKey(S.ui.calMonth + '-01') : new Date(now.getFullYear(), now.getMonth(), 1);
  const next = new Date(base.getFullYear(), base.getMonth() + dir, 1);
  S.ui.calMonth = keyOf(next).slice(0, 7);
  save();
  renderCalendar();
}
function shiftMonth(dir) {
  const now = new Date();
  const base = S.ui.monthMonth ? parseKey(S.ui.monthMonth + '-01') : new Date(now.getFullYear(), now.getMonth(), 1);
  const next = new Date(base.getFullYear(), base.getMonth() + dir, 1);
  S.ui.monthMonth = keyOf(next).slice(0, 7);
  save();
  renderMonth();
}
function bumpGoal(id, delta) {
  const g = S.goals.find(x => x.id === id);
  if (!g) return;
  g.current = clamp(Number(g.current) + delta, 0, g.target);
  addLog((delta > 0 ? 'تقدم في ' : 'تراجع في ') + g.title + ' (' + ar(g.current) + '/' + ar(g.target) + ')');
  commit();
}
function delGoal(id) {
  const g = S.goals.find(x => x.id === id);
  S.goals = S.goals.filter(x => x.id !== id);
  addLog('حذفت هدف: ' + (g ? g.title : ''));
  commit();
}
function bumpDev(id, delta) {
  const it = S.learning.find(x => x.id === id);
  if (!it) return;
  it.done = clamp(Number(it.done) + delta, 0, it.total);
  addLog('تقدم في ' + it.title);
  commit();
}
function delClient(id) {
  S.clients = S.clients.filter(c => c.id !== id);
  addLog('حذفت عميل');
  commit();
}
function toggleClientTask(cid, tid) {
  const c = S.clients.find(x => x.id === cid);
  if (!c) return;
  const t = c.tasks.find(x => x.id === tid);
  if (!t) return;
  t.done = !t.done;
  addLog((t.done ? 'خلصت: ' : 'رجّعت: ') + t.title);
  commit();
}
function delClientTask(cid, tid) {
  const c = S.clients.find(x => x.id === cid);
  if (!c) return;
  c.tasks = c.tasks.filter(x => x.id !== tid);
  addLog('حذفت تاسك عميل');
  commit();
}

/* =========================================================
   INIT
   ========================================================= */
function tick() {
  renderHeader();
  if (currentView === 'home') {
    renderTimer();
    const now = new Date();
    const frac = (now.getHours() * 60 + now.getMinutes()) / 1440;
    const el = $('#tlNow');
    if (el) { el.style.left = (frac * 100) + '%'; $('#tlNowLabel').textContent = 'دلوقتي ' + fmtTime(now); }
  }
}

function init() {
  load();
  if (!S.timer.day) S.timer.day = todayKey();
  bindEvents();
  $('#mDate').value = todayKey();
  $('#eventDate').value = todayKey();
  renderHeader();
  renderHome();
  loadAudio();
  setInterval(tick, 20000);
  setInterval(checkReminders, 20000);
  setTimeout(checkReminders, 3000);
  setTimeout(() => { pushSync(false); }, 6000);
  setInterval(() => {
    if (S.timer.running && currentView === 'home') renderTimer();
    const cd = $('#prayerCountdown');
    if (cd) { const nx = nextPrayer(); cd.textContent = 'باقي ' + countdownText(nx.at - new Date()); }
  }, 1000);

  // PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    const r = await deferred.userChoice;
    if (r && r.outcome === 'accepted') $('#installBtn').hidden = true;
    deferred = null;
  });
  window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; });
}

document.addEventListener('DOMContentLoaded', init);

/* =========================================================
   التسجيلات الصوتية — MediaRecorder + IndexedDB
   ========================================================= */
let AUDIO = [];          // metadata only
let _db = null;
const REC = { mr: null, stream: null, chunks: [], startedAt: 0, timer: null, active: false };
let CURRENT_AUDIO = null;
let CURRENT_BTN = null;

function idb() {
  if (_db) return Promise.resolve(_db);
  return new Promise((res, rej) => {
    if (!('indexedDB' in window)) { rej(new Error('no idb')); return; }
    const req = indexedDB.open('hyl-audio', 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('notes')) d.createObjectStore('notes', { keyPath: 'id' });
    };
    req.onsuccess = () => { _db = req.result; res(_db); };
    req.onerror = () => rej(req.error);
  });
}
function idbPut(note) {
  return idb().then(db => new Promise((res, rej) => {
    const tx = db.transaction('notes', 'readwrite');
    tx.objectStore('notes').put(note);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  }));
}
function idbGet(id) {
  return idb().then(db => new Promise(res => {
    const tx = db.transaction('notes', 'readonly');
    const rq = tx.objectStore('notes').get(id);
    rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null);
  }));
}
function idbAll() {
  return idb().then(db => new Promise(res => {
    const tx = db.transaction('notes', 'readonly');
    const rq = tx.objectStore('notes').getAll();
    rq.onsuccess = () => res(rq.result || []); rq.onerror = () => res([]);
  })).catch(() => []);
}
function idbDel(id) {
  return idb().then(db => new Promise((res, rej) => {
    const tx = db.transaction('notes', 'readwrite');
    tx.objectStore('notes').delete(id);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  }));
}

function loadAudio() {
  return idbAll().then(all => {
    AUDIO = all.map(n => ({ id: n.id, dayKey: n.dayKey, ts: n.ts, duration: n.duration, title: n.title, mime: n.mime, size: n.size }))
      .sort((a, b) => b.ts - a.ts);
    renderView(currentView);
  }).catch(() => { AUDIO = []; });
}

function durLabel(s) {
  s = Math.max(0, Math.round(s || 0));
  const m = Math.floor(s / 60), r = s % 60;
  return ard(String(m).padStart(2, '0')) + ':' + ard(String(r).padStart(2, '0'));
}
function bytesLabel(b) {
  if (!b) return '';
  return b > 1048576 ? ar((b / 1048576).toFixed(1)) + ' م.ب' : ar(Math.round(b / 1024)) + ' ك.ب';
}

/* ---------- recorder ---------- */
function openRecorder() {
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    openModal({
      title: 'تسجيل صوتي',
      body: '<p>المتصفح ده مش بيدعم التسجيل الصوتي. جرّب Chrome أو Safari على الموبايل.</p>',
      okLabel: 'تمام', cancelLabel: 'اقفل', onOk: null
    });
    return;
  }
  openModal({
    title: 'تسجيل صوتي',
    body:
      '<div class="recwrap">' +
        '<button class="recbtn" id="recBtn" aria-label="ابدأ أو أوقف التسجيل"><i></i></button>' +
        '<div class="rectime" id="recTime">00:00</div>' +
        '<div class="recstatus" id="recStatus">دوس الدايرة الحمرا وابدأ التسجيل</div>' +
        '<input class="input" id="recTitle" placeholder="عنوان التسجيل (اختياري)" autocomplete="off">' +
      '</div>',
    okLabel: 'خلاص',
    cancelLabel: 'اقفل',
    onOk: null
  });
  $('#recBtn').addEventListener('click', () => { REC.active ? stopRec(true) : startRec(); });
  $('#modal').addEventListener('click', closeGuard, true);
}

function closeGuard(e) {
  if (e.target && (e.target.id === 'modalClose' || e.target.id === 'modalCancel' || e.target.id === 'modal')) {
    if (REC.active) stopRec(true);
  }
}

async function startRec() {
  const btn = $('#recBtn'), status = $('#recStatus');
  status.classList.remove('err');
  status.textContent = 'بستأذن المايك...';
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    status.classList.add('err');
    status.textContent = denied
      ? 'المتصفح مش سامح بالميكروفون. افتح إعدادات الموقع (علامة القفل جنب العنوان) واسمح بالميكروفون، وبعدين جرّب تاني.'
      : 'مش قادر أفتح الميكروفون على الجهاز ده. اتأكد إن مفيش تطبيق تاني شغال عليه.';
    btn.disabled = true;
    return;
  }
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  const mime = types.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } });
  try {
    REC.mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  } catch (e) {
    REC.mr = new MediaRecorder(stream);
  }
  REC.stream = stream;
  REC.chunks = [];
  REC.mr.ondataavailable = e => { if (e.data && e.data.size) REC.chunks.push(e.data); };
  REC.mr.start(500);
  REC.startedAt = Date.now();
  REC.active = true;
  btn.classList.add('recording');
  status.textContent = 'بسجّل... دوس توقف';
  REC.timer = setInterval(() => {
    const el = $('#recTime');
    if (el) el.textContent = durLabel((Date.now() - REC.startedAt) / 1000);
  }, 200);
}

function stopRec(shouldSave) {
  if (!REC.mr) return;
  const mr = REC.mr;
  const duration = Math.round((Date.now() - REC.startedAt) / 1000);
  const titleEl = $('#recTitle');
  const title = titleEl ? titleEl.value.trim() : '';
  REC.active = false;
  clearInterval(REC.timer);
  const btn = $('#recBtn');
  if (btn) { btn.classList.remove('recording'); btn.disabled = true; }
  const status = $('#recStatus');
  if (status) { status.classList.remove('err'); status.textContent = 'بحفظ التسجيل...'; }

  mr.onstop = async () => {
    const blob = new Blob(REC.chunks, { type: mr.mimeType || 'audio/webm' });
    if (REC.stream) REC.stream.getTracks().forEach(t => t.stop());
    REC.mr = null; REC.stream = null; REC.chunks = [];
    if (shouldSave && blob.size > 0) {
      await saveNote(blob, duration, title);
    } else {
      toast('التسجيل اتلغى');
    }
    if (status) status.textContent = 'تم';
    if (btn) btn.disabled = false;
  };
  try { mr.stop(); } catch (e) {}
}

async function saveNote(blob, duration, title) {
  const note = {
    id: uid(), dayKey: todayKey(), ts: Date.now(), duration: duration,
    title: title || ('تسجيل ' + fmtTime(new Date())),
    mime: blob.type || 'audio/webm', size: blob.size, blob: blob
  };
  try {
    await idbPut(note);
  } catch (e) {
    toast('مش قادر أحفظ التسجيل على الجهاز');
    return;
  }
  AUDIO.unshift({ id: note.id, dayKey: note.dayKey, ts: note.ts, duration: note.duration, title: note.title, mime: note.mime, size: note.size });
  day().notes.push({ ts: note.ts, text: 'تسجيل صوتي: ' + note.title, audioId: note.id });
  addLog('تسجيل صوتي: ' + note.title + ' (' + durLabel(duration) + ')');
  save();
  renderView(currentView);
  toast('اتحفظ التسجيل — ' + durLabel(duration));
}

/* ---------- playback ---------- */
async function playNote(id, btn) {
  if (CURRENT_AUDIO) { CURRENT_AUDIO.pause(); CURRENT_AUDIO = null; }
  if (CURRENT_BTN) { CURRENT_BTN.innerHTML = icon('i-play'); CURRENT_BTN.classList.remove('playing'); CURRENT_BTN = null; }
  if (btn && btn.dataset.playingId === id) { btn.dataset.playingId = ''; return; }
  const note = await idbGet(id);
  if (!note || !note.blob) { toast('التسجيل مش موجود على الجهاز'); return; }
  const url = URL.createObjectURL(note.blob);
  const audio = new Audio(url);
  CURRENT_AUDIO = audio;
  CURRENT_BTN = btn || null;
  if (btn) { btn.innerHTML = icon('i-pause'); btn.classList.add('playing'); btn.dataset.playingId = id; }
  audio.onended = () => {
    URL.revokeObjectURL(url);
    if (CURRENT_BTN) { CURRENT_BTN.innerHTML = icon('i-play'); CURRENT_BTN.classList.remove('playing'); CURRENT_BTN.dataset.playingId = ''; }
    CURRENT_AUDIO = null; CURRENT_BTN = null;
  };
  try { await audio.play(); } catch (e) { toast('مش قادر أشغّل التسجيل'); }
}

function delNote(id) {
  const n = AUDIO.find(x => x.id === id);
  openModal({
    title: 'تحذف التسجيل؟',
    body: '<p>' + esc(n ? n.title : '') + '</p><p class="muted small">مش هينفع نرجّعه بعد الحذف.</p>',
    okLabel: 'احذف', cancelLabel: 'سيبها',
    onOk: async () => {
      try { await idbDel(id); } catch (e) {}
      AUDIO = AUDIO.filter(x => x.id !== id);
      addLog('حذفت تسجيل صوتي: ' + (n ? n.title : ''));
      save();
      renderView(currentView);
      toast('اتحذف');
    }
  });
}

/* ---------- render ---------- */
function voiceRow(n) {
  return '<li class="voiceitem">' +
    '<button class="playbtn" data-play="' + n.id + '" aria-label="تشغيل">' + icon('i-play') + '</button>' +
    '<div class="vinfo"><div class="vtitle">' + esc(n.title) + '</div>' +
    '<div class="vmeta">' + durLabel(n.duration) + ' · ' + fmtDate(n.dayKey, { day: 'numeric', month: 'long' }) + (n.size ? ' · ' + bytesLabel(n.size) : '') + '</div></div>' +
    '<button class="del" data-vdel="' + n.id + '" aria-label="حذف">' + icon('i-trash') + '</button></li>';
}
function renderVoiceNotes() {
  const host = $('#voiceList');
  if (!host) return;
  const today = AUDIO.filter(n => n.dayKey === todayKey());
  $('#voiceHint').textContent = today.length
    ? ar(today.length) + ' تسجيلات النهاردة · كلها محفوظة على الجهاز'
    : 'مفيش تسجيلات لسه — دوس سجّل صوتك.';
  host.innerHTML = today.map(voiceRow).join('');
}
function renderVoiceAll() {
  const host = $('#voiceListAll');
  if (!host) return;
  host.innerHTML = AUDIO.length ? AUDIO.map(voiceRow).join('') : '<li class="empty">مفيش تسجيلات صوتية محفوظة.</li>';
}

/* ---------- export / import with audio ---------- */
function blobToDataURL(blob) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result));
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(blob);
  });
}
function dataURLToBlob(dataUrl) {
  const parts = String(dataUrl).split(',');
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'audio/webm';
  const bin = atob(parts[1] || '');
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
async function exportWithAudio() {
  const all = await idbAll();
  const audioNotes = [];
  for (const n of all) {
    if (!n.blob) continue;
    audioNotes.push({ id: n.id, dayKey: n.dayKey, ts: n.ts, duration: n.duration, title: n.title, mime: n.mime, size: n.size, data: await blobToDataURL(n.blob) });
  }
  const payload = JSON.stringify(Object.assign({}, S, { audioNotes: audioNotes }), null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hesham-yonis-lifestyle-' + todayKey() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('الباك أب اتنزّل — فيه ' + ar(audioNotes.length) + ' تسجيل صوتي');
}
async function importWithAudio(file) {
  const text = await new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result));
    fr.onerror = () => rej(fr.error);
    fr.readAsText(file);
  });
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { toast('الملف مش JSON صالح'); return; }
  if (!parsed || typeof parsed !== 'object' || !parsed.days) { toast('الملف مش باك أب صالح'); return; }
  const audioNotes = parsed.audioNotes || [];
  delete parsed.audioNotes;
  S = Object.assign(blankState(), parsed);
  S.settings = Object.assign(blankState().settings, parsed.settings || {});
  S.ui = Object.assign(blankState().ui, parsed.ui || {});
  S.timer = Object.assign(blankState().timer, parsed.timer || {});
  save();
  let restored = 0;
  for (const n of audioNotes) {
    try {
      const blob = dataURLToBlob(n.data);
      await idbPut({ id: n.id || uid(), dayKey: n.dayKey, ts: n.ts, duration: n.duration, title: n.title, mime: n.mime || blob.type, size: blob.size, blob: blob });
      restored++;
    } catch (e) {}
  }
  await loadAudio();
  renderView(currentView);
  toast('تم استرجاع الباك أب' + (restored ? ' — ' + ar(restored) + ' تسجيل صوتي' : ''));
}

/* =========================================================
   مواقيت الصلاة — حساب محلي (بدون إنترنت)
   طريقة الهيئة المصرية العامة للمساحة: الفجر ١٩.٥°، العشاء ١٧.٥°
   ========================================================= */
const PRAYER_CITIES = [
  { id: 'giza',      name: 'الجيزة',      lat: 30.0131, lon: 31.2089 },
  { id: 'cairo',     name: 'القاهرة',     lat: 30.0444, lon: 31.2357 },
  { id: 'alex',      name: 'الإسكندرية',  lat: 31.2001, lon: 29.9187 },
  { id: 'tanta',     name: 'طنطا',        lat: 30.7865, lon: 31.0004 },
  { id: 'mansoura',  name: 'المنصورة',    lat: 31.0409, lon: 31.3785 },
  { id: 'portsaid',  name: 'بورسعيد',     lat: 31.2653, lon: 32.3019 },
  { id: 'asyut',     name: 'أسيوط',       lat: 27.1809, lon: 31.1837 },
  { id: 'luxor',     name: 'الأقصر',      lat: 25.6872, lon: 32.6396 },
  { id: 'aswan',     name: 'أسوان',       lat: 24.0889, lon: 32.8998 },
  { id: 'hurghada',  name: 'الغردقة',     lat: 27.2579, lon: 33.8116 }
];
const PRAYER_NAMES = [
  { key: 'fajr',    label: 'الفجر' },
  { key: 'sunrise', label: 'الشروق' },
  { key: 'dhuhr',   label: 'الظهر' },
  { key: 'asr',     label: 'العصر' },
  { key: 'maghrib', label: 'المغرب' },
  { key: 'isha',    label: 'العشاء' }
];

const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const fixAngle = a => ((a % 360) + 360) % 360;
const fixHour = a => ((a % 24) + 24) % 24;
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

function julianDay(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function prayerTimes(date, lat, lon) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const tz = -date.getTimezoneOffset() / 60;
  const jd = julianDay(y, m, d) - lon / (15 * 24);
  const dd = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * dd);
  const q = fixAngle(280.459 + 0.98564736 * dd);
  const L = fixAngle(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)));
  const e = 23.439 - 0.00000036 * dd;
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const eqt = q / 15 - fixHour(RA);
  const dhuhr = fixHour(12 + tz - lon / 15 - eqt);

  const hourAngle = alt => {
    const cosH = (-Math.sin(rad(alt)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
      (Math.cos(rad(lat)) * Math.cos(rad(decl)));
    return deg(Math.acos(clampN(cosH, -1, 1))) / 15;
  };
  const asrAlt = deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl))))));
  const asrCos = (Math.sin(rad(asrAlt)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
    (Math.cos(rad(lat)) * Math.cos(rad(decl)));

  const hours = {
    fajr: dhuhr - hourAngle(19.5),
    sunrise: dhuhr - hourAngle(0.833),
    dhuhr: dhuhr,
    asr: dhuhr + deg(Math.acos(clampN(asrCos, -1, 1))) / 15,
    maghrib: dhuhr + hourAngle(0.833),
    isha: dhuhr + hourAngle(17.5)
  };
  const out = {};
  Object.keys(hours).forEach(k => {
    const h = fixHour(hours[k]);
    const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    dt.setSeconds(Math.round(h * 3600));
    out[k] = dt;
  });
  return out;
}

function prayerCity() {
  const id = S.settings.city || 'giza';
  return PRAYER_CITIES.find(c => c.id === id) || PRAYER_CITIES[0];
}
function todayPrayers() {
  const c = prayerCity();
  return prayerTimes(new Date(), c.lat, c.lon);
}
function nextPrayer() {
  const t = todayPrayers();
  const now = new Date();
  for (const p of PRAYER_NAMES) {
    if (t[p.key] > now) return { key: p.key, label: p.label, at: t[p.key], today: true };
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tt = prayerTimes(tomorrow, prayerCity().lat, prayerCity().lon);
  return { key: 'fajr', label: 'الفجر', at: tt.fajr, today: false };
}
function countdownText(ms) {
  if (ms < 0) ms = 0;
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return (h ? ar(h) + ' س ' : '') + ar(m) + ' د ' + ar(s) + ' ث';
}

/* ---------- render ---------- */
function renderPrayer() {
  const host = $('#prayerStrip');
  if (!host) return;
  const t = todayPrayers();
  const now = new Date();
  const nx = nextPrayer();

  $('#nextPrayer').textContent = nx.label + ' · ' + fmtTime(nx.at);
  $('#prayerCountdown').textContent = 'باقي ' + countdownText(nx.at - now);

  host.innerHTML = PRAYER_NAMES.map(p => {
    const isNext = p.key === nx.key && nx.today;
    const isPast = t[p.key] < now;
    return '<div class="pchip-p' + (isNext ? ' is-next' : '') + (isPast && !isNext ? ' is-past' : '') + '">' +
      '<b>' + p.label + '</b><span>' + fmtTime(t[p.key]) + '</span></div>';
  }).join('');

  const citySel = $('#citySel');
  if (citySel && !citySel.options.length) {
    citySel.innerHTML = PRAYER_CITIES.map(c => '<option value="' + c.id + '">' + c.name + '</option>').join('');
  }
  if (citySel) citySel.value = prayerCity().id;

  const btn = $('#notifBtn');
  if (btn) {
    const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    btn.textContent = perm === 'granted' ? 'التنبيهات مفعّلة' : (perm === 'denied' ? 'التنبيهات مقفولة من المتصفح' : 'فعّل التنبيهات');
    btn.classList.toggle('ok', perm === 'granted');
  }
  const chk = $('#prayerAlerts');
  if (chk) chk.checked = S.settings.prayerAlerts !== false;
}

function upcomingAlerts() {
  const out = [];
  const now = new Date();
  const t = todayPrayers();
  if (S.settings.prayerAlerts !== false) {
    PRAYER_NAMES.filter(p => p.key !== 'sunrise').forEach(p => {
      if (t[p.key] > now) out.push({ at: t[p.key], label: p.label, type: 'prayer', key: 'prayer-' + p.key });
    });
  }
  const d = day();
  d.tasks.filter(x => !x.done && x.remindAt).forEach(x => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const hm = x.remindAt.split(':').map(Number);
    at.setHours(hm[0], hm[1], 0, 0);
    out.push({ at: at, label: x.title, type: 'task', key: 'task-' + x.id });
  });
  S.events.filter(ev => ev.time).forEach(ev => {
    const at = new Date(ev.date + 'T00:00:00');
    const hm = ev.time.split(':').map(Number);
    at.setHours(hm[0], hm[1], 0, 0);
    if (at > now) out.push({ at: at, label: ev.title, type: 'event', key: 'event-' + ev.id });
  });
  return out.sort((a, b) => a.at - b.at);
}

function renderAlerts() {
  const host = $('#alertList');
  if (!host) return;
  const list = upcomingAlerts().slice(0, 6);
  host.innerHTML = list.length ? list.map(a =>
    '<li><span><span class="tag ' + a.type + '">' + (a.type === 'prayer' ? 'صلاة' : (a.type === 'task' ? 'تاسك' : 'موعد')) + '</span> ' + esc(a.label) + '</span>' +
    '<span class="muted small">' + fmtTime(a.at) + '</span></li>'
  ).join('') : '<li class="empty">مفيش تنبيهات جاية.</li>';
}

/* =========================================================
   Push خلفي — تنبيهات توصل والتطبيق مقفول
   الاشتراك والتذكيرات بتتخزن في Cloudflare Worker (KV)،
   وكرون هناك بيبعت الصلاة والتذكيرات في وقتها.
   ========================================================= */
const PUSH_WORKER = 'https://hesham-lifestyle-push.pages.dev';
const PUSH_VAPID = 'BCEi3RfhOAppU5xpxT8dhj_FSfyL7-xdRki7377kElZ5PvsZHQnmNqbouq_JIsoCXmaHASzgY81a0Vv_YlvQb4o';

function pushReady() {
  return !!PUSH_WORKER && ('serviceWorker' in navigator) && ('PushManager' in window) && canNotify();
}
function urlB64ToUint8(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const s2 = (base64 + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(s2);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
async function pushSubscription(create) {
  if (!pushReady()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub && create) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8(PUSH_VAPID)
      });
    }
    return sub;
  } catch (e) {
    return null;
  }
}
function pushReminders() {
  return upcomingAlerts()
    .filter(a => a.type !== 'prayer' && a.at.getTime() > Date.now())
    .slice(0, 40)
    .map(a => ({
      at: a.at.toISOString(),
      title: a.label,
      body: (a.type === 'task' ? 'تاسك' : 'موعد') + ' · ' + fmtTime(a.at),
      tag: a.key + '-' + a.at.getTime()
    }));
}
async function pushSync(create) {
  const sub = await pushSubscription(create);
  if (!sub) { S.settings.pushOn = false; return false; }
  const c = prayerCity();
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Africa/Cairo';
  const payload = {
    subscription: sub.toJSON ? sub.toJSON() : sub,
    settings: { city: c.name, tz: tz, lat: c.lat, lon: c.lon, prayers: S.settings.prayerAlerts !== false },
    reminders: pushReminders()
  };
  try {
    const res = await fetch(PUSH_WORKER + '/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    S.settings.pushOn = !!(res.ok && data && data.ok);
  } catch (e) {
    S.settings.pushOn = false;
  }
  return S.settings.pushOn;
}
let pushSyncTimer = null;
function schedulePushSync() {
  if (!pushReady()) return;
  clearTimeout(pushSyncTimer);
  pushSyncTimer = setTimeout(() => { pushSync(false); }, 4000);
}

/* ---------- notifications ---------- */
function appIconURL() {
  const link = document.querySelector('link[rel="apple-touch-icon"]');
  return link ? link.href : '';
}
function canNotify() {
  return ('Notification' in window) && Notification.permission === 'granted';
}
function showNotif(title, body) {
  if (!canNotify()) return false;
  const opts = { body: body, dir: 'rtl', lang: 'ar', tag: title + '|' + body, icon: appIconURL(), badge: appIconURL() };
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(reg => {
        if (reg && reg.showNotification) reg.showNotification(title, opts);
        else new Notification(title, opts);
      }).catch(() => { try { new Notification(title, opts); } catch (e) {} });
    } else {
      new Notification(title, opts);
    }
    return true;
  } catch (e) { return false; }
}
async function enableNotifs() {
  if (!('Notification' in window)) { toast('المتصفح ده مش بيدعم التنبيهات'); return; }
  if (Notification.permission === 'denied') {
    toast('التنبيهات مقفولة من إعدادات المتصفح — افتحها من هناك');
    return;
  }
  const perm = await Notification.requestPermission();
  S.settings.notif = perm === 'granted';
  save();
  renderPrayer();
  if (perm === 'granted') {
    showNotif('التنبيهات شغالة', 'هنبهك على الصلوات والتساكات والمواعيد.');
    const pushed = await pushSync(true);
    toast(pushed ? 'تمام — التنبيهات هتوصل حتى لو التطبيق مقفول' : 'تمام — التنبيهات اتفعّلت');
  } else {
    toast('من غير إذن التنبيهات مش هتشتغل');
  }
}

function checkReminders() {
  if (!canNotify() || S.settings.notif === false) return;
  const now = Date.now();
  if (!S.fired) S.fired = {};
  const due = upcomingAlerts().filter(a => a.at.getTime() <= now && now - a.at.getTime() < 90000);
  const t = todayPrayers();
  if (S.settings.prayerAlerts !== false) {
    PRAYER_NAMES.filter(p => p.key !== 'sunrise').forEach(p => {
      const at = t[p.key].getTime();
      if (at <= now && now - at < 90000) due.push({ at: t[p.key], label: p.label, type: 'prayer', key: 'prayer-' + p.key });
    });
  }
  let fired = false;
  due.forEach(a => {
    const k = todayKey() + '|' + a.key;
    if (S.fired[k]) return;
    S.fired[k] = now;
    fired = true;
    showNotif(a.type === 'prayer' ? 'وقت صلاة ' + a.label : 'تذكير: ' + a.label,
      a.type === 'prayer' ? 'حان وقت صلاة ' + a.label + ' — ' + fmtTime(a.at) : fmtTime(a.at));
  });
  if (fired) {
    const cutoff = now - 3 * 86400000;
    Object.keys(S.fired).forEach(k => { if (S.fired[k] < cutoff) delete S.fired[k]; });
    save();
  }
   }
