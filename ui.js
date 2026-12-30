'use strict';

// ไอคอนที่ใช้ร่วมกัน เรียก icon("plus") เพื่อวาดรูปบวก
const strokes = {
  overview:
    'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm11 0h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Zm11 0h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z',
  food: 'M3 3v5a4 4 0 0 0 8 0V3M7 3v18m12 0V3q-5 2-5 10h5',
  chart: 'M3 3v16q0 2 2 2h16M8 15v-4m5 4V5m5 10V8',
  history: 'M3 11a9 9 0 1 1 1 6M3 5v6h6m3-4v5l3 2',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  calendar:
    'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM8 3v4m8-4v4M3 10h18M8 14h.2M12 14h.2M16 14h.2M8 17h.2M12 17h.2',
  bell: 'M6 10a6 6 0 0 1 12 0q0 5 2.2 7H3.8Q6 15 6 10Zm4 10q2 3 4 0M12 4V2',
  user: 'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM4 21q0-7 8-7t8 7',
  users: 'M14 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21q0-7 7-7t7 7m1-17q5 4 0 7m1 3q3 2 3 6',
  leaf: 'M21 3C17 6 4 1 4 13a7 7 0 0 0 7 7c9 0 10-10 10-17ZM3 22l12-12',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  close: 'M6 6l12 12M6 18 18 6',
  down: 'm6 9 6 6 6-6',
  next: 'm9 5 7 7-7 7',
  prev: 'm15 5-7 7 7 7',
  check: 'm4 13 5 5L20 6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  spark: 'M10 3Q10 12 2 13q8 1 8 9 1-8 8-9-7-1-8-10ZM18 2v6m-3-3h6',
  plate: 'M2 14h20M4 14a8 8 0 1 1 16 0m-8-8V4M10 4h4M3 18h18',
  fire: 'M12 2c6 5 2 8 6 9l1-3q3 4 1 9c-2 5-10 7-14 2-5-7 4-10 6-17Z',
  pencil: 'm4 16 12-12a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1ZM14 6l5 5',
  trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5M12 7.6v.2',
  target: 'M22 12a10 10 0 1 1-10-10m5 10a5 5 0 1 1-5-5m0 5 9-9m0 4h-4V3',
  logout: 'M10 4H4v16h6m-1-8h12l-4 4m4-4-4-4',
  tune: 'M3 7h5m4 0h9M8 5v4h4V5ZM3 17h9m4 0h5m-9-2v4h4v-4Z',
  sunrise: 'M2 17h20M4 21h16M7 17a5 5 0 0 1 10 0M12 3v5m-8 0 2 2m14-2-2 2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
};
function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
}

const brand =
  '<img width="38" height="38" src="assets/brand.svg" alt=""><span>Nutri<span>Care</span></span>';
// $('main') ย่อมาจาก document.getElementById('main')
const $ = (id) => document.getElementById(id);
const num = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
const displayDate = (day, style = 'long') =>
  new Date(day + 'T12:00:00').toLocaleDateString('th-TH', {
    day: 'numeric',
    month: style,
    year: 'numeric',
  });
function shiftDate(day, change) {
  const d = new Date(day + 'T12:00:00');
  d.setDate(d.getDate() + change);
  return formatDateKey(d);
}
function nick(p) {
  return esc(p.name.match(/\(([^)-]+)/)?.[1]?.trim() || p.name);
}
function avatar(person) {
  return person.id === 'U_NON'
    ? '<img class="avatar" src="assets/non.svg" alt="">'
    : `<span class="avatar" aria-hidden="true">${esc(person.name.slice(0, 1))}</span>`;
}
// ภาพอาหารเดิม 17 เมนูใช้ไฟล์รวมเดียวกัน เมื่อเพิ่มอาหารเอง ให้ทำภาพสำรองสำหรับเมนูที่ไม่มีรูปด้วย
function photo(food) {
  if (!food || food.missingNutrition || !/^FD(0[1-9]|1[0-7])$/.test(food.id))
    return `<span class="photo missing">${icon('plate', 34)}</span>`;
  const index = parseInt(food.id.slice(2), 10) - 1;
  return `<span class="photo" aria-hidden="true" style="--x:${((index % 4) * 100) / 3}%;--y:${Math.floor(index / 4) * 25}%"></span>`;
}
function iconBtn(action, name, label, extra = '') {
  return `<button class="icon-btn ${extra}" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}">${icon(name)}</button>`;
}
function us(code) {
  return state.showUsBadges ? `<small class="tag">US-${code}</small>` : '';
}
function linkTo(page, label = 'ดูทั้งหมด') {
  return `<button class="link" data-page="${page}">${label}${icon('next', 15)}</button>`;
}
function field(label, content) {
  return `<label class="field"><span>${label}</span>${content}</label>`;
}
function empty(text) {
  return `<div class="empty">${icon('info')}<span>${text}</span></div>`;
}
function vitaminValue(v) {
  return `${num(v.value)} / ${num(v.target)} ${v.unit}`;
}
function codeOf(v) {
  return v.key.slice(3);
}
function pill(v) {
  return `<span class="vit-pill ${v.key}">${codeOf(v)}</span>`;
}
function progress(percent) {
  return `<div class="track"><div style="width:${Math.min(100, percent)}%"></div></div>`;
}
function portion(food, qty = 1) {
  const match = food.unit.match(/^(\d+) (.*)/);
  return match ? `${num(Number(match[1]) * qty)} ${match[2]}` : `${num(qty)} ${food.unit}`;
}
// ใช้หน้าต่างเดียวกับทุกส่วน ตัวอย่าง show("หัวข้อ", "<p>ข้อความ</p>")
// ถ้าข้อความมาจากผู้ใช้ ให้ครอบด้วย esc() ก่อนประกอบเป็น HTML
const dialog = $('dialog');
function show(title, body, wide = false) {
  dialog.classList.toggle('wide', wide);
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2>${iconBtn('close', 'close', 'ปิด')}</div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector('[autofocus]') || dialog.querySelector('button'))?.focus({
    preventScroll: true,
  });
}

function dateBtn() {
  return `<button class="outline date" data-action="calendar">${icon('calendar', 19)}${day === today() ? 'วันนี้, ' : ''}${displayDate(day, 'short')}${icon('down', 16)}</button>`;
}

function pageHeading(title, actions = '', sub = '') {
  return `<div class="page-heading"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>
    <div class="actions">${actions}</div></div>`;
}
const addBtn = () =>
  `<button class="primary" data-action="add">${icon('plus', 21)}บันทึกอาหาร</button>`;

// ช่องค้นหานี้ใช้ร่วมกันทั้งในหน้าค้นอาหารและคลังวิตามิน
function searchBar(id, placeholder, value) {
  return `<label class="search">${icon('search', 22)}<input type="search" id="${id}" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(value)}" autocomplete="off"></label>`;
}
