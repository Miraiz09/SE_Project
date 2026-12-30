'use strict';

// summary • ภาพรวม สรุปวิตามิน คำแนะนำ ประวัติรายวันและ 7 วัน
// เริ่มที่ home() เพื่อดูว่าหน้าประกอบจากอะไร แล้วไปที่ vitaminPanel()
// context() จะส่งข้อมูลเฉพาะโปรไฟล์และวันที่เลือกมาให้ในตัวแปร s
const Summary = (() => {
  let historyMode = 'daily';

  function home(p) {
    const s = context();
    return `${pageHeading(`สวัสดี, ${nick(p)} <span class="wave" aria-hidden="true">👋</span>`, dateBtn() + addBtn())}
    ${nutritionNotice(s)}
    <div class="dashboard">
      ${energyPanel(s, p)}${vitaminPanel(s)}
      ${Diary.mealPanel(s)}${recommendations(s)}
    </div>`;
  }

  // ถ้าขาดข้อมูลอายุหรือเพศ ให้พาไปกรอกก่อนเปรียบเทียบ
  const missingProfile = () =>
    `<div class="notice">${icon('info')}<span>กรอกอายุและเพศเพื่อดูเป้าหมายวิตามินของคุณ</span>${linkTo('profile', 'กรอกข้อมูล')}</div>`;
  function nutritionNotice(s) {
    return (
      (!s.target ? missingProfile() : '') +
      (s.totals.missingItems.length
        ? `<div class="notice">${icon('info')}<span>ไม่มีข้อมูลวิตามินและแคลอรี่ของ ${esc([...new Set(s.totals.missingItems)].join(', '))} จึงไม่รวมรายการนี้ในยอดสรุป</span></div>`
        : '')
    );
  }

  function energyPanel(s, p) {
    const energy = s.totals.kcal,
      goal = s.target?.kcal;
    const percent = goal ? Math.round((100 * energy) / goal) : 0;
    const count = new Set(s.entries.map((item) => item.meal)).size;
    return `<section class="energy">
    <img src="assets/bowl.webp" alt="" class="bowl">
    <div class="energy-copy">
      <h2><span class="flame">${icon('fire', 23)}</span>พลังงานที่ได้รับ ${us(p.isElder ? '11a' : '04a')}</h2>
      <div class="measure"><b>${num(energy)}</b> ${goal ? `/ ${num(goal)} ` : ''}kcal</div>
      ${goal ? `${progress(percent)}<div class="energy-legend"><span>${energy <= goal ? 'เหลืออีก' : 'เกินเป้า'} <b>${num(Math.abs(goal - energy))}</b> kcal</span><strong>${percent}%</strong></div>` : ''}
      <div class="metrics"><span>${icon('food', 18)}<b>${count}</b> มื้อ</span><span>${icon('plate', 21)}<b>${s.entries.length}</b> รายการ</span></div>
    </div>
  </section>`;
  }

  // หนึ่งแถวต่อหนึ่งวิตามิน หน้าภาพรวมใช้แบบสั้น หน้ารายละเอียดส่ง full เป็น true
  function vitaminRow(v, full) {
    const hasTarget = v.target != null;
    const amount = hasTarget ? vitaminValue(v) : `${num(v.value)} ${v.unit}`;
    const percent = hasTarget ? `<b class="percent">${num(v.pct)}%</b>` : '';
    let status = '';

    // TODO(summary-1) ถ้ามีเป้าหมายให้แสดงจำนวนที่ขาดพร้อมหน่วยในหน้ารายละเอียด
    // v.value คือยอดที่ได้รับ v.target คือเป้าหมาย v.unit คือหน่วย ทดสอบกรณีเกินเป้าด้วย
    if (full && hasTarget) {
      const done = v.pct >= 100;
      const message = done ? 'ถึงปริมาณแนะนำ' : 'น้อยกว่าค่าแนะนำ';
      status = `<span class="status ${done ? 'done' : ''}">${message}</span>`;
    }

    return `<button class="vit-row ${v.key}" data-vitamin="${v.key}">
      ${pill(v)}
      <div class="vit-value">
        <div><strong>${v.thaiName}</strong><span>${amount}</span></div>
        ${hasTarget ? progress(v.pct) : ''}
      </div>
      ${percent}
      ${status}
    </button>`;
  }

  function vitaminPanel(s, full = false) {
    const title = day === today() ? 'วิตามินวันนี้' : 'วิตามินที่ได้รับ';
    const link = full ? linkTo('library', 'คลังวิตามิน') : linkTo('summary', 'ดูรายละเอียด');
    const rows = s.vitamins.map((v) => vitaminRow(v, full)).join('');
    return `<section class="card vitamins ${full ? 'full' : ''}">
      <div class="section-head">
        <h2>${title} ${us(getActiveProfile().isElder ? '11b' : '04b')} ${us('05')}</h2>
        ${link}
      </div>
      <div class="vit-list">${rows}</div>
    </section>`;
  }

  // TODO(summary-2) ทดลองเพิ่มคำอธิบายว่า ถ้าเลือกเมนูนี้ 1 หน่วย จะเหลืออีกเท่าไร
  // ใช้ค่า food[v.key] จากข้อมูลเดิม กดเพิ่มแล้วส่งไปแบบฟอร์มเดียวกับหน้าค้นหา
  function recommendations(s) {
    const foods = suggested(s.vitamins);
    return `<section class="card recommendations">
    <div class="section-head"><h2>อาหารแนะนำ ${us('07')}</h2>${foods.length ? linkTo('suggestions') : ''}</div>
    ${
      !s.target
        ? empty('รอข้อมูลอายุและเพศ')
        : foods.length
          ? `<div class="tiles mini">${foods
              .slice(0, 3)
              .map(({ food, v }) => Search.foodTile(food, v))
              .join('')}</div>`
          : complete()
    }
  </section>`;
  }
  function complete() {
    return `<div class="notice success">${icon('check')}<span>ไม่พบวิตามินที่ได้รับต่ำกว่าปริมาณแนะนำ คุณได้รับวิตามินครบถ้วนแล้ว${day === today() ? 'ในวันนี้' : 'ในวันที่เลือก'}</span></div>`;
  }

  function suggestions() {
    const s = context(),
      offers = suggested(s.vitamins);
    return `${pageHeading('อาหารแนะนำ', dateBtn(), 'เลือกเมนูที่ช่วยเพิ่มวิตามินที่ยังไม่ถึงเป้าหมาย')}
    ${nutritionNotice(s)}
    ${
      !s.target
        ? ''
        : !offers.length
          ? complete()
          : offers
              .map(({ v }) => {
                const picks = DATA.foods
                  .filter((f) => !f.missingNutrition && f[v.key] > 0)
                  .sort((a, b) => b[v.key] - a[v.key])
                  .slice(0, 4);
                return `<section class="group"><h2>${pill(v)} ${v.thaiName} <span class="sub">ได้รับ ${v.pct}% · อีก ${num(v.target - v.value)} ${v.unit} ถึงเป้าหมาย</span></h2>
        <div class="tiles">${picks.map((f) => Search.foodTile(f, v)).join('')}</div></section>`;
              })
              .join('')
    }`;
  }

  // TODO(summary-3) แยกวันที่ไม่มีบันทึกออกจากวันที่ข้อมูลสารอาหารไม่ครบในประวัติ 7 วัน
  function week(p) {
    const days = Array.from({ length: 7 }, (_, i) => shiftDate(day, i - 6));
    const series = days.map((d) => summaryFor(p, d));
    const max = Math.max(1, ...series.map((s) => s.totals.kcal));
    return `<div class="stack">
    <section class="card"><div class="section-head"><h2>พลังงานในรอบ 7 วัน</h2><span class="sub">kcal</span></div>
      <div class="week-chart">${series
        .map(
          (s, i) => `
        <button data-day="${days[i]}" aria-label="${displayDate(days[i])} ${num(s.totals.kcal)} kcal">
          <span>${s.entries.length ? num(Math.round(s.totals.kcal)) : '–'}</span>
          <i style="height:${Math.round((100 * s.totals.kcal) / max)}px"></i>
          ${Number(days[i].slice(-2))}</button>`
        )
        .join('')}</div>
      <p class="sub">${displayDate(days[0], 'short')} – ${displayDate(day, 'short')} · เลือกวันที่เพื่อดูมื้ออาหาร</p>
    </section>
    <section class="card"><div class="section-head"><h2>สัดส่วนวิตามินต่อเป้าหมาย</h2></div>
      <div class="table-wrap"><table><thead><tr><th>วันที่</th>${DATA.vitamins.map((v) => `<th>${pill(v)}</th>`).join('')}</tr></thead>
      <tbody>${series.map((s, i) => `<tr><th><button class="link" data-day="${days[i]}">${Number(days[i].slice(-2))}/${Number(days[i].slice(5, 7))}</button></th>${s.vitamins.map((v) => `<td>${s.entries.length && v.target ? `${num(v.pct)}%` : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    </section></div>`;
  }
  function tracking(p) {
    const s = context(),
      detail = page === 'summary';
    return `${pageHeading(detail ? 'สรุปโภชนาการ' : `ประวัติอาหาร ${us(p.isElder ? '12' : '08')}`, dateBtn())}
    ${
      detail
        ? ''
        : `<div class="filters">${[
            ['daily', 'รายวัน'],
            ['weekly', '7 วันล่าสุด'],
          ]
            .map(
              ([k, n]) =>
                `<button data-period="${k}" aria-pressed="${historyMode === k}">${n}</button>`
            )
            .join('')}</div>`
    }
    ${
      !detail && historyMode === 'weekly'
        ? week(p)
        : `${nutritionNotice(s)}
    <div class="stack">
      ${detail ? '' : Diary.mealPanel(s)}
      ${vitaminPanel(s, true)}
      <div class="card energy-line"><h2>พลังงานรวม</h2><strong>${num(s.totals.kcal)} ${s.target ? `/ ${num(s.target.kcal)}` : ''} kcal</strong></div>
      ${detail ? recommendations(s) : ''}
    </div>`
    }`;
  }

  // ข้อความเตือนใช้ยอดของวันนี้ แม้ผู้ใช้กำลังดูประวัติวันอื่น
  function hasNotification(p) {
    const s = summaryFor(p, today());
    return (
      state.readNotice !== `${p.id}/${today()}/${s.entries.length}` &&
      (!s.target || !s.entries.length || suggested(s.vitamins).length)
    );
  }

  function notifications() {
    const p = getActiveProfile(),
      s = summaryFor(p, today());
    state.readNotice = `${p.id}/${today()}/${s.entries.length}`;
    saveState();
    renderHeader(p);
    const low = suggested(s.vitamins);
    const content = !s.target
      ? missingProfile()
      : !s.entries.length
        ? `<p>วันนี้ยังไม่ได้บันทึกอาหาร</p><button class="primary" data-action="today-food">บันทึกมื้อแรก</button>`
        : !low.length
          ? complete()
          : `<p>วิตามินที่ยังไม่ถึงเป้าหมายวันนี้</p><div>${low.map(({ v }) => `<div class="list-row">${pill(v)}<span>${v.thaiName}</span><strong>${v.pct}%</strong></div>`).join('')}</div><button class="primary" data-action="today-suggest">ดูอาหารแนะนำ</button>`;
    show('การแจ้งเตือน', `<div class="stack">${content}</div>`);
  }

  function resetHistory() {
    historyMode = 'daily';
  }
  const buttons = {
    period: (mode) => {
      historyMode = mode;
      render();
    },
  };
  const actions = {
    notifications,
    'today-suggest': () => {
      day = today();
      navigate('suggestions');
    },
    'today-food': () => {
      day = today();
      add();
    },
  };
  return { home, tracking, suggestions, hasNotification, resetHistory, buttons, actions };
})();
