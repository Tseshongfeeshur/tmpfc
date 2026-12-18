'use strict';
/* ============================================================
   PetCare 宠物健康管家 · 单页应用
   数据保存在 localStorage，预置两份演示档案
   ============================================================ */

/* ---------- 工具 ---------- */
const $ = s => document.querySelector(s);
const DAY = 86400000;
const pad = n => String(n).padStart(2, '0');
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => fmt(new Date());
const parseD = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const daysUntil = s => Math.round((parseD(s) - parseD(todayStr())) / DAY);
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return fmt(d); };
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cnDate = s => { const d = parseD(s); return `${d.getMonth() + 1}月${d.getDate()}日`; };

/* ---------- 图标（Lucide 风格线性 SVG） ---------- */
const I = {
  paw: '<circle cx="7" cy="6.5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="17" cy="6.5" r="2"/><path d="M12 10.5c-2.9 0-5.6 2.3-5.6 5 0 1.7 1.3 2.7 2.8 2.7 1.1 0 1.8-.5 2.8-.5s1.7.5 2.8.5c1.5 0 2.8-1 2.8-2.7 0-2.7-2.7-5-5.6-5Z"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2v4M8 2v4M3 9.5h18"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  shield: '<path d="M20 13.5c0 4.8-3.4 7.2-7.66 8.6a1 1 0 0 1-.68-.01C7.5 20.7 4 18.3 4 13.5V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.7a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
  syringe: '<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>',
  heartPulse: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.5 12h4l1.5-2.5 2.5 5 2-6 1.5 3.5h3.5"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4M12 8h.01"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  scale: '<path d="M12 3v18"/><path d="M5 8s1.5-2 7-2 7 2 7 2"/><path d="m5 8-3 7a3.5 3.5 0 0 0 6 0L5 8ZM19 8l-3 7a3.5 3.5 0 0 0 6 0l-3-7Z"/>',
  sparkle: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.5"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  home: '<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M10 21v-6h4v6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
};
const icon = (n, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---------- 领域常量 ---------- */
const TYPE_META = {
  deworm:  { name: '驱虫',   icon: 'shield',     cls: 'blue'   },
  vaccine: { name: '疫苗',   icon: 'syringe',    cls: 'red'    },
  checkup: { name: '体检',   icon: 'heartPulse', cls: 'violet' },
  med:     { name: '用药',   icon: 'pill',       cls: 'orange' },
};
const URG_META = {
  red:    { label: '必须做', cls: 'red' },
  orange: { label: '建议做', cls: 'orange' },
  blue:   { label: '常规',   cls: 'blue' },
};
const MEMBERS = [
  { name: '我', role: '所有者', cls: 'm0' },
  { name: '阿雅', role: '家人', cls: 'm1' },
  { name: '小周', role: '朋友', cls: 'm2' },
];

/* ---------- 数据层 ---------- */
const KEY = 'petcare_v1';
let db = null;

function seed() {
  const t = todayStr();
  return {
    pets: [
      { id: 'p1', name: '豆豆', species: 'dog', breed: '柯基', age: 3,
        allergies: ['轻度食物过敏（牛肉）'], history: ['2024 年年度体检各项正常', '2025.03 绝育手术，恢复良好'] },
      { id: 'p2', name: '咪咪', species: 'cat', breed: '英短蓝猫', age: 8,
        allergies: ['青霉素类过敏'], history: ['2025 年查出慢性肾病早期，需定期复查'] },
    ],
    reminders: [
      { id: 'r1', petId: 'p1', type: 'deworm',  label: '体内驱虫',        nextDate: addDays(t, 3),  intervalDays: 90 },
      { id: 'r2', petId: 'p1', type: 'checkup', label: '年度体检',        nextDate: t,              intervalDays: 365 },
      { id: 'r3', petId: 'p1', type: 'med',     label: '关节营养软骨素',  nextDate: addDays(t, 2),  intervalDays: 30, medName: '关节营养软骨素' },
      { id: 'r4', petId: 'p2', type: 'vaccine', label: '狂犬疫苗加强',    nextDate: addDays(t, -1), intervalDays: 365 },
      { id: 'r5', petId: 'p2', type: 'checkup', label: '半年度体检（肾功）', nextDate: addDays(t, 10), intervalDays: 180 },
      { id: 'r6', petId: 'p2', type: 'deworm',  label: '体外驱虫',        nextDate: addDays(t, 6),  intervalDays: 90 },
    ],
    weights: [
      { id: 'w1', petId: 'p1', date: addDays(t, -145), value: 12.2 },
      { id: 'w2', petId: 'p1', date: addDays(t, -115), value: 12.0 },
      { id: 'w3', petId: 'p1', date: addDays(t, -85),  value: 11.7 },
      { id: 'w4', petId: 'p1', date: addDays(t, -55),  value: 11.4 },
      { id: 'w5', petId: 'p1', date: addDays(t, -25),  value: 11.1 },
      { id: 'w6', petId: 'p2', date: addDays(t, -90),  value: 4.6 },
      { id: 'w7', petId: 'p2', date: addDays(t, -60),  value: 4.4 },
      { id: 'w8', petId: 'p2', date: addDays(t, -30),  value: 4.2 },
    ],
    meds: [
      { id: 'm1', petId: 'p1', name: '关节营养软骨素', dose: '1 片 / 天', recordDate: addDays(t, -2), nextDate: addDays(t, 2) },
    ],
    completions: [],   // {remId, nextDate, by}
    shareDones: [],    // {remId, by, at}
    share: null,       // {token, createdAt}
  };
}

let firstRun = false;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  firstRun = raw === null;   // 首次打开（localStorage 无 petcare_v1 数据）→ 触发三步引导
  if (raw) {
    try {
      db = JSON.parse(raw);
      // 迁移：丢弃缺少 nextDate 字段的旧版完成记录
      if (Array.isArray(db.completions)) db.completions = db.completions.filter(c => c && c.nextDate);
      save();
      return;
    } catch (e) { /* 数据损坏则重置 */ }
  }
  db = seed();
  save();
}
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
function resetDemo() { db = seed(); save(); }

/* ---------- 派生数据 ---------- */
const petById = id => db.pets.find(p => p.id === id);
const remindersOf = petId => db.reminders
  .filter(r => r.petId === petId)
  .sort((a, b) => daysUntil(a.nextDate) - daysUntil(b.nextDate));
const weightsOf = petId => db.weights
  .filter(w => w.petId === petId)
  .sort((a, b) => a.date.localeCompare(b.date));
const medsOf = petId => db.meds
  .filter(m => m.petId === petId)
  .sort((a, b) => b.recordDate.localeCompare(a.recordDate));

const urgencyOf = days => days < 0 ? 'red' : days <= 3 ? 'orange' : 'blue';

function dateText(s) {
  const d = daysUntil(s);
  if (d < 0) return `已逾期 ${-d} 天`;
  if (d === 0) return '今天到期';
  if (d === 1) return '明天';
  return `${d} 天后`;
}

/* 周期自然语言：90→每 3 个月、365→每年、180→每半年、21→约 3 周、30→每月 */
function cycleLang(n) {
  const map = { 21: '约 3 周', 30: '每月', 90: '每 3 个月', 180: '每半年', 365: '每年' };
  return map[n] !== undefined ? map[n] : `每 ${n} 天`;
}

/* 完成判断：同时匹配 remId 与 nextDate */
function isDone(remId) {
  const r = db.reminders.find(x => x.id === remId);
  if (!r) return false;
  return db.completions.some(c => c.remId === remId && c.nextDate === r.nextDate);
}

/* 刚完成并顺延的任务：上一个到期日存在完成记录（近 7 天内完成的才展示） */
function completedRecently(r) {
  const occ = addDays(r.nextDate, -r.intervalDays);
  return daysUntil(occ) >= -7 &&
    db.completions.some(c => c.remId === r.id && c.nextDate === occ);
}

function lifeStage(species, age) {
  if (species === 'cat') return age < 1 ? 'young' : age <= 6 ? 'adult' : 'senior';
  return age < 1 ? 'young' : age <= 7 ? 'adult' : 'senior';
}
const STAGE_NAME = { young: '幼年宠物', adult: '成年宠物', senior: '老年宠物' };
const SPECIES_NAME = { dog: '犬', cat: '猫' };

function rulesFor(species, age) {
  const st = lifeStage(species, age);
  if (st === 'young') return [
    { type: 'deworm',  label: '体内外驱虫', intervalDays: 30,  desc: '幼年宠物代谢快，需按月驱虫' },
    { type: 'vaccine', label: '疫苗接种',   intervalDays: 21,  desc: '幼年宠物免疫期，按免疫程序接种' },
    { type: 'checkup', label: '健康体检',   intervalDays: 365, desc: '幼年宠物每年一次基础体检' },
  ];
  if (st === 'adult') return [
    { type: 'deworm',  label: '体内外驱虫', intervalDays: 90,  desc: '成年宠物每 3 个月驱虫一次' },
    { type: 'vaccine', label: '疫苗接种',   intervalDays: 365, desc: '成年宠物每年加强一次' },
    { type: 'checkup', label: '健康体检',   intervalDays: 365, desc: '成年宠物每年一次全面体检' },
  ];
  return [
    { type: 'deworm',  label: '体内外驱虫', intervalDays: 90,  desc: '老年宠物仍需定期驱虫' },
    { type: 'vaccine', label: '疫苗接种',   intervalDays: 365, desc: '每年加强免疫' },
    { type: 'checkup', label: '健康体检',   intervalDays: 180, desc: '老年宠物每半年体检，早发现早干预' },
  ];
}

function weightConclusion(ws) {
  if (ws.length === 0) return { tone: 'info', text: '还没有体重记录，录入第一条数据后这里会给出趋势结论。' };
  if (ws.length === 1) return { tone: 'info', text: '目前只有 1 条记录，坚持录入才能形成可靠趋势。' };
  const diff = +(ws[ws.length - 1].value - ws[ws.length - 2].value).toFixed(1);
  if (diff <= -0.4) return { tone: 'warn', text: `最近一次体重下降 ${Math.abs(diff)} kg，体重偏轻，建议增加喂食并安排复查。` };
  if (diff >= 0.4) return { tone: 'warn', text: `最近一次体重上升 ${diff} kg，注意控制食量、增加运动。` };
  return { tone: 'good', text: '体重保持平稳，继续保持规律饮食和定期体检。' };
}

function nextReminderOf(petId) {
  const list = remindersOf(petId).filter(r => !isDone(r.id));
  return list.length ? list[0] : null;
}

/* ---------- Toast ---------- */
function toast(msg, tone = 'ok') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = `toast ${tone}`;
  el.innerHTML = icon(tone === 'ok' ? 'checkCircle' : 'alert') + `<span>${esc(msg)}</span>`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2400);
}

/* ---------- 头像 ---------- */
function avatarHTML(pet, idx, extraCls = '') {
  const g = 'g' + ((idx ?? db.pets.indexOf(pet)) % 4 + 4) % 4;
  return `<div class="avatar ${g} ${extraCls}">${icon('paw')}<span class="species-dot">${pet.species === 'dog' ? '犬' : '猫'}</span></div>`;
}

/* ---------- 骨架屏 ---------- */
function skeleton() {
  return `<div class="sk sk-banner"></div>
  <div class="sk-row"><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div></div>
  <div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line"></div>`;
}

/* ============================================================
   首次打开：三步引导模态框（localStorage 无 petcare_v1 时触发）
   ============================================================ */
let guideOverlay = null;
let guideStep = 0;
const GUIDE_STEPS = [
  { title: '创建宠物档案', text: '点击右上角的「添加宠物」按钮' },
  { title: '填写宠物信息', text: '填写宠物信息，系统自动生成健康提醒' },
  { title: '查看今日待办', text: '回到首页查看今日待办' },
];

const guideVisible = el => el && el.offsetParent !== null;

/* 每一步要指向 / 高亮的元素 */
function guideTargetEls(step) {
  if (step === 0) {
    const b = document.querySelector('.btn-add');
    if (guideVisible(b)) return [b];                       // 桌面端：右上角按钮
    return [...document.querySelectorAll('.bottombar a')]  // 移动端：底部导航的添加宠物
      .filter(a => a.getAttribute('href') === '#/add');
  }
  if (step === 1) { const f = $('#petForm'); return f ? [f] : []; }
  const bb = document.querySelector('.bottombar');         // 第三步：底部导航
  if (guideVisible(bb)) return [bb];
  const nl = $('#navLinks');
  return nl ? [nl] : [];
}

function clearGuideGlow() {
  document.querySelectorAll('.guide-glow').forEach(e => e.classList.remove('guide-glow'));
}

function renderGuide() {
  if (!guideOverlay) {
    guideOverlay = document.createElement('div');
    guideOverlay.id = 'guideRoot';
    document.body.appendChild(guideOverlay);
  }
  const s = GUIDE_STEPS[guideStep];
  guideOverlay.innerHTML = `
    <div class="guide-overlay"></div>
    <div class="guide-card">
      <div class="guide-head">
        <span class="guide-step">第 ${guideStep + 1} 步 · 共 3 步</span>
        <button class="guide-skip" data-action="guide-skip">跳过引导</button>
      </div>
      <div class="guide-title">${s.title}</div>
      <div class="guide-text">${s.text}</div>
      <div class="guide-foot">
        <div class="guide-dots">${GUIDE_STEPS.map((_, i) => `<span class="guide-dot${i === guideStep ? ' on' : ''}"></span>`).join('')}</div>
        <div class="guide-btns">
          ${guideStep > 0 ? '<button class="btn btn-ghost btn-sm" data-action="guide-prev">上一步</button>' : ''}
          <button class="btn btn-primary btn-sm" data-action="guide-next">${guideStep === 2 ? '开始使用' : '下一步'}</button>
        </div>
      </div>
    </div>`;
  document.body.classList.add('guide-on');   // 让被高亮的导航浮在遮罩之上
  clearGuideGlow();
  guideTargetEls(guideStep).forEach(el => el.classList.add('guide-glow'));
}

function openGuide(step) {
  guideStep = step;
  // 第 2 / 3 步需要切换到对应页面才能指向目标元素
  if (step === 1 && location.hash !== '#/add') location.hash = '#/add';
  if (step === 2 && location.hash !== '#/') location.hash = '#/';
  renderGuide();
  // 等页面（含骨架屏）渲染完成后再高亮目标
  setTimeout(() => {
    if (guideStep !== step) return;
    clearGuideGlow();
    guideTargetEls(step).forEach(el => el.classList.add('guide-glow'));
  }, 650);
}

function closeGuide(finished) {
  guideStep = 0;
  if (guideOverlay) { guideOverlay.remove(); guideOverlay = null; }
  document.body.classList.remove('guide-on');
  clearGuideGlow();
  if (finished) toast('引导完成，开始使用 PetCare 吧');
}

/* ============================================================
   页面渲染
   ============================================================ */

/* ---------- 首页：今日待办 ---------- */
function renderHome() {
  const pets = db.pets;
  if (pets.length === 0) {
    return `<div class="page">
      <div class="empty first-pet-card">
        <div class="empty-icon">${icon('paw')}</div>
        <h2 class="first-pet-title">添加你的第一只宠物</h2>
        <p class="first-pet-sub">系统会自动生成驱虫、疫苗、体检提醒</p>
        <a class="btn btn-primary btn-lg" href="#/add">${icon('plus')}开始添加</a>
      </div>
    </div>`;
  }

  const all = db.reminders
    .map(r => ({ r, pet: petById(r.petId), days: daysUntil(r.nextDate) }))
    .filter(x => x.pet)
    .sort((a, b) => a.days - b.days || (a.r.type === b.r.type ? 0 : 1));
  const todayTasks = all.filter(x => x.days <= 0 && !isDone(x.r.id));
  const soonTasks = all.filter(x => x.days > 0 && x.days <= 7 && !isDone(x.r.id));
  const doneTasks = all.filter(x => completedRecently(x.r));  // 近期已完成（已顺延）的任务

  const todayTxt = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  const urgentCount = todayTasks.filter(x => urgencyOf(x.days) === 'red').length;

  let html = `<div class="page">
    <div class="banner">
      <div class="banner-icon">${icon('calendar')}</div>
      <div>
        <h1>今日有 <b>${todayTasks.length}</b> 项健康任务</h1>
        <p>${todayTxt} · ${urgentCount > 0 ? `其中 ${urgentCount} 项已逾期或今天必须完成` : '全部按时完成，宠物状态很棒'}</p>
      </div>
      <a class="banner-cta" href="#/share">${icon('share')} 共享给家人</a>
    </div>

    <div class="section-title">我的宠物</div>
    <div class="pet-row">
      ${pets.map(p => {
        const nr = nextReminderOf(p.id);
        return `<div class="pet-card" data-action="open-pet" data-id="${p.id}" role="button" tabindex="0" aria-label="查看${esc(p.name)}详情">
          <div class="pet-card-top">
            ${avatarHTML(p)}
            <div><div class="pet-card-name">${esc(p.name)}</div>
            <div class="pet-card-breed">${esc(p.breed || '未填写品种')} · ${p.age} 岁 · ${STAGE_NAME[lifeStage(p.species, p.age)]}${SPECIES_NAME[p.species]}</div></div>
          </div>
          <div class="pet-card-next">${icon('clock')}
            ${nr ? `${esc(TYPE_META[nr.type].name)} · ${cnDate(nr.nextDate)}<b>${dateText(nr.nextDate)}</b>` : '暂无待办提醒'}
          </div>
        </div>`;
      }).join('')}
      <a class="pet-card" href="#/add" style="border-style:dashed;justify-content:center;align-items:center;color:var(--muted);font-weight:700;font-size:13.5px" aria-label="添加宠物">
        ${icon('plus')} 添加宠物
      </a>
    </div>

    <div class="section-title">今日待办</div>`;

  if (todayTasks.length === 0 && soonTasks.length === 0 && doneTasks.length === 0) {
    html += `<div class="empty">
      <div class="empty-icon">${icon('checkCircle')}</div>
      <h3>今天没有健康任务</h3>
      <p>所有提醒都在计划之内，可以放心陪宠物玩一会儿。</p>
    </div>`;
  } else {
    if (todayTasks.length) {
      html += `<div class="task-group-label">今天 / 已逾期</div>` + todayTasks.map(x => taskHTML(x)).join('');
    }
    if (soonTasks.length) {
      html += `<div class="task-group-label">未来 7 天</div>` + soonTasks.map(x => taskHTML(x)).join('');
    }
    if (doneTasks.length) {
      html += `<div class="task-group-label">已完成</div>` + doneTasks.map(x => taskHTML(x, true)).join('');
    }
  }
  html += `</div>`;
  return html;
}

function taskHTML({ r, pet, days }, doneOverride) {
  const u = urgencyOf(days);
  const um = URG_META[u];
  const tm = TYPE_META[r.type];
  const done = doneOverride !== undefined ? doneOverride : isDone(r.id);
  const shareDone = db.shareDones.find(s => s.remId === r.id);
  return `<div class="task ${done ? 'done' : ''}" data-task="${r.id}">
    <div class="task-urgency ${um.cls}"></div>
    <div class="task-icon ${tm.cls}">${icon(tm.icon)}</div>
    <div class="task-body">
      <div class="task-title">${esc(r.label || tm.name)}
        <span class="pet-chip">${esc(pet.name)}</span>
        <span class="urgency-tag ${um.cls}">${um.label}</span>
        ${done ? '<span class="done-badge">已完成</span>' : ''}
      </div>
      <div class="task-meta">
        <span class="task-date ${um.cls}">${dateText(r.nextDate)}</span>·
        <span>${cnDate(r.nextDate)}</span>·
        <span>${cycleLang(r.intervalDays)}</span>
        ${shareDone && !done ? `· <span style="color:var(--brand-deep);font-weight:700">${esc(shareDone.by)} 已标记完成</span>` : ''}
      </div>
    </div>
    <button class="task-done-btn" data-action="toggle-done" data-id="${r.id}"
      aria-label="${done ? '取消完成' : '标记完成'}" title="${done ? '取消完成' : '标记完成'}">${icon('check')}</button>
  </div>`;
}

/* ---------- 添加宠物页 ---------- */
let addForm = { species: 'dog' };

function renderAdd() {
  return `<div class="page">
    <div class="page-head">
      <a class="back-link" href="#/">${icon('back')}返回</a>
      <h1 class="page-title">添加宠物</h1>
    </div>
    <div class="two-col">
      <form class="card" id="petForm" novalidate>
        <div class="card-title">${icon('paw')}基础档案</div>
        <div class="form-grid">
          <div class="field full">
            <label>宠物种类</label>
            <div class="seg" id="speciesSeg">
              <button type="button" data-action="set-species" data-v="dog" class="${addForm.species === 'dog' ? 'active' : ''}">狗狗</button>
              <button type="button" data-action="set-species" data-v="cat" class="${addForm.species === 'cat' ? 'active' : ''}">猫咪</button>
            </div>
          </div>
          <div class="field">
            <label for="fName">姓名<span class="req">*</span></label>
            <input id="fName" type="text" placeholder="例如：豆豆" autocomplete="off">
            <span class="err" id="errName">${icon('alert')}请填写宠物姓名</span>
            <span class="name-hint" id="nameHint">最多输入 12 个字符</span>
          </div>
          <div class="field">
            <label for="fAge">年龄（岁）<span class="req">*</span></label>
            <input id="fAge" type="number" min="0" max="30" step="0.5" placeholder="例如：3" inputmode="decimal">
            <span class="err" id="errAge">${icon('alert')}请填写有效年龄（0 - 30）</span>
          </div>
          <div class="field full">
            <label for="fBreed">品种（选填）</label>
            <input id="fBreed" type="text" maxlength="20" placeholder="例如：柯基 / 英短蓝猫" autocomplete="off">
          </div>
        </div>
        <div style="margin-top:22px;display:flex;gap:10px">
          <button type="submit" class="btn btn-primary btn-block">${icon('check')}创建档案并生成提醒</button>
        </div>
        <span class="name-hint" id="errNameCut" style="margin-top:12px">${icon('alert')}名字已截断至 12 字符</span>
      </form>

      <div>
        <div class="rule-preview" id="rulePreview">${rulePreviewHTML()}</div>
        <div class="card" style="margin-top:16px">
          <div class="card-title">${icon('info')}说明</div>
          <p style="font-size:13px;color:var(--ink-2);line-height:1.7">
            提交后系统会按宠物的<strong>成长阶段</strong>（幼年宠物 / 成年宠物 / 老年宠物）自动生成提醒时间线。
            所有周期都可以在宠物详情页自定义修改，时间线会同步更新。
          </p>
        </div>
      </div>
    </div>
  </div>`;
}

function rulePreviewHTML() {
  const name = ($('#fName')?.value || '').trim();
  const ageRaw = $('#fAge')?.value;
  const age = ageRaw === '' || ageRaw == null ? NaN : parseFloat(ageRaw);
  const sp = addForm.species;
  if (isNaN(age) || age < 0 || age > 30) {
    return `<div class="rule-preview-head">${icon('sparkle')}提醒规则预览</div>
      <div class="rule-empty">填写<strong>年龄</strong>后，这里会实时预览将自动生成的驱虫 / 疫苗 / 体检提醒规则。</div>`;
  }
  const st = lifeStage(sp, age);
  const rules = rulesFor(sp, age);
  return `<div class="rule-preview-head">${icon('sparkle')}提醒规则预览
      <span class="stage-tag">${name ? esc(name) + ' · ' : ''}${STAGE_NAME[st]}${SPECIES_NAME[sp]}</span>
    </div>
    ${rules.map(r => {
      const tm = TYPE_META[r.type];
      return `<div class="rule-item">
        <div class="task-icon ${tm.cls}" style="width:34px;height:34px;border-radius:11px">${icon(tm.icon)}</div>
        <div><div class="ri-name">${r.label}</div><div class="ri-desc">${r.desc}</div></div>
        <div class="ri-cycle">${cycleLang(r.intervalDays)}</div>
      </div>`;
    }).join('')}
    <div class="rule-note">提交后将按以上周期自动创建提醒，可随时在详情页调整。</div>`;
}

/* ---------- 宠物详情页 ---------- */
let editingCycleId = null;

function renderPet(id) {
  const pet = petById(id);
  if (!pet) return notFoundHTML('没有找到这只宠物的档案，它可能已被删除。');
  const rems = remindersOf(id);
  const ws = weightsOf(id);
  const meds = medsOf(id);
  const idx = db.pets.indexOf(pet);
  const conc = weightConclusion(ws);

  return `<div class="page">
    <div class="page-head">
      <a class="back-link" href="#/">${icon('back')}今日待办</a>
    </div>
    <div class="card">
      <div class="detail-hero">
        ${avatarHTML(pet, idx)}
        <div>
          <div class="detail-name">${esc(pet.name)}</div>
          <div class="detail-chips">
            <span class="chip brand">${STAGE_NAME[lifeStage(pet.species, pet.age)]}${SPECIES_NAME[pet.species]}</span>
            <span class="chip">${pet.age} 岁</span>
            ${pet.breed ? `<span class="chip">${esc(pet.breed)}</span>` : ''}
            <span class="chip">${rems.length} 条提醒</span>
          </div>
        </div>
      </div>
    </div>

    <div class="two-col" style="margin-top:16px">
      <div>
        <div class="card">
          <div class="card-title">${icon('calendar')}提醒时间线
            <span class="hint">点 ${icon('edit')} 可自定义周期</span>
          </div>
          ${rems.length === 0 ? `<p style="color:var(--muted);font-size:13.5px">暂无提醒，添加宠物时会自动生成。</p>` :
            rems.map(r => timelineItemHTML(r)).join('')}
        </div>

        <div class="card">
          <div class="card-title">${icon('scale')}体重趋势
            <span class="hint">${ws.length} 条记录</span>
          </div>
          <div class="chart-wrap">${weightChart(ws)}</div>
          <div class="callout ${conc.tone}">${icon(conc.tone === 'good' ? 'checkCircle' : 'alert')}<span>${conc.text}</span></div>
          <form class="inline-form" id="weightForm" novalidate>
            <div class="field">
              <label for="wDate">日期</label>
              <input id="wDate" type="date" value="${todayStr()}">
            </div>
            <div class="field">
              <label for="wVal">体重（kg）</label>
              <input id="wVal" type="number" min="0.1" max="120" step="0.1" placeholder="11.2" inputmode="decimal">
            </div>
            <button type="submit" class="btn btn-soft">${icon('plus')}录入体重</button>
          </form>
          <span class="err" id="errWeight" style="display:none;font-size:12px;color:var(--red);font-weight:600;margin-top:6px"></span>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-title">${icon('pill')}用药记录</div>
          ${meds.length === 0 ? `<p style="color:var(--muted);font-size:13.5px">暂无用药记录。</p>` :
            meds.map(m => `<div class="record-item">
              <span class="record-dot" style="background:var(--orange)"></span>
              <div class="record-main">
                <div class="record-name">${esc(m.name)}</div>
                <div class="record-sub">${esc(m.dose)} · 记录于 ${cnDate(m.recordDate)} · 下次 ${cnDate(m.nextDate)}</div>
              </div>
            </div>`).join('')}
          <form class="inline-form" id="medForm" novalidate>
            <div class="field">
              <label for="mName">药品名称</label>
              <input id="mName" type="text" maxlength="20" placeholder="例如：益生菌" autocomplete="off">
            </div>
            <div class="field">
              <label for="mDose">用法用量</label>
              <input id="mDose" type="text" maxlength="20" placeholder="1 包 / 天" autocomplete="off">
            </div>
            <button type="submit" class="btn btn-soft">${icon('plus')}添加</button>
          </form>
          <span class="err" id="errMed" style="display:none;font-size:12px;color:var(--red);font-weight:600;margin-top:6px"></span>
          <p style="font-size:12px;color:var(--muted);margin-top:10px">添加后会自动生成一条「用药」提醒，出现在今日待办中。</p>
        </div>

        <div class="card">
          <div class="card-title">${icon('alert')}病史 / 过敏记录</div>
          ${(pet.allergies && pet.allergies.length) ? `<div style="font-size:12.5px;font-weight:800;color:var(--muted);margin-bottom:6px">过敏</div>` +
            pet.allergies.map(a => `<div class="record-item"><span class="record-dot" style="background:var(--red)"></span><div class="record-main"><div class="record-name" style="font-size:13.5px">${esc(a)}</div></div></div>`).join('') : ''}
          ${(pet.history && pet.history.length) ? `<div style="font-size:12.5px;font-weight:800;color:var(--muted);margin:12px 0 6px">病史</div>` +
            pet.history.map(h => `<div class="record-item"><span class="record-dot"></span><div class="record-main"><div class="record-name" style="font-size:13.5px">${esc(h)}</div></div></div>`).join('') : ''}
          ${(!pet.allergies || !pet.allergies.length) && (!pet.history || !pet.history.length) ?
            `<p style="color:var(--muted);font-size:13.5px">暂无记录。</p>` : ''}
        </div>
      </div>
    </div>
  </div>`;
}

function timelineItemHTML(r) {
  const tm = TYPE_META[r.type];
  const days = daysUntil(r.nextDate);
  const u = urgencyOf(days);
  const um = URG_META[u];
  const editing = editingCycleId === r.id;
  return `<div class="tl-item">
    <div class="task-icon ${tm.cls}">${icon(tm.icon)}</div>
    <div class="tl-main">
      <div class="tl-name">${esc(r.label || tm.name)} <span class="urgency-tag ${um.cls}" style="margin-left:4px">${um.label}</span></div>
      <div class="tl-sub">
        <span>下次：<strong style="color:var(--ink-2)">${cnDate(r.nextDate)}</strong>（${dateText(r.nextDate)}）</span>
        ${editing
          ? `<span class="cycle-edit">每 <input id="cycleInput" type="number" min="1" max="730" value="${r.intervalDays}"> 天
              <button class="icon-btn save" data-action="save-cycle" data-id="${r.id}" aria-label="保存周期">${icon('check')}</button>
              <button class="icon-btn cancel" data-action="cancel-cycle" aria-label="取消">${icon('x')}</button>
             </span>`
          : `<span class="cycle-chip">${icon('refresh')}${cycleLang(r.intervalDays)}</span>`}
      </div>
    </div>
    ${editing ? '' : `<button class="icon-btn" data-action="edit-cycle" data-id="${r.id}" aria-label="编辑周期" title="编辑周期">${icon('edit')}</button>`}
  </div>`;
}

/* 体重折线图（纯 SVG） */
function weightChart(ws) {
  if (ws.length === 0) {
    return `<div class="empty" style="padding:28px">
      <div class="empty-icon" style="width:48px;height:48px;margin-bottom:10px">${icon('scale')}</div>
      <p style="margin:0">录入体重后，这里会显示趋势曲线。</p>
    </div>`;
  }
  const W = 560, H = 200, PX = 44, PT = 22, PB = 34;
  const vals = ws.map(w => w.value);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (max - min < 1) { const mid = (max + min) / 2; min = mid - 0.5; max = mid + 0.5; }
  const span = max - min;
  min -= span * 0.18; max += span * 0.18;
  const x = i => ws.length === 1 ? W / 2 : PX + (W - PX * 2) * i / (ws.length - 1);
  const y = v => PT + (H - PT - PB) * (1 - (v - min) / (max - min));
  const pts = ws.map((w, i) => [x(i), y(w.value)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${pts[pts.length - 1][0].toFixed(1)} ${H - PB} L${pts[0][0].toFixed(1)} ${H - PB} Z`;
  const gridY = [min + (max - min) * 0.15, min + (max - min) * 0.5, min + (max - min) * 0.85];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="体重趋势折线图">
    <defs><linearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f9e77" stop-opacity=".22"/><stop offset="1" stop-color="#2f9e77" stop-opacity="0"/>
    </linearGradient></defs>
    ${gridY.map(gv => `<line x1="${PX}" x2="${W - PX}" y1="${y(gv).toFixed(1)}" y2="${y(gv).toFixed(1)}" stroke="#e4ebe7" stroke-dasharray="3 5"/>
      <text x="${PX - 8}" y="${(y(gv) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#7d8d87">${gv.toFixed(1)}</text>`).join('')}
    <path d="${area}" fill="url(#wgrad)"/>
    <path d="${line}" fill="none" stroke="#2f9e77" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#fff" stroke="#2f9e77" stroke-width="2.5">
        <title>${cnDate(ws[i].date)}：${ws[i].value} kg</title></circle>`).join('')}
    <text x="${pts[0][0]}" y="${(pts[0][1] - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1c2523">${ws[0].value}</text>
    <text x="${pts[pts.length - 1][0]}" y="${(pts[pts.length - 1][1] - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1f7a5c">${ws[ws.length - 1].value}</text>
    ${ws.map((w, i) => `<text x="${x(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" fill="#7d8d87">${cnDate(w.date)}</text>`).join('')}
  </svg>`;
}

/* ---------- 家庭共享页 ---------- */
function renderShare() {
  const pets = db.pets;
  const share = db.share;
  const link = share ? location.href.split('#')[0] + '#/s/' + share.token : '';
  return `<div class="page">
    <div class="page-head"><h1 class="page-title">家庭共享</h1></div>
    <div class="demo-banner">${icon('info')}演示模式：成员与共享功能为演示数据，不涉及真实账号。</div>
    <div class="two-col">
      <div>
        <div class="card">
          <div class="card-title">${icon('paw')}当前宠物组</div>
          ${pets.length === 0 ? `<p style="color:var(--muted);font-size:13.5px">还没有宠物，先去<a href="#/add" style="color:var(--brand-deep);font-weight:700">添加一只</a>吧。</p>` :
            `<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
              <div style="display:flex">${pets.map((p, i) => `<div style="margin-left:${i ? '-14px' : '0'};border-radius:16px;box-shadow:0 0 0 3px #fff">${avatarHTML(p, i)}</div>`).join('')}</div>
              <div>
                <div style="font-weight:800;font-size:16px">${pets.map(p => esc(p.name)).join(' & ')} 的健康组</div>
                <div style="font-size:12.5px;color:var(--muted);margin-top:2px">${pets.length} 只宠物 · ${db.reminders.length} 条健康提醒</div>
              </div>
            </div>`}
        </div>

        <div class="card">
          <div class="card-title">${icon('link')}共享链接</div>
          <p style="font-size:13.5px;color:var(--ink-2);line-height:1.7">生成链接发给家人，对方打开后可以看到同一份提醒列表，并标记「我已完成」。</p>
          ${share ? `<div class="link-box">${icon('link')}<code id="shareLink">${esc(link)}</code>
              <button class="btn btn-soft btn-sm" data-action="copy-link">${icon('copy')}复制</button>
            </div>
            <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
              <a class="btn btn-primary btn-sm" href="#/s/${share.token}">${icon('eye')}打开共享页预览</a>
              <button class="btn btn-ghost btn-sm" data-action="regen-share">${icon('refresh')}重新生成</button>
            </div>`
          : `<button class="btn btn-primary" style="margin-top:14px" data-action="gen-share">${icon('share')}生成共享链接</button>`}
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-title">${icon('users')}成员列表<span class="demo-tag">演示模式</span></div>
          ${MEMBERS.map(m => `<div class="member-item">
            <div class="member-avatar ${m.cls}">${esc(m.name[0])}</div>
            <div><div class="member-name">${esc(m.name)}</div><div class="member-role">${esc(m.role)}</div></div>
            ${m.name === '我' ? '<span class="chip brand" style="margin-left:auto">主人</span>' : '<span class="demo-tag">演示成员</span>'}
          </div>`).join('')}
        </div>
        <div class="card">
          <div class="card-title">${icon('refresh')}演示数据</div>
          <p style="font-size:13px;color:var(--ink-2);line-height:1.7">演示数据保存在本机浏览器中。如果想恢复到初始的两份示例档案，可以一键重置。</p>
          <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-action="reset-demo">${icon('refresh')}重置演示数据</button>
        </div>
      </div>
    </div>
  </div>`;
}

/* ---------- 共享链接查看页 ---------- */
function renderShared(token) {
  if (!db.share || db.share.token !== token) {
    return `<div class="page"><div class="empty" style="margin-top:40px">
      <div class="empty-icon" style="background:var(--red-soft);color:var(--red)">${icon('alert')}</div>
      <h3>链接无效或已失效</h3>
      <p>共享链接可能已被重新生成。请联系宠物组所有者获取新链接。</p>
      <a class="btn btn-primary" href="#/share">${icon('share')}回到家庭共享页</a>
    </div></div>`;
  }
  const all = db.reminders
    .map(r => ({ r, pet: petById(r.petId), days: daysUntil(r.nextDate) }))
    .filter(x => x.pet)
    .sort((a, b) => a.days - b.days);
  const pending = all.filter(x => !isDone(x.r.id));
  return `<div class="page">
    <div class="page-head">
      <a class="back-link" href="#/">${icon('back')}我的视图</a>
      <h1 class="page-title">共享健康列表</h1>
    </div>
    <div class="demo-banner">${icon('users')}你正在以「阿雅」的身份查看（演示模式）· 标记完成后所有成员都能看到</div>
    <div class="banner" style="margin-bottom:4px">
      <div class="banner-icon">${icon('calendar')}</div>
      <div><h1>待办 <b>${pending.length}</b> 项健康任务</h1>
      <p>来自 ${db.pets.map(p => esc(p.name)).join(' 和 ')} 的健康提醒 · 共享于 ${cnDate(db.share.createdAt)}</p></div>
    </div>
    <div class="section-title">提醒列表</div>
    ${pending.length === 0 ? `<div class="empty">
      <div class="empty-icon">${icon('checkCircle')}</div>
      <h3>全部完成</h3><p>这份列表上的任务都已完成，干得漂亮。</p></div>`
    : pending.map(x => {
        const u = urgencyOf(x.days), um = URG_META[u], tm = TYPE_META[x.r.type];
        const sd = db.shareDones.find(s => s.remId === x.r.id && s.by === '阿雅');
        return `<div class="task ${sd ? 'done' : ''}">
          <div class="task-urgency ${um.cls}"></div>
          <div class="task-icon ${tm.cls}">${icon(tm.icon)}</div>
          <div class="task-body">
            <div class="task-title">${esc(x.r.label || tm.name)}<span class="pet-chip">${esc(x.pet.name)}</span>
              <span class="urgency-tag ${um.cls}">${um.label}</span>
              ${sd ? '<span class="done-badge">阿雅已完成</span>' : ''}
            </div>
            <div class="task-meta"><span class="task-date ${um.cls}">${dateText(x.r.nextDate)}</span>·<span>${cnDate(x.r.nextDate)}</span></div>
          </div>
          ${sd ? `<span class="done-badge" style="flex-shrink:0">${new Date(sd.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>`
              : `<button class="btn btn-soft btn-sm" style="flex-shrink:0" data-action="share-done" data-id="${x.r.id}">${icon('check')}我已完成</button>`}
        </div>`;
      }).join('')}
  </div>`;
}

/* ---------- 404 / 未找到 ---------- */
function notFoundHTML(msg) {
  return `<div class="page"><div class="empty" style="margin-top:40px">
    <div class="empty-icon" style="background:var(--red-soft);color:var(--red)">${icon('alert')}</div>
    <h3>页面走丢了</h3><p>${esc(msg)}</p>
    <a class="btn btn-primary" href="#/">${icon('home')}回到今日待办</a>
  </div></div>`;
}

/* ============================================================
   路由与导航
   ============================================================ */
const NAV = [
  { href: '#/',        label: '今日待办', icon: 'home' },
  { href: '#/share',   label: '家庭共享', icon: 'users' },
];

function renderNav(hash) {
  const active = hash.startsWith('#/add') ? '#/add' : hash.startsWith('#/s/') ? '#/share' : hash;
  $('#navLinks').innerHTML = NAV.map(n =>
    `<a href="${n.href}" class="${active === n.href ? 'active' : ''}">${n.label}</a>`).join('');
  $('#bottomNav').innerHTML = `<div class="bottombar-inner">
    ${NAV.map(n => `<a href="${n.href}" class="${active === n.href ? 'active' : ''}">${icon(n.icon)}${n.label}</a>`).join('')}
    <a href="#/add" class="${active === '#/add' ? 'active' : ''}">${icon('plus')}添加宠物</a>
  </div>`;
}

let renderToken = 0;
let lastHash = null;
function route() {
  const hash = location.hash || '#/';
  if (hash !== lastHash) { editingCycleId = null; lastHash = hash; }  // 切页才重置编辑态
  renderNav(hash);
  const view = $('#view');
  const token = ++renderToken;
  view.innerHTML = skeleton();          // 加载态
  view.focus({ preventScroll: true });
  setTimeout(() => {
    if (token !== renderToken) return;  // 防止快速切换时的竞态
    let html;
    if (hash === '#/' || hash === '') html = renderHome();
    else if (hash === '#/add') html = renderAdd();
    else if (hash.startsWith('#/pet/')) html = renderPet(hash.slice(6));
    else if (hash === '#/share') html = renderShare();
    else if (hash.startsWith('#/s/')) html = renderShared(hash.slice(4));
    else html = notFoundHTML('地址不存在。');
    view.innerHTML = html;
    bindRoute(hash);
  }, 380);
}

/* ---------- 路由级事件绑定 ---------- */
function bindRoute(hash) {
  if (hash === '#/add') {
    $('#petForm')?.addEventListener('submit', onAddPet);
    ['#fName', '#fAge'].forEach(sel => {
      $(sel)?.addEventListener('input', () => {
        $('#rulePreview').innerHTML = rulePreviewHTML();
        // 姓名实时字数提示：超过 12 字符显示红色提示
        if (sel === '#fName') {
          const over = $('#fName').value.length > 12;
          $('#nameHint').classList.toggle('show', over);
          if (!over) $('#errNameCut').classList.remove('show');
        }
      });
    });
  }
  if (hash.startsWith('#/pet/')) {
    const id = hash.slice(6);
    $('#weightForm')?.addEventListener('submit', e => { e.preventDefault(); onAddWeight(id); });
    $('#medForm')?.addEventListener('submit', e => { e.preventDefault(); onAddMed(id); });
  }
}

/* ============================================================
   交互动作
   ============================================================ */
function onAddPet(e) {
  e.preventDefault();
  const nameEl = $('#fName'), ageEl = $('#fAge');
  let name = nameEl.value.trim();
  const age = parseFloat(ageEl.value);
  let ok = true;
  const mark = (el, errSel, bad) => {
    el.classList.toggle('invalid', bad);
    $(errSel).classList.toggle('show', bad);
    if (bad) ok = false;
  };
  mark(nameEl, '#errName', !name);
  mark(ageEl, '#errAge', isNaN(age) || age < 0 || age > 30);
  if (!ok) { toast('请先补全必填信息', 'err'); return; }

  // 提交时发生过截断 → 截断至 12 字符，在表单底部提示，请用户确认后再次提交
  if (name.length > 12) {
    name = name.slice(0, 12);
    nameEl.value = name;
    $('#nameHint').classList.remove('show');
    $('#errNameCut').classList.add('show');
    return;
  }
  $('#errNameCut').classList.remove('show');

  const pet = {
    id: 'p' + uid(), name, species: addForm.species,
    breed: $('#fBreed').value.trim(), age,
    allergies: [], history: [],
  };
  db.pets.push(pet);
  const t = todayStr();
  const offsets = { deworm: 7, vaccine: 14, checkup: 30 };
  rulesFor(pet.species, age).forEach(r => {
    db.reminders.push({
      id: 'r' + uid(), petId: pet.id, type: r.type, label: r.label,
      nextDate: addDays(t, offsets[r.type]), intervalDays: r.intervalDays,
    });
  });
  save();
  addForm = { species: 'dog' };
  toast(`已创建 ${esc(name)} 的档案，自动生成 3 条提醒`);
  location.hash = '#/';
}

function onAddWeight(petId) {
  const dateEl = $('#wDate'), valEl = $('#wVal'), err = $('#errWeight');
  const v = parseFloat(valEl.value);
  const d = dateEl.value;
  let msg = '';
  if (!d) msg = '请选择日期';
  else if (isNaN(v) || v <= 0 || v > 120) msg = '请输入有效体重（0.1 - 120 kg）';
  if (msg) {
    err.textContent = msg; err.style.display = 'block';
    valEl.classList.add('invalid');
    toast(msg, 'err');
    return;
  }
  err.style.display = 'none';
  valEl.classList.remove('invalid');
  const exist = db.weights.find(w => w.petId === petId && w.date === d);
  if (exist) exist.value = v;
  else db.weights.push({ id: 'w' + uid(), petId, date: d, value: v });
  save();
  toast(exist ? '该日期的体重已更新' : '体重已记录，趋势图和结论已更新');
  route();
}

function onAddMed(petId) {
  const nameEl = $('#mName'), doseEl = $('#mDose'), err = $('#errMed');
  const name = nameEl.value.trim();
  if (!name) {
    err.textContent = '请填写药品名称'; err.style.display = 'block';
    nameEl.classList.add('invalid');
    toast('请填写药品名称', 'err');
    return;
  }
  err.style.display = 'none';
  nameEl.classList.remove('invalid');
  const dose = doseEl.value.trim() || '遵医嘱';
  const t = todayStr();
  const next = addDays(t, 7);
  db.meds.push({ id: 'm' + uid(), petId, name, dose, recordDate: t, nextDate: next });
  db.reminders.push({
    id: 'r' + uid(), petId, type: 'med', label: name,
    nextDate: next, intervalDays: 7, medName: name,
  });
  save();
  toast(`已添加用药记录，并生成 ${cnDate(next)} 的用药提醒`);
  route();
}

/* ---------- 全局点击代理 ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  const id = el.dataset.id;

  if (a === 'open-pet') { location.hash = '#/pet/' + id; return; }

  if (a === 'toggle-done') {
    const r = db.reminders.find(x => x.id === id);
    if (!r) return;
    // 本次要完成 / 撤销的那一次到期日（当前 nextDate 往前推一个周期）
    const occ = addDays(r.nextDate, -r.intervalDays);
    const i = db.completions.findIndex(c => c.remId === id && c.nextDate === occ);
    if (i >= 0) {
      db.completions.splice(i, 1);
      r.nextDate = occ;    // 取消完成：回滚到原到期日
      toast('已恢复为未完成');
    } else {
      db.completions.push({ remId: id, nextDate: r.nextDate, by: '我' });
      r.nextDate = addDays(r.nextDate, r.intervalDays);   // 自动顺延一个周期
      toast(`${petById(r.petId)?.name || ''}的「${r.label}」完成啦，下次已顺延至 ${cnDate(r.nextDate)}`);
    }
    save();
    route();
    return;
  }

  if (a === 'set-species') {
    addForm.species = el.dataset.v;
    document.querySelectorAll('#speciesSeg button').forEach(b =>
      b.classList.toggle('active', b === el));
    $('#rulePreview').innerHTML = rulePreviewHTML();
    return;
  }

  if (a === 'edit-cycle') { editingCycleId = id; route(); return; }
  if (a === 'cancel-cycle') { editingCycleId = null; route(); return; }
  if (a === 'save-cycle') {
    const r = db.reminders.find(x => x.id === id);
    const v = parseInt($('#cycleInput')?.value, 10);
    if (!r) return;
    if (isNaN(v) || v < 1 || v > 730) { toast('周期需为 1 - 730 之间的天数', 'err'); return; }
    r.intervalDays = v;
    editingCycleId = null;
    save();
    toast(`「${r.label}」周期已更新为${cycleLang(v)}，时间线同步完成`);
    route();
    return;
  }

  if (a === 'gen-share' || a === 'regen-share') {
    if (a === 'regen-share' && db.share && !confirm('重新生成后，之前发给家人的链接将失效，是否需要重新生成？')) return;
    db.share = { token: uid() + uid(), createdAt: todayStr() };
    save();
    toast(a === 'gen-share' ? '共享链接已生成' : '已生成新链接，旧链接失效');
    route();
    return;
  }

  if (a === 'copy-link') {
    const text = $('#shareLink')?.textContent || '';
    const done = () => toast('链接已复制，发给家人即可');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
    return;
  }

  if (a === 'share-done') {
    const r = db.reminders.find(x => x.id === id);
    if (!r) return;
    db.shareDones.push({ remId: id, by: '阿雅', at: new Date().toISOString() });
    save();
    toast(`已标记「${r.label}」由阿雅完成`);
    route();
    return;
  }

  if (a === 'reset-demo') {
    if (!confirm('将清空本机修改，恢复为初始演示数据。确定？')) return;
    resetDemo();
    toast('演示数据已重置');
    location.hash = '#/';
    route();
    return;
  }

  /* 三步引导 */
  if (a === 'guide-skip') { closeGuide(false); return; }
  if (a === 'guide-prev') { openGuide(guideStep - 1); return; }
  if (a === 'guide-next') {
    if (guideStep === 2) { closeGuide(true); return; }
    openGuide(guideStep + 1);
    return;
  }
});

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); }
  catch (e) { toast('复制失败，请手动选择链接复制', 'err'); }
  ta.remove();
}

/* 键盘可访问性：宠物卡片回车打开 */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('.pet-card[data-action]')) {
    location.hash = '#/pet/' + e.target.dataset.id;
  }
});

/* ---------- 启动 ---------- */
window.addEventListener('hashchange', route);
load();
route();
/* 首次打开（localStorage 中无 petcare_v1 数据）→ 弹出三步引导 */
if (firstRun) setTimeout(() => openGuide(0), 700);