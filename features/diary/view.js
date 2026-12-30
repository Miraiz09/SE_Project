'use strict';

// diary • Figma 08, 14 • สมุดอาหาร จัดการมื้อ และแก้ย้อนหลัง
// ปุ่ม + ที่หน้าค้นหาส่งแค่รหัสเมนูมาให้ logDialog() ระบบอ้างอิง day และ getActiveProfile()
// ชื่ออาหารหรือหน่วยที่ผู้ใช้กรอกเองในอนาคตต้องผ่าน esc() ก่อนนำไปแสดง
const Diary = (() => {
  // TODO(diary-3) อ่านรายการมื้อแยกตามโปรไฟล์และวัน แล้วแสดงมื้อว่างที่ผู้ใช้ตั้งชื่อ
  // ปรับการตรวจมื้อใน model.js ให้รองรับมื้อที่สร้างเองด้วย
  function mealPanel(s) {
    return `<section class="card meals">
    <div class="section-head"><h2>มื้ออาหาร${day === today() ? 'วันนี้' : ''} ${us(getActiveProfile().isElder ? '10' : '03')}</h2>${page === 'history' ? addBtn() : linkTo('history', 'ดูประวัติ')}</div>
    ${!s.entries.length && page === 'history' ? empty('ยังไม่มีข้อมูลอาหารในวันที่เลือก') : ''}
    ${MEALS.map((meal, i) => {
      const items = s.entries.filter((e) => e.meal === meal);
      const foods = items.map((item) => getFood(item.foodId)).filter(Boolean);
      const total = items.reduce(
        (sum, item) => sum + (getFood(item.foodId)?.kcal || 0) * item.qty,
        0
      );
      const picture = foods[0];
      const timeIcon = ['sunrise', 'sun', 'moon'][i];
      return `<div class="meal-row">
        <button class="meal-info" data-meal="${esc(meal)}">
          ${picture ? photo(picture) : `<span class="photo blank">${icon(timeIcon, 26)}</span>`}
          <div class="meal-label"><strong>มื้อ${esc(meal)}</strong><span>${foods.length ? foods.map((f) => esc(f.name)).join(' · ') : 'ยังไม่ได้บันทึก'}</span></div>
          <span class="calories">${foods.some((f) => !f.missingNutrition) ? `<b>${num(total)}</b> kcal` : '—'}</span>
        </button>
        <button class="add-round" aria-label="เพิ่มอาหารมื้อ${esc(meal)}" data-add-meal="${esc(meal)}">${icon('plus', 19)}</button>
      </div>`;
    }).join('')}
  </section>`;
  }

  // เมื่อยังไม่มีรายการให้เปิดหน้าค้นหาพร้อมจำชื่อมื้อไว้
  function mealDetail(meal) {
    const entries = context().entries.filter((e) => e.meal === meal);
    if (!entries.length) return add(meal);
    show(
      `มื้อ${esc(meal)}`,
      `<div class="stack"><p>${displayDate(day)} · ${nick(getActiveProfile())}</p><div>
    ${entries
      .map((e) => {
        const f = getFood(e.foodId);
        return `<div class="list-row">${photo(f)}<span><strong>${esc(f.name)}</strong><small>${portion(f, e.qty)} · ${f.missingNutrition ? 'ไม่มีข้อมูล' : num(f.kcal * e.qty) + ' kcal'}</small></span>
        ${iconBtn('edit/' + e.id, 'pencil', 'แก้ไข' + f.name)}${iconBtn('remove/' + e.id, 'trash', 'ลบ' + f.name, 'danger')}</div>`;
      })
      .join('')}</div>
    <button class="primary" data-add-meal="${esc(meal)}">${icon('plus')}เพิ่มอาหารมื้อ${esc(meal)}</button></div>`
    );
  }

  // TODO(diary-1) ใส่ปุ่ม type="button" สำหรับเลือก 0.5, 1 และ 2 หน่วยใกล้ช่อง qty
  // เปลี่ยนตัวเลขแล้วเรียก estimate() เดิม เพื่อให้ยอดตัวอย่างเปลี่ยนก่อนบันทึก
  function logDialog(id, entry = null) {
    const food = getFood(id),
      profile = getActiveProfile();
    const hour = new Date().getHours();
    const meal =
      entry?.meal || preferredMeal || (hour < 11 ? 'เช้า' : hour < 16 ? 'กลางวัน' : 'เย็น');
    show(
      entry ? 'แก้ไขมื้ออาหาร' : 'บันทึกอาหาร',
      `<form id="log-form" class="stack" novalidate>
    <div class="food-intro">${photo(food)}<div><h3>${esc(food.name)}</h3><p>${nick(profile)} · ${displayDate(day, 'short')}</p></div></div>
    <fieldset><legend>มื้ออาหาร</legend><div class="choices">
      ${MEALS.map((m) => `<label><input type="radio" name="meal" value="${m}" ${m === meal ? 'checked' : ''}><span>${m}</span></label>`).join('')}
    </div></fieldset>
    <div><label for="qty">ปริมาณ (${portion(food)} ต่อหน่วย)</label>
      <div class="qty"><button type="button" data-step="-0.5" aria-label="ลดปริมาณ">${icon('minus')}</button>
      <input type="number" id="qty" name="qty" inputmode="decimal" min="0.01" step="0.01" max="20" value="${entry?.qty ?? 1}">
      <button type="button" data-step="0.5" aria-label="เพิ่มปริมาณ">${icon('plus')}</button></div></div>
    <div class="notice ${food.missingNutrition ? '' : 'success'}" id="estimate"></div>
    <p class="error" role="alert"></p><button class="primary" type="submit">${icon('check')}${entry ? 'บันทึกการแก้ไข' : 'บันทึกมื้ออาหาร'}</button>
  </form>`
    );
    const form = $('log-form');
    const estimate = () => {
      const qty = Number($('qty').value);
      $('estimate').textContent = food.missingNutrition
        ? 'ไม่มีข้อมูลวิตามินและแคลอรี่'
        : qty > 0 && qty <= 20
          ? `${portion(food, qty)} · พลังงาน ${num(food.kcal * qty)} kcal`
          : 'ระบุปริมาณที่ถูกต้อง';
    };
    estimate();
    $('qty').oninput = estimate;
    form.querySelectorAll('[data-step]').forEach(
      (btn) =>
        (btn.onclick = () => {
          $('qty').value = Math.max(
            0.5,
            Math.min(20, round2(Number($('qty').value) + Number(btn.dataset.step)))
          );
          estimate();
        })
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      const q = Number(form.elements.qty.value);
      // entry มีค่าเมื่อแก้รายการเก่า ส่ง entry.id เดิมเพื่อป้องกันการเพิ่มซ้ำ
      if (
        q !== round2(q) ||
        !updateLog(profile.id, day, entry?.id, {
          foodId: id,
          meal: form.elements.meal.value,
          qty: q,
        })
      ) {
        return (form.querySelector('.error').textContent =
          'เลือกมื้ออาหารและระบุปริมาณ 0.01–20 หน่วย ทศนิยมไม่เกินสองตำแหน่ง');
      }
      navigate(page === 'history' ? 'history' : 'home');
      toast(`บันทึก${esc(food.name)}ในมื้อ${form.elements.meal.value}แล้ว`);
    };
  }

  // TODO(diary-2) ก่อนลบให้เก็บรายการเดิม วันที่ และโปรไฟล์ไว้เพื่อให้ผู้ใช้กดคืนรายการได้
  function confirmDelete(entry) {
    const p = getActiveProfile(),
      f = getFood(entry.foodId);
    show(
      'ลบรายการอาหาร',
      `<div class="stack"><p>ลบ${esc(f.name)} ${portion(f, entry.qty)} จากมื้อ${esc(entry.meal)}ของ${nick(p)}หรือไม่</p>
    <div class="actions"><button class="outline" data-meal="${esc(entry.meal)}">ยกเลิก</button><button class="primary red" id="delete">ลบรายการ</button></div></div>`
    );
    $('delete').onclick = () => {
      if (!updateLog(p.id, day, entry.id, null)) return;
      dialog.close();
      render();
      toast('ลบรายการอาหารแล้ว');
    };
  }

  function chooseDate() {
    show(
      'เลือกวันที่',
      `<form class="stack" id="pick-date">
    ${field('วันที่บันทึก', `<input type="date" id="date-field" required min="1900-01-01" max="${today()}" value="${day}">`)}
    <div class="filters"><button type="button" data-day="${today()}">วันนี้</button><button type="button" data-day="${offsetDateKey(-1)}">เมื่อวาน</button></div>
    <button type="submit" class="primary">แสดงข้อมูล</button></form>`
    );
    $('pick-date').onsubmit = (e) => {
      e.preventDefault();
      setDay($('date-field').value);
    };
  }
  function setDay(d) {
    day = d;
    Summary.resetHistory();
    dialog.close();
    render();
  }

  function editEntry(id) {
    const entry = context().entries.find((item) => item.id === id);
    if (entry) logDialog(entry.foodId, entry);
  }
  function deleteEntry(id) {
    const entry = context().entries.find((item) => item.id === id);
    if (entry) confirmDelete(entry);
  }
  const buttons = {
    log: (id) => logDialog(id),
    meal: mealDetail,
    addMeal: (meal) => add(meal),
    day: setDay,
  };
  const actions = { calendar: chooseDate, edit: editEntry, remove: deleteEntry };
  return { mealPanel, buttons, actions };
})();
