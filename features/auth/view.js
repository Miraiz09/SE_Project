'use strict';

// auth • Figma 09, 10, 11 • เริ่มที่ authPage() และ authSubmit()
// ลองเปิดรูปโปรไฟล์ > เปลี่ยนบัญชี / สมัครสมาชิก ใช้ข้อมูลสมมติเท่านั้น
// ตัวแปรในวงเล็บนี้มีไว้สำหรับหน้าบัญชี ไม่ปะปนกับตัวแปรของเพื่อน
const Auth = (() => {
  let authMode = 'login';

  // TODO(auth-1) ในฟอร์มด้านล่าง เพิ่มช่องยืนยันรหัสผ่านหลังช่อง pw เฉพาะตอน signup เป็น true
  // ใช้ชื่อ confirmPw แล้วเปรียบเทียบค่าตอนกดส่งใน authSubmit() ทดสอบทั้งจอคอมและมือถือ
  function authPage() {
    const signup = authMode === 'register';
    const buttonText = signup ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
    const passwordType = signup ? 'new-password' : 'current-password';
    const nameField = signup
      ? field('ชื่อ', '<input name="displayName" autocomplete="nickname" required maxlength="60">')
      : '';

    // ส่วนนี้เปลี่ยนตามบัญชีที่ใช้ทดลอง จึงแยกไว้จากฟอร์ม
    const accounts = demoAccounts
      .map(
        (person) => `
      <button class="list-row" data-demo="${person.id}">
        ${avatar(person)}
        <span>${nick(person)}<small>${person.persona}</small></span>
        ${icon('next')}
      </button>`
      )
      .join('');

    return `<div class="auth">
      <section class="card stack">
        <div class="brand">${brand}</div>
        <div class="filters">
          <button aria-pressed="${!signup}" data-auth="login">เข้าสู่ระบบ</button>
          <button aria-pressed="${signup}" data-auth="register">สมัครสมาชิก</button>
        </div>
        <form id="auth" class="stack">
          ${nameField}
          ${field('อีเมล', '<input type="email" name="email" required autocomplete="username" placeholder="name@example.com">')}
          ${field('รหัสผ่าน', `<input type="password" minlength="6" name="pw" required autocomplete="${passwordType}" placeholder="อย่างน้อย 6 ตัวอักษร">`)}
          <p class="error" role="alert"></p>
          <button class="primary" type="submit">${buttonText}</button>
          <small>บัญชีทดลองในเครื่องนี้เท่านั้น โปรดใช้ข้อมูลและรหัสผ่านสมมติ</small>
        </form>
      </section>
      <section class="card stack">
        <h2>ลองใช้บัญชีตัวอย่าง</h2>
        <div>${accounts}</div>
        ${getCurrentUser() ? '<button class="outline" data-action="resume">กลับไปที่บัญชีเดิม</button>' : ''}
      </section>
    </div>`;
  }

  // หลังสร้างบัญชีใหม่ ให้ส่งต่อไปกรอกโปรไฟล์ในส่วน profile
  // TODO(auth-2) ใส่ขั้นรหัสจำลอง 6 หลักก่อนสร้างบัญชี รองรับย้อนกลับและลองใหม่
  function enterAccount(user, first = false) {
    $('toast-stack').replaceChildren();
    state.currentUserId = user.id;
    state.screenMode = 'app';
    state.activeElderId = null;
    state.fontScale = user.scale || (user.autoLargeFont ? 'xlarge' : 'normal');
    Profile.resetTab();
    day = today();
    saveState();
    navigate(first ? 'profile' : 'home');
  }

  // ตัวช่วยของเว็บเดิม ใช้สำหรับเดโมบนเครื่องเท่านั้น ไม่ต้องแก้เพื่อทำฟอร์ม
  async function passRecord(pw, salt = crypto.getRandomValues(new Uint8Array(16))) {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(pw),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: new Uint8Array(salt), iterations: 600000, hash: 'SHA-256' },
      key,
      256
    );
    return { salt: Array.from(salt), check: btoa(String.fromCharCode(...new Uint8Array(derived))) };
  }
  // หยุดการส่งฟอร์มเมื่อข้อมูลผิด แล้วแสดงข้อความภายในฟอร์มนี้
  async function authSubmit(form) {
    const err = form.querySelector('.error');
    const email = form.elements.email.value.toLowerCase().trim(),
      pw = form.elements.pw.value;
    const name = form.elements.displayName?.value.trim();
    const match = state.users.find((u) => u.email.toLowerCase() === email);
    const submit = form.querySelector('button[type=submit]');
    submit.disabled = true;
    try {
      if (authMode === 'register') {
        // TODO(auth-1) เช็ก form.elements.confirmPw.value ตรงนี้ก่อนสร้างบัญชี
        if (!name) return (err.textContent = 'กรุณาระบุชื่อ');
        if (match) return (err.textContent = 'อีเมลนี้มีในระบบแล้ว');
        const user = {
          id: 'U_' + Date.now(),
          email,
          name,
          age: null,
          sex: '',
          ...(await passRecord(pw)),
        };
        if (!form.isConnected) return;
        state.users.push(user);
        state.logs[user.id] = {};
        enterAccount(user, true);
      } else {
        const valid =
          match &&
          (match.demo
            ? pw === 'password123'
            : match.salt && (await passRecord(pw, match.salt)).check === match.check);
        if (!valid) return (err.textContent = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
        if (form.isConnected) enterAccount(match);
      }
    } catch {
      err.textContent = 'เปิดผ่าน localhost หรือ HTTPS เพื่อใช้บัญชีทดลอง';
    } finally {
      submit.disabled = false;
    }
  }

  // TODO(auth-3) เมนูบัญชีของฉัน ข้อตกลง ความเป็นส่วนตัว และลืมรหัสผ่าน
  // data-profile ส่งต่อให้ Profile.openTab() ส่วน data-action="logout" ทำงานในไฟล์นี้
  function accountMenu() {
    const user = getCurrentUser(),
      elders = getOwnedElderProfiles(),
      current = getActiveProfile();
    show(
      'โปรไฟล์',
      `<div class="stack">
    <div>${[user, ...elders]
      .map(
        (ep) => `<button class="list-row" data-switch="${ep.id}">
      ${avatar(ep)}<span>${esc(ep.name)}<small>${ep === user ? 'บัญชีของฉัน' : 'ผู้สูงอายุในความดูแล'}</small></span>
      ${ep.id === current.id ? icon('check') : icon('next', 16)}</button>`
      )
      .join('')}</div>
    <div>${[
      ['personal', 'user', 'แก้ไขข้อมูลส่วนตัว'],
      ['caregiver', 'users', 'จัดการผู้สูงอายุ'],
      ['settings', 'tune', 'ตั้งค่าการแสดงผล'],
    ]
      .map(
        ([k, s, t]) =>
          `<button class="list-row" data-profile="${k}">${icon(s)}<span>${t}</span>${icon('next', 16)}</button>`
      )
      .join('')}
    <button class="list-row" data-action="logout">${icon('logout')}<span>ออกจากระบบ</span></button></div>
    <button class="outline" data-action="accounts">เปลี่ยนบัญชี / สมัครสมาชิก</button></div>`
    );
  }

  function resetDemo() {
    show(
      'คืนค่าข้อมูลตัวอย่าง',
      `<div class="stack"><p>รายการอาหาร ข้อมูลส่วนตัว และโปรไฟล์ผู้สูงอายุในบัญชีตัวอย่างทั้ง 5 จะกลับเป็นค่าเริ่มต้น บัญชีที่สมัครเองจะยังอยู่</p>
    <div class="actions"><button class="outline" data-action="close">ยกเลิก</button><button class="primary red" id="reset">คืนค่า</button></div></div>`
    );
    $('reset').onclick = () => {
      const defaults = buildInitialState(),
        ids = defaults.users.map((u) => u.id);
      const isDemo = (p) => ids.includes(p.ownerUserId);
      state.users = [...defaults.users, ...state.users.filter((u) => !ids.includes(u.id))];
      state.elderProfiles.filter(isDemo).forEach((p) => delete state.logs[p.id]);
      state.elderProfiles = [
        ...defaults.elderProfiles,
        ...state.elderProfiles.filter((p) => !isDemo(p)),
      ];
      Object.assign(state.logs, defaults.logs);
      enterAccount(getCurrentUser());
      toast('คืนค่าข้อมูลตัวอย่างแล้ว');
    };
  }

  function bind() {
    $('auth').onsubmit = (event) => {
      event.preventDefault();
      authSubmit(event.currentTarget);
    };
  }

  function logout() {
    $('toast-stack').replaceChildren();
    state.currentUserId = null;
    state.activeElderId = null;
    state.screenMode = 'auth';
    authMode = 'login';
    saveState();
    navigate('home');
  }

  // ปุ่มเปลี่ยนโหมดกับปุ่มเลือกบัญชีตัวอย่างยังใช้ได้ แม้ยังไม่ได้ทำหน้าสมัครครบทุกขั้น
  const buttons = {
    auth: (mode) => {
      authMode = mode;
      render();
    },
    demo: (id) => {
      const user = state.users.find((u) => u.id === id && u.demo);
      if (user) enterAccount(user);
    },
  };
  const actions = {
    account: accountMenu,
    logout,
    reset: resetDemo,
    accounts: () => {
      authMode = 'login';
      state.screenMode = 'auth';
      navigate('home');
    },
    resume: () => {
      state.screenMode = 'app';
      navigate('home');
    },
  };
  return { authPage, bind, buttons, actions };
})();
