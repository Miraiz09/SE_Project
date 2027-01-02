'use strict';

// profile • หลังเข้าสู่ระบบ ดูแลโปรไฟล์ ครอบครัว คลังวิตามิน และผลิตภัณฑ์
// เริ่มที่ personalForm() สำหรับหน้าตา และ saveProfile() สำหรับการตรวจข้อมูล
const Profile = (() => {
  let profileTab = 'personal';
  let vitaminQuery = '';
  let editingElderId = null;

  // elder เป็น true เมื่อเปิดฟอร์มเพิ่มผู้สูงอายุ จึงต้องเริ่มจากช่องว่าง
  // TODO(profile-1) เพิ่มข้อความใต้ช่องที่ผิด เช่น อายุ และใช้ aria-describedby ชี้ไปที่ข้อความ
  function personalForm(elder = false, editingProfile = null) {
    const p = elder ? (editingProfile || {}) : getCurrentUser();
    return `<form id="personal" class="stack" novalidate>
    ${field('ชื่อ', `
  <input type="text" name="displayName"
    maxlength="60" value="${esc(p.name)}"
    placeholder="${elder ? 'เช่น คุณแม่ศิริพร' : 'ชื่อที่ใช้ในแอป'}"
    aria-describedby="name-error">
  <p id="name-error" class="field-error"></p>
`)}
    ${field('อายุ (ปี)', `
  <input type="number" min="1" max="120"
    inputmode="numeric" name="age"
    value="${esc(p.age)}" placeholder="1–120"
    aria-describedby="age-error">
  <p id="age-error" class="field-error"></p>
`)}
    ${field('เพศ', `
  <select name="sex" aria-describedby="sex-error">
    <option value="">เลือกเพศ</option>
    <option value="male" ${p.sex === 'male' ? 'selected' : ''}>ชาย</option>
    <option value="female" ${p.sex === 'female' ? 'selected' : ''}>หญิง</option>
  </select>
  <p id="sex-error" class="field-error"></p>
`)}
    <p class="error" role="alert"></p>
    <button class="primary" type="submit">
  ${icon(elder && !editingProfile ? 'plus' : 'check')}
  ${elder && !editingProfile ? 'เพิ่มโปรไฟล์' : 'บันทึกข้อมูล'}
</button>
  </form>`;
  }
  function profilePage() {
    const user = getCurrentUser(),
      elders = getOwnedElderProfiles();

    const editingProfile = elders.find(
      (ep) => ep.id === editingElderId
    );
    const tabs = [
      ['personal', 'ข้อมูลส่วนตัว'],
      ['caregiver', 'ผู้สูงอายุ'],
      ['settings', 'ตั้งค่า'],
    ];
    let view = '';
    if (profileTab === 'caregiver') {
      view = `<section class="card stack"><h2>โปรไฟล์ผู้สูงอายุ ${us('09')}</h2>${elders.length
          ? elders
            .map(
              (ep) =>
                `<div class="stack">
    <button class="list-row" data-switch="${ep.id}">
      ${avatar(ep)}
      <span>
        ${esc(ep.name)}
        <small>${ep.age} ปี · ${ep.sex === 'male' ? 'ชาย' : 'หญิง'}</small>
      </span>
      ${icon('next')}
    </button>

    <button class="outline" data-edit-elder="${esc(ep.id)}">
      แก้ไขข้อมูล
    </button>
  </div>`
            )
            .join('')
          : empty('ยังไม่มีโปรไฟล์ผู้สูงอายุ')
        }</section>
    <section class="card stack">
  <h2>${editingProfile ? 'แก้ไขโปรไฟล์ผู้สูงอายุ' : 'เพิ่มผู้สูงอายุ'}</h2>
  ${personalForm(true, editingProfile)}

  ${editingProfile ? `
    <button class="outline" id="cancel-edit-elder">
      ยกเลิกการแก้ไข
    </button>
  ` : ''}
</section>`;
    } else if (profileTab === 'settings') {
      view = `<section class="card stack">
      <h2>ขนาดตัวอักษร</h2>
      <div class="filters">${[
          ['normal', 'ปกติ'],
          ['large', 'ใหญ่'],
          ['xlarge', 'ใหญ่มาก'],
        ]
          .map(
            ([k, n]) =>
              `<button data-size="${k}" aria-pressed="${state.fontScale === k}">${n}</button>`
          )
          .join('')}</div>
      <label class="line"><input type="checkbox" id="us-toggle" ${state.showUsBadges ? 'checked' : ''}> แสดงรหัส User Story สำหรับนำเสนองาน</label>
    </section>
    <section class="card stack"><h2>ข้อมูลในเบราว์เซอร์</h2><p>บัญชีและบันทึกเก็บในเบราว์เซอร์นี้สำหรับการสาธิต ใช้ข้อมูลสมมติเท่านั้น</p>
    <button class="outline" data-action="reset">คืนค่าบัญชีตัวอย่างทั้ง 5 บัญชี</button>
    <button class="outline danger" data-action="logout">${icon('logout')}ออกจากระบบ</button></section>`;
    } else {
      view = `<section class="card stack">
      <div class="profile-name">${avatar(user)}<div><h2>${esc(user.name)} ${us('01')}</h2><p>${esc(user.email)}</p></div></div>
      ${personalForm()}</section>
      <section class="card stack"><h2>${icon('target', 24)}เป้าหมายตัวอย่างต่อวัน</h2><p>เป้าหมายปรับตามอายุและเพศของเจ้าของบัญชี</p>
      ${user.age && user.sex
          ? summaryFor(user, day)
            .vitamins.map(
              (v) =>
                `<div class="list-row">${pill(v)}<span>${v.thaiName}</span><strong>${num(v.target)} ${v.unit}</strong></div>`
            )
            .join('')
          : empty('กรอกอายุและเพศให้ครบเพื่อดูเป้าหมาย')
        }</section>`;
    }
    return `${pageHeading('บัญชีของฉัน')}<div class="filters">${tabs.map(([k, n]) => `<button aria-pressed="${k === profileTab}" data-profile="${k}">${n}</button>`).join('')}</div><div class="profile-grid">${view}</div>`;
  }

  // TODO(profile-1) ลองอายุ 0 และ 121 ปี โฟกัสช่องที่ผิดก่อน return โดยไม่ล้างค่าช่องอื่น

  function saveProfile(form) {
    const name = form.elements.displayName.value.trim();
    const age = Number(form.elements.age.value);
    const sex = form.elements.sex.value;

    const nameError = form.querySelector('#name-error');
    const ageError = form.querySelector('#age-error');
    const sexError = form.querySelector('#sex-error');

    nameError.textContent = '';
    ageError.textContent = '';
    sexError.textContent = '';

    let firstError = null;

    if (!name) {
      nameError.textContent = 'กรุณากรอกชื่อ';
      firstError = form.elements.displayName;
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {
      ageError.textContent = 'กรุณากรอกอายุเป็นจำนวนเต็ม 1–120 ปี';

      if (!firstError) {
        firstError = form.elements.age;
      }
    }

    if (!['male', 'female'].includes(sex)) {
      sexError.textContent = 'กรุณาเลือกเพศ';

      if (!firstError) {
        firstError = form.elements.sex;
      }
    }

    if (firstError) {
      firstError.focus();
      return;
    }
    // TODO(profile-2) กรณีแก้ผู้สูงอายุที่มีอยู่แล้ว ให้ตรวจเจ้าของและใช้ id เดิม
    // การเพิ่มคนใหม่เท่านั้นที่สร้างรหัสใหม่ ห้ามเขียนทับข้อมูลของเจ้าของบัญชี
    if (profileTab === 'caregiver') {
      const owner = getCurrentUser();

      if (editingElderId !== null) {
        const elder = state.elderProfiles.find(
          (ep) => ep.id === editingElderId &&
            ep.ownerUserId === owner.id
        );

        if (!elder) {
          toast('ไม่สามารถแก้ไขโปรไฟล์นี้ได้');
          return;
        }

        Object.assign(elder, { name, age, sex });

        editingElderId = null;

        toast('แก้ไขโปรไฟล์ผู้สูงอายุแล้ว');
      } else {
        const id = 'EL_' + Date.now();

        state.elderProfiles.push({
          id, name, sex, age,
          ownerUserId: owner.id
        });

        state.logs[id] = {};

        toast('เพิ่มโปรไฟล์ผู้สูงอายุแล้ว');
      }
    } else {
      Object.assign(getCurrentUser(), { name, age, sex });
      toast('บันทึกข้อมูลและปรับเป้าหมายแล้ว');
    }
    saveState();
    render();
  }

  // Figma 05 และ 13 ค้นหาวิตามินด้วยชื่อ ประโยชน์ หรือแหล่งอาหาร
  function libraryResults() {
    const q = vitaminQuery.trim().toLowerCase();
    const list = DATA.vitamins.filter((v) =>
      [v.thaiName, v.code, v.benefit, ...v.sources].join(' ').toLowerCase().includes(q)
    );
    return `${list.length ? '' : empty('ไม่พบข้อมูลวิตามินดังกล่าว ลองเลือกจากรายการด้านล่าง')}
    <div class="library">${(list.length ? list : DATA.vitamins)
        .map(
          (v) => `<button class="card" data-vitamin="${v.key}">
      <div>${pill(v)}<h2>${v.thaiName}</h2>${icon('next', 19)}</div>
      <p>${v.benefit}</p>
      <div class="source-list">${DATA.foods
              .filter((f) => f[v.key] > 0)
              .sort((a, b) => b[v.key] - a[v.key])
              .slice(0, 3)
              .map(photo)
              .join('')}</div>
    </button>`
        )
        .join('')}</div>`;
  }
  function library() {
    return `${pageHeading(`คลังวิตามิน ${us('06')}`, '', 'เลือกวิตามินเพื่อดูประโยชน์ ข้อควรระวัง และแหล่งอาหาร')}
    ${searchBar('vitamin-search', 'ค้นหาวิตามินหรือประโยชน์ เช่น วิตามิน C หรือ สายตา', vitaminQuery)}
    <div id="library-results">${libraryResults()}</div>`;
  }
  // TODO(profile-3) เชื่อมรายละเอียดวิตามินกับผลิตภัณฑ์และรายการที่เก็บไว้
  // การนำสินค้าออกจากรายการที่เก็บไว้ต้องไม่ลบรายการในสมุดอาหาร
  function vitaminDetail(key) {
    const v = context().vitamins.find((v) => v.key === key);
    const foods = DATA.foods
      .filter((f) => f[key] > 0)
      .sort((a, b) => b[key] - a[key])
      .slice(0, 3);
    show(
      `${pill(v)} ${v.thaiName}`,
      `<div class="stack">
    <p>${v.benefit}</p>
    ${v.target ? `<div class="notice success">เป้าหมายตัวอย่างต่อวัน ${num(v.target)} ${v.unit}</div>` : ''}
    <div><h3>แหล่งอาหาร</h3>${foods
        .map(
          (f) => `
      <button class="list-row" data-food="${f.id}">${photo(f)}<span>${f.name}<small>${f[key]} ${v.unit} / ${portion(f)}</small></span>${icon('next', 16)}</button>`
        )
        .join('')}</div>
    <div><h3>ข้อควรระวัง</h3><p>${v.caution}</p></div>
    <small>ข้อมูลตัวอย่างเพื่อการศึกษา</small>
  </div>`
    );
  }

  function resetLibrary() {
    vitaminQuery = '';
  }
  function resetTab() {
    profileTab = 'personal';
    editingElderId = null;
  }
  function openTab(tab) {
    editingElderId = null;
    profileTab = tab;
    navigate('profile');
  }
  function bind() {
    if ($('cancel-edit-elder')) {
      $('cancel-edit-elder').onclick = () => {
        editingElderId = null;
        render();
      };
    }
    document.querySelectorAll('[data-edit-elder]').forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.editElder;
        const elder = getOwnedElderProfiles().find((ep) => ep.id === id);

        if (!elder) return;

        editingElderId = elder.id;
        render();
      };
    });
    if ($('vitamin-search'))
      $('vitamin-search').oninput = (event) => {
        vitaminQuery = event.target.value;
        $('library-results').innerHTML = libraryResults();
      };
    if ($('personal')) {
      const form = $('personal');

      form.onsubmit = (event) => {
        event.preventDefault();
        saveProfile(event.currentTarget);
      };

      form.elements.displayName.oninput = () => {
        if (form.elements.displayName.value.trim()) {
          form.querySelector('#name-error').textContent = '';
        }
      };

      form.elements.age.oninput = () => {
        const age = Number(form.elements.age.value);

        if (Number.isInteger(age) && age >= 1 && age <= 120) {
          form.querySelector('#age-error').textContent = '';
        }
      };

      form.elements.sex.onchange = () => {
        const sex = form.elements.sex.value;

        if (['male', 'female'].includes(sex)) {
          form.querySelector('#sex-error').textContent = '';
        }
      };
    }
    if ($('us-toggle'))
      $('us-toggle').onchange = (event) => {
        state.showUsBadges = event.target.checked;
        saveState();
      };
  }

  function switchProfile(id) {
    const owner = getCurrentUser();
    if (id !== owner.id && !getOwnedElderProfiles().some((p) => p.id === id)) return;
    $('toast-stack').replaceChildren();
    editingElderId = null;
    state.activeElderId = id === owner.id ? null : id;
    day = today();
    saveState();
    navigate('home');
  }
  const buttons = {
    profile: openTab,
    switch: switchProfile,
    vitamin: vitaminDetail,
    size: (scale) => {
      state.fontScale = scale;
      getCurrentUser().scale = scale;
      saveState();
      render();
    },
  };
  return { profilePage, library, bind, resetLibrary, resetTab, openTab, buttons };
})();
