'use strict';

// ส่วน diary ดูแลข้อมูลที่ใช้ร่วมกันทุกหน้า ใช้ชื่อแยกเพื่อไม่เขียนทับข้อมูลของเว็บต้นแบบ
// ผู้ใช้หนึ่งคนอาจดูแลหลายโปรไฟล์ เลือกโปรไฟล์ก่อนอ่านบันทึกอาหารเสมอ
const STORAGE_KEY = 'nutricare_team_starter_v1';
const DATA = window.NUTRICARE_DATA;
// TODO(diary-3) มื้อว่างต้องแยกตามโปรไฟล์กับวัน อย่าเพิ่มชื่อมื้อใหม่ลงในรายการกลางของทุกคน
const MEALS = ['เช้า', 'กลางวัน', 'เย็น'];

function formatDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function offsetDateKey(days) {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return formatDateKey(dt);
}

function today() {
  return offsetDateKey(0);
}

function round2(val) {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

// แปลงอักขระพิเศษ เช่น < และ > เป็นข้อความก่อนใส่ใน HTML
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ข้อมูลสำหรับลองเว็บครั้งแรก แก้ที่นี่แล้วลองในหน้าต่างส่วนตัวเพื่อเห็นข้อมูลชุดใหม่
function buildInitialState() {
  const today = offsetDateKey(0);
  const d1 = offsetDateKey(-1);
  const d2 = offsetDateKey(-2);
  const d3 = offsetDateKey(-3);

  return {
    screenMode: 'app',
    currentUserId: 'U_NON',
    activeElderId: null, // null คือกำลังดูบัญชีเจ้าของเอง
    fontScale: 'normal',
    showUsBadges: false,

    users: [
      {
        id: 'U_NON',
        email: 'non@nutricare.th',
        demo: true,
        name: 'นนทนันท์ (นนท์)',
        persona: 'นักศึกษา (20 ปี)',
        age: 20,
        sex: 'male',
      },
      {
        id: 'U_NA',
        email: 'na@nutricare.th',
        demo: true,
        name: 'พิมลพัชร (นา)',
        persona: 'พนักงานออฟฟิศ (55 ปี)',
        age: 55,
        sex: 'female',
      },
      {
        id: 'U_NAT',
        email: 'nat@nutricare.th',
        demo: true,
        name: 'ธิปไตย (แน็ต)',
        persona: 'นักกีฬา (25 ปี)',
        age: 25,
        sex: 'male',
      },
      {
        id: 'U_PORN',
        email: 'porn@nutricare.th',
        demo: true,
        name: 'ศิริพร (คุณพร)',
        persona: 'ผู้สูงอายุ (70 ปี)',
        age: 70,
        sex: 'female',
        autoLargeFont: true,
      },
      {
        id: 'U_MINNIE',
        email: 'minnie@nutricare.th',
        demo: true,
        name: 'กาญจนา (มินนี่ - Caregiver)',
        persona: 'ผู้ดูแลผู้สูงอายุ (40 ปี)',
        age: 40,
        sex: 'female',
      },
    ],

    // US-09 และ NFR-02 แยกโปรไฟล์ผู้สูงอายุตามบัญชีเจ้าของในเดโม
    elderProfiles: [
      {
        id: 'EL_MOM_PORN',
        ownerUserId: 'U_MINNIE',
        name: 'คุณแม่ศิริพร (คุณพร)',
        age: 70,
        sex: 'female',
      },
    ],

    // Food logs keyed by profileId -> dateKey -> [{ id, foodId, meal, qty }]
    logs: {
      U_NON: {
        [today]: [
          { id: 'L0', foodId: 'FD03', meal: 'เช้า', qty: 1 },
          { id: 'L1', foodId: 'FD01', meal: 'กลางวัน', qty: 1 },
          { id: 'L2', foodId: 'FD02', meal: 'เย็น', qty: 1 },
          { id: 'L3', foodId: 'FD09', meal: 'เย็น', qty: 1 },
        ],
        [d1]: [
          { id: 'L4', foodId: 'FD04', meal: 'กลางวัน', qty: 1 },
          { id: 'L5', foodId: 'FD05', meal: 'เย็น', qty: 1 },
        ],
      },
      U_NA: {
        [today]: [
          { id: 'L6', foodId: 'FD14', meal: 'เช้า', qty: 1 },
          { id: 'L7', foodId: 'FD13', meal: 'เช้า', qty: 1 },
          { id: 'L8', foodId: 'FD12', meal: 'กลางวัน', qty: 1 },
          { id: 'L9', foodId: 'FD05', meal: 'เย็น', qty: 1 },
        ],
      },
      U_NAT: {
        [today]: [
          { id: 'L10', foodId: 'FD04', meal: 'กลางวัน', qty: 1 },
          { id: 'L11', foodId: 'FD01', meal: 'เย็น', qty: 1 },
          { id: 'L12', foodId: 'FD13', meal: 'เช้า', qty: 2 },
        ],
        [d1]: [
          { id: 'L13', foodId: 'FD17', meal: 'กลางวัน', qty: 1 },
          { id: 'L14', foodId: 'FD08', meal: 'เย็น', qty: 1 },
        ],
        [d2]: [
          { id: 'L15', foodId: 'FD06', meal: 'เช้า', qty: 1 },
          { id: 'L16', foodId: 'FD12', meal: 'เย็น', qty: 1 },
        ],
        [d3]: [
          { id: 'L17', foodId: 'FD04', meal: 'กลางวัน', qty: 1 },
          { id: 'L18', foodId: 'FD11', meal: 'เย็น', qty: 1 },
        ],
      },
      U_PORN: {
        [today]: [
          { id: 'L19', foodId: 'FD03', meal: 'เช้า', qty: 1 },
          { id: 'L20', foodId: 'FD13', meal: 'กลางวัน', qty: 1 },
          { id: 'L21', foodId: 'FD07', meal: 'เย็น', qty: 1 },
        ],
      },
      U_MINNIE: {
        [today]: [
          { id: 'L22', foodId: 'FD17', meal: 'กลางวัน', qty: 1 },
          { id: 'L23', foodId: 'FD09', meal: 'เย็น', qty: 1 },
        ],
      },
      EL_MOM_PORN: {
        [today]: [
          { id: 'L24', foodId: 'FD03', meal: 'เช้า', qty: 1 },
          { id: 'L25', foodId: 'FD13', meal: 'เช้า', qty: 1 },
          { id: 'L26', foodId: 'FD07', meal: 'กลางวัน', qty: 1 },
        ],
        [d1]: [
          { id: 'L27', foodId: 'FD03', meal: 'เช้า', qty: 1 },
          { id: 'L28', foodId: 'FD11', meal: 'เย็น', qty: 1 },
        ],
      },
    },
  };
}

let state = loadState();
const demoAccounts = buildInitialState().users;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && parsed.logs) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Unable to open stored NutriCare data');
  }
  return buildInitialState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('บันทึกในเครื่องไม่ได้');
  }
}

function toast(text) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const node = document.createElement('div');
  node.className = 'toast-msg';
  node.textContent = text;
  stack.replaceChildren(node);
  setTimeout(() => node.remove(), 2200);
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

// ใช้กรองข้อมูลในเดโมเท่านั้น ระบบที่ใช้งานจริงต้องตรวจสิทธิ์บนเซิร์ฟเวอร์ด้วย
function getOwnedElderProfiles() {
  const user = getCurrentUser();
  if (!user) return [];
  return (state.elderProfiles || []).filter((ep) => ep.ownerUserId === user.id);
}

function getActiveProfile() {
  const user = getCurrentUser();
  if (!user) return null;
  if (state.activeElderId) {
    const elder = (state.elderProfiles || []).find(
      (ep) => ep.id === state.activeElderId && ep.ownerUserId === user.id
    );
    if (elder) {
      return { ...elder, isElder: true, avatar: '👵' };
    }
    // ถ้าไม่พบโปรไฟล์ที่บัญชีนี้ดูแล ให้กลับมาที่เจ้าของบัญชี
    state.activeElderId = null;
  }
  return { ...user, isElder: false };
}

// TODO(search-3) เมื่อเพิ่มเมนูที่สร้างเอง ให้ค้นรายการของเจ้าของด้วย และเก็บ ID ไม่ซ้ำเมนูเดิม
function getFood(foodId) {
  return DATA.foods.find((f) => f.id === foodId) || null;
}

// state.logs[รหัสโปรไฟล์][วันที่] เก็บรายการของคนนั้นในวันนั้น ใช้ YYYY-MM-DD ตามเวลาเครื่อง
function getDayLogs(profileId, dateKey) {
  return (state.logs[profileId] && state.logs[profileId][dateKey]) || [];
}

/**
 * คำนวณผลรวมวิตามินและแคลอรี่ (US-04a, US-04b, US-11a, US-11b)
 * แยกตรวจรายการอาหารที่ไม่มีข้อมูลในฐานข้อมูล (missingNutrition) ตามกรณีผิดพลาด!
 */
function computeNutritionSummary(profileId, dateKey) {
  const entries = getDayLogs(profileId, dateKey);
  const result = {
    totalItems: entries.length,
    kcal: 0,
    vitA: 0,
    vitB1: 0,
    vitC: 0,
    vitD: 0,
    vitE: 0,
    missingItems: [],
  };

  entries.forEach((entry) => {
    const food = getFood(entry.foodId);
    if (!food) {
      result.missingItems.push(entry.foodId);
      return;
    }
    if (
      food.missingNutrition ||
      !Number.isFinite(food.kcal) ||
      DATA.vitamins.some((v) => !Number.isFinite(food[v.key]))
    ) {
      result.missingItems.push(food.name);
      return; // ไม่นำไปรวมในการคำนวณตาม Acceptance Criteria กรณีผิดพลาด!
    }
    const q = Number(entry.qty) || 0;
    result.kcal += food.kcal * q;
    result.vitA += food.vitA * q;
    result.vitB1 += food.vitB1 * q;
    result.vitC += food.vitC * q;
    result.vitD += food.vitD * q;
    result.vitE += food.vitE * q;
  });

  ['kcal', 'vitA', 'vitB1', 'vitC', 'vitD', 'vitE'].forEach((k) => {
    result[k] = round2(result[k]);
  });
  return result;
}

// คืนรายการ ผลรวม เป้าหมาย และวิตามินให้หน้าสรุป อ่านจากฟังก์ชันนี้เพื่อลดการคำนวณซ้ำ
// ใช้ค่าจำลองเพื่อสาธิต ห้ามใช้กำหนดเป้าหมายสุขภาพจริง
function summaryFor(profile, day) {
  const entries = getDayLogs(profile.id, day);
  const totals = computeNutritionSummary(profile.id, day);
  const target = DATA.getRecommendedByAgeSex(profile.age, profile.sex);
  const vitamins = DATA.vitamins.map((v) => {
    const value = totals[v.key],
      goal = target?.[v.key];
    const pct = goal ? (100 * value) / goal : null;
    return {
      ...v,
      value,
      target: goal,
      pct: goal ? (value < goal ? Math.min(99, Math.round(pct)) : Math.round(pct)) : null,
    };
  });
  return { entries, totals, target, vitamins };
}

// เลือกเมนูที่มีวิตามินซึ่งยังไม่ถึงเป้าหมาย และหลีกเลี่ยงการแนะนำเมนูเดิมซ้ำ
function suggested(vitamins) {
  const seen = new Set();
  const result = [];
  const low = vitamins.filter((v) => v.target && v.value < v.target).sort((a, b) => a.pct - b.pct);
  for (const v of low) {
    const choices = DATA.foods.filter(
      (f) => !f.missingNutrition && f[v.key] > 0 && !seen.has(f.id)
    );
    choices.sort((a, b) => b[v.key] - a[v.key]);
    if (choices.length) {
      seen.add(choices[0].id);
      result.push({ v, food: choices[0] });
    }
  }
  return result;
}

// เพิ่มเมื่อไม่มี id แก้เมื่อส่ง id เดิม และลบเมื่อส่ง id พร้อม entry = null
// ตัวอย่างรายการ { foodId: 'FD01', meal: 'กลางวัน', qty: 1 }
// ห้ามส่งรหัสเมนูแทน id ของรายการ เพราะในมื้อเดียวกันอาจบันทึกเมนูเดิมหลายครั้ง
function updateLog(profileId, day, id, entry) {
  const active = getActiveProfile();
  if (!active || profileId !== active.id || day > today()) return false;
  if (!id && !entry) return false;
  if (
    entry &&
    (!getFood(entry.foodId) ||
      !MEALS.includes(entry.meal) ||
      !Number.isFinite(entry.qty) ||
      entry.qty <= 0 ||
      entry.qty > 20 ||
      round2(entry.qty) !== entry.qty)
  )
    return false;
  const daily = (state.logs[profileId] ??= {});
  const logs = (daily[day] ??= []);
  if (id) {
    const index = logs.findIndex((item) => item.id === id);
    if (index === -1) return false;
    if (entry) logs[index] = { ...entry, id };
    else logs.splice(index, 1);
  } else if (entry) {
    logs.push({ ...entry, id: 'M_' + (crypto.randomUUID?.() ?? Date.now()) });
  }
  saveState();
  return true;
}
