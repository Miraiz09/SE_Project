'use strict';

// search • Figma 06, 13, 15 • เริ่มที่ foodResults() แล้วลองพิมพ์คำว่า กะเพรา
// foodQuery คือคำที่ผู้ใช้พิมพ์ ส่วน category คือหมวดที่เลือก
const Search = (() => {
  let foodQuery = '';
  let category = 'ทั้งหมด';

  function foodResults() {
    const q = foodQuery.trim().toLowerCase();
    const foods = DATA.foods.filter(
      (f) =>
        (category === 'ทั้งหมด' || f.category === category) &&
        (f.name + ' ' + f.category).toLowerCase().includes(q)
    );
    // TODO(search-1) ให้แสดงจำนวนที่ค้นเจอจาก foods.length เหนือรายการ
    // ครอบข้อความที่คนพิมพ์ด้วย esc() เช่นเดียวกับตัวอย่างกรณีไม่พบอาหาร
    // TODO(search-3) เพิ่มปุ่มสร้างอาหารจากคำค้น แล้วส่ง id ใหม่เข้าแบบฟอร์มในส่วน diary
    return foods.length
      ? `<div class="tiles">${foods.map((food) => foodTile(food)).join('')}</div>`
      : empty(
          `ไม่พบข้อมูลอาหารที่ค้นหา ${esc(foodQuery)} <button class="link" data-action="clear-search">ล้างตัวกรอง</button>`
        );
  }
  function foodPage() {
    const cats = ['ทั้งหมด', ...new Set(DATA.foods.map((f) => f.category))];
    return `${pageHeading(`ค้นหาอาหาร ${us('02')}`, dateBtn() + linkTo('suggestions', 'อาหารแนะนำ'), preferredMeal ? `เพิ่มอาหารสำหรับมื้อ${esc(preferredMeal)}` : '')}
    ${searchBar('food-search', 'ค้นหาชื่ออาหาร เช่น ข้าวต้มปลา กะเพรา ส้ม', foodQuery)}
    <div class="filters">${cats.map((c) => `<button data-category="${c}" aria-pressed="${category === c}">${c}</button>`).join('')}</div>
    <div id="food-results">${foodResults()}</div>`;
  }

  // data-food ใช้เปิดรายละเอียด ส่วน data-log เปิดหน้าบันทึกใน features/diary
  // การ์ดนี้ใช้บนหน้าค้นหาและหน้าแนะนำอาหาร ดูจอทั้งสองหน้าหลังแก้
  function foodTile(food, v = null) {
    const details = food.missingNutrition
      ? 'ไม่มีข้อมูลโภชนาการ'
      : `${num(food.kcal)} kcal · ${portion(food)}`;
    return `<article class="tile ${v ? 'recommend' : ''}">
    <button class="tile-info" data-food="${food.id}">${photo(food)}
      <div class="tile-text"><strong>${esc(food.name)}</strong>
        ${
          v
            ? `<div class="source ${v.key}"><i></i>${v.thaiName}</div><span>${num(food[v.key])} ${v.unit} / ${portion(food)}</span>`
            : `<span>${details}</span>${
                food.missingNutrition
                  ? ''
                  : `<div class="vit-tags">${DATA.vitamins
                      .filter((n) => food[n.key] > 0)
                      .map((n) => pill(n))
                      .join('')}</div>`
              }`
        }
      </div>
    </button>
    <button class="add-round" aria-label="บันทึก${esc(food.name)}" data-log="${food.id}">${icon('plus', 18)}</button>
  </article>`;
  }

  // TODO(search-2) ขยายรายละเอียดตาม Figma 06 โดยใช้ข้อมูลตาม id บนหน้าตาเดียวกัน
  function foodDetail(id) {
    const f = getFood(id);
    if (!f) return;
    show(
      esc(f.name),
      `<div class="stack"><div class="food-intro">${photo(f)}<div><h3>${f.category}</h3><p>${portion(f)} ${f.kcal !== null ? '· ' + num(f.kcal) + ' kcal' : ''}</p></div></div>
    ${
      f.missingNutrition
        ? empty('ไม่มีข้อมูลวิตามินและแคลอรี่ของอาหารรายการนี้')
        : `<div>${DATA.vitamins.map((v) => `<div class="list-row">${pill(v)}<span>${v.thaiName}</span><strong>${f[v.key]} ${v.unit}</strong></div>`).join('')}</div>`
    }
    <button class="primary" data-log="${id}">${icon('plus')}บันทึกอาหาร</button></div>`
    );
  }

  function bind() {
    // เปลี่ยนเฉพาะผลลัพธ์เพื่อให้พิมพ์ต่อได้โดยเคอร์เซอร์ยังอยู่ในช่อง
    $('food-search').oninput = (event) => {
      foodQuery = event.target.value;
      $('food-results').innerHTML = foodResults();
    };
  }
  function reset() {
    foodQuery = '';
    category = 'ทั้งหมด';
  }
  const actions = {
    'clear-search': () => {
      reset();
      render();
      $('food-search').focus();
    },
  };
  const buttons = {
    food: foodDetail,
    category: (value) => {
      category = value;
      render();
    },
  };
  return { foodPage, foodTile, bind, reset, actions, buttons };
})();
