'use strict';

// ผู้ดูแลส่วน diary รับผิดชอบการเปลี่ยนหน้าและการเชื่อมปุ่ม งานแต่ละคนเริ่มที่ features/ ของตัวเอง
// การกดปุ่มเปลี่ยนค่าในหน่วยความจำ แล้ว render() จะวาดหน้าอีกครั้ง
const navigation = [
  ['home', 'overview', 'ภาพรวม'],
  ['food', 'food', 'อาหาร'],
  ['history', 'chart', 'ประวัติ'],
  ['library', 'book', 'คลังวิตามิน'],
];
let page = 'home';
let day = today();
let preferredMeal = '';
const context = () => summaryFor(getActiveProfile(), day);

// ชื่อด้านซ้ายตรงกับค่าใน data-page ด้านขวาคือฟังก์ชันที่สร้าง HTML ของหน้านั้น
const screens = {
  home: Summary.home,
  food: Search.foodPage,
  history: Summary.tracking,
  summary: Summary.tracking,
  suggestions: Summary.suggestions,
  library: Profile.library,
  profile: Profile.profilePage,
};

function renderHeader(p) {
  const current = page === 'summary' ? 'home' : page === 'suggestions' ? 'food' : page;
  $('header').innerHTML = `<div class="wrap top">
    <button data-page="home" class="brand" aria-label="NutriCare หน้าหลัก">${brand}</button>
    <nav aria-label="หน้าหลัก">${navigation
      .map(
        ([id, symbol, label]) => `
      <button data-page="${id}" ${id === current ? 'aria-current="page"' : ''}>${icon(symbol)}${label}</button>`
      )
      .join('')}</nav>
    <div class="account">
      <button class="bell" aria-label="การแจ้งเตือน" data-action="notifications">${icon('bell', 23)}${Summary.hasNotification(p) ? '<i></i>' : ''}</button>
      <button class="user" data-action="account" aria-label="เมนูโปรไฟล์">${avatar(p)}<strong>${nick(p)}</strong>${icon('down', 16)}</button>
    </div>
  </div>`;
}

// เมื่อกดปุ่ม + จากมื้อใด ให้จำมื้อนั้นจนถึงขั้นเลือกจำนวน
function add(meal = '') {
  navigate('food', meal);
  $('food-search')?.focus({ preventScroll: true });
}

function navigate(to, meal = '') {
  dialog.close();
  preferredMeal = to === 'food' ? meal : '';
  if (to === 'food') Search.reset();
  if (to === 'library') Profile.resetLibrary();
  if (to === 'history') Summary.resetHistory();
  page = to;
  render();
  $('main').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// bind() ผูกช่องกรอกกับโค้ดของเจ้าของหน้าอีกครั้ง เพราะ innerHTML สร้างช่องใหม่ทุกครั้ง
function render() {
  const personal = getCurrentUser();
  const p = getActiveProfile();
  const signedIn = p && state.screenMode === 'app';
  document.documentElement.dataset.fontScale = signedIn ? state.fontScale : 'normal';
  document.body.classList.toggle('auth-mode', !signedIn);
  $('footer').innerHTML = signedIn
    ? '<span>NutriCare</span><span>ข้อมูลโภชนาการและเป้าหมายเป็นตัวอย่างเพื่อการศึกษา</span>'
    : '';
  if (!signedIn) {
    $('header').innerHTML = '';
    $('main').innerHTML = Auth.authPage();
    Auth.bind();
    return;
  }
  renderHeader(p);
  const elder = p.isElder
    ? `<div class="notice success elder">${icon('users')}<span>กำลังดูข้อมูลของ <b>${esc(p.name)}</b></span><button class="link" data-switch="${personal.id}">กลับบัญชีของฉัน</button></div>`
    : '';
  const past =
    day !== today() && !['profile', 'library'].includes(page)
      ? `<div class="notice">${icon('history')}<span>กำลังดูและบันทึกย้อนหลัง ${displayDate(day)}</span><button class="link" data-day="${today()}">กลับมาวันนี้</button></div>`
      : '';
  $('main').innerHTML = elder + past + screens[page](p);
  if (page === 'food') Search.bind();
  if (page === 'profile' || page === 'library') Profile.bind();
}

// data-action="logout" เรียก Auth.actions.logout()
// data-log="FD01" เรียก Diary.buttons.log("FD01") เพิ่มปุ่มใหม่ในไฟล์ของส่วนนั้นได้เลย
const actions = {
  close: () => dialog.close(),
  add: () => add(),
  ...Auth.actions,
  ...Search.actions,
  ...Summary.actions,
  ...Diary.actions,
};
const buttons = {
  page: (to) => {
    if (to === 'profile') Profile.openTab('personal');
    else if (Object.hasOwn(screens, to)) navigate(to);
  },
  ...Auth.buttons,
  ...Profile.buttons,
  ...Search.buttons,
  ...Summary.buttons,
  ...Diary.buttons,
};

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.action) {
    // ปุ่มแก้ไขส่งรหัสรายการต่อท้าย เช่น edit/L01 เพื่อหาแถวที่ต้องการ
    const [command, id] = data.action.split('/');
    if (Object.hasOwn(actions, command)) actions[command](id);
    return;
  }
  for (const key of Object.keys(data)) {
    if (Object.hasOwn(buttons, key)) {
      buttons[key](data[key]);
      return;
    }
  }
});

// แตะพื้นที่นอกกล่องเพื่อปิด
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    dialog.close();
});
render();
