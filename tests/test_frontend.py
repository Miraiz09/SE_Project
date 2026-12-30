"""ทดสอบเว็บชุดตั้งต้นด้วย Python, Playwright และ Chrome บนเครื่องผู้ทดสอบ"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import sys

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'test-results'

class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):
        pass

def screenshot(page,name):
    OUT.mkdir(exist_ok=True)
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(OUT/(name+'.png')),full_page=True,animations='disabled')

def scenario(browser,width,url,shots=False):
    errors=[]
    page=browser.new_page(viewport={'width':width,'height':844 if width<500 else 900})
    page.set_default_timeout(5000)
    page.on('pageerror',lambda exc: errors.append(str(exc)))
    page.on('requestfailed',lambda r: errors.append(str(r.url)))
    page.goto(url)
    L=page.locator
    C=page.click
    def check(name,shot=False):
        assert page.evaluate('document.documentElement.scrollWidth')==width, (name,width,'overflow')
        if shots and shot: screenshot(page,f'{name}-{width}')
        assert not errors, errors
    expect(L('.measure b')).to_have_text('1,326')
    check('home',True)
    # ค้นหาแล้วกรอกจำนวนผิด แก้และบันทึก ลองเปิดใหม่และลบ
    C('.page-heading [data-action=add]')
    check('food',True)
    L('#food-search').fill('ไม่มีเลย')
    expect(L('#food-results')).to_contain_text('ไม่พบข้อมูลอาหารที่ค้นหา')
    L('#food-search').fill('<b>ทดสอบ</b>')
    expect(L('#food-results')).to_contain_text('<b>ทดสอบ</b>')
    C('[data-action=clear-search]')
    C('[data-category="ผลไม้"]')
    assert L('.tile').count()==4
    C('[data-category="ทั้งหมด"]')
    L('#food-search').fill('กะเพรา')
    assert L('.tile').count()==1
    C('[data-food=FD01]')
    check('detail')
    C('dialog [data-log=FD01]')
    check('add',True)
    C('.choices label:last-child')
    L('#qty').fill('0')
    C('#log-form [type="submit"]')
    expect(L('#log-form .error')).to_contain_text("0.01")
    L('#qty').fill('1')
    C('[data-step="0.5"]')
    expect(L('#qty')).to_have_value('1.5')
    C('#log-form [type="submit"]')
    expect(L('.measure b')).to_have_text('2,151')
    page.reload()
    expect(L('.measure b')).to_have_text('2,151')
    C('[data-meal="เย็น"]')
    L('dialog [data-action^="edit/"]').last.click()
    L('#qty').fill('0.5')
    C('#log-form [type="submit"]')
    expect(L('.measure b')).to_have_text('1,601')
    C('[data-meal="เย็น"]')
    L('dialog [data-action^="remove/"]').last.click()
    C('#delete')
    expect(L('.measure b')).to_have_text('1,326')
    # ดูสรุปและคลังวิตามิน แล้วเพิ่มรายการในวันย้อนหลัง
    C('[data-page=summary]')
    check('summary',True)
    C('[data-vitamin=vitC]')
    expect(L('#dialog')).to_contain_text('ข้อควรระวัง')
    page.keyboard.press('Escape')
    C('nav [data-page=library]')
    check('library',True)
    L('#vitamin-search').fill('zzz')
    expect(L('#library-results')).to_contain_text('ไม่พบข้อมูลวิตามินดังกล่าว')
    L('#vitamin-search').fill('วิตามิน D')
    expect(L('#library-results .card')).to_have_count(1)
    C('nav [data-page=history]')
    C('[data-period=weekly]')
    check('weekly',True)
    C('.week-chart button:first-child')
    expect(L('#main')).to_contain_text('ยังไม่มีข้อมูลอาหารในวันที่เลือก')
    C('[data-add-meal="กลางวัน"]')
    C('[data-log=FD01]')
    expect(L('[name=meal]:checked')).to_have_value('กลางวัน')
    C('#log-form [type="submit"]')
    C('[data-add-meal="เย็น"]')
    C('[data-log=FD02]')
    C('#log-form [type="submit"]')
    expect(L('.measure b')).to_have_text('930')
    C('[data-action=add]')
    C('[data-log=FD99]')
    C('#log-form [type=submit]')
    expect(L('.measure b')).to_have_text('930')
    expect(L('#main')).to_contain_text('ไม่มีข้อมูลวิตามินและแคลอรี่')
    C('.date')
    C('#pick-date [data-day]:first-child')
    expect(L('.measure b')).to_have_text('1,326')
    C('[data-action=notifications]')
    C('[data-action=today-suggest]')
    check('suggestions')
    C('[data-action=account]')
    C('[data-profile=personal]')
    # เปลี่ยนข้อมูล สลับโปรไฟล์ และสลับบัญชี
    check('profile',True)
    L('#personal [name=age]').fill('0')
    C('#personal button')
    expect(L('#personal .error')).to_contain_text('1–120')
    L('#personal [name=age]').fill('75')
    C('#personal button')
    expect(L('#main')).to_contain_text('800 IU')
    C('[data-profile=caregiver]')
    L('[name=displayName]').fill('คุณยาย')
    L('[name=age]').fill('74')
    L('[name=sex]').select_option('female')
    C('#personal button')
    C('[data-switch^=EL_]')
    expect(L('.measure b')).to_have_text('0')
    C('[data-action=add]')
    C('[data-log=FD13]')
    C('#log-form [type=submit]')
    expect(L('.measure b')).to_have_text('78')
    C('[data-switch=U_NON]')
    expect(L('.measure b')).to_have_text('1,326')
    C('[data-action=account]')
    C('[data-action=accounts]')
    check('accounts',True)
    C('[data-demo=U_MINNIE]')
    C('[data-action=account]')
    expect(L('#dialog')).not_to_contain_text('คุณยาย')
    C('[data-switch=EL_MOM_PORN]')
    expect(L('.measure b')).to_have_text('478')
    C('[data-action=account]')
    C('[data-action=logout]')
    # ใช้บัญชีสมมติเฉพาะรอบนี้ เมื่อเพิ่มขั้นยืนยันให้ปรับขั้นตอนนี้ด้วย
    C('[data-auth=register]')
    L('[name=displayName]').fill('ทดสอบ')
    L('[name=email]').fill('test@example.local')
    L('[name=pw]').fill('demo-only')
    if L('[name=confirmPw]').count():
        L('[name=confirmPw]').fill('demo-only')
    C('#auth button[type=submit]')
    expect(L('#personal')).to_be_visible()
    C('nav [data-page=home]')
    expect(L('#main')).to_contain_text('กรอกอายุและเพศ')
    C('.notice [data-page=profile]')
    L('[name=age]').fill('20')
    L('[name=sex]').select_option('male')
    C('#personal button')
    C('[data-profile=settings]')
    C('[data-size=xlarge]')
    C('[data-action=logout]')
    L('[name=email]').fill('test@example.local')
    L('[name=pw]').fill('demo-only')
    C('#auth button[type=submit]')
    expect(L('h1')).to_contain_text('ทดสอบ')
    assert 'demo-only' not in page.evaluate('JSON.stringify(localStorage)')
    check("large",True)
    C('[data-action=account]')
    C('[data-action=accounts]')
    C('[data-demo=U_NON]')
    C('[data-action=account]')
    C('[data-profile=settings]')
    C('[data-action=reset]')
    C('#reset')
    expect(L('.measure b')).to_have_text('1,326')
    # จำลอง 20 รายการเพื่อทดสอบการวาดยอดและกรณีถึงเป้าหมายทุกตัว
    ms=page.evaluate("""async () => {
      const p=getActiveProfile();
      state.logs[p.id][day]=Array.from({length:20},(_,i)=>({id:'T'+i,foodId:['FD03','FD05','FD12','FD15','FD09'][i%5],qty:1,meal:MEALS[i%3]}));
      const start=performance.now();
      render();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return performance.now()-start;
    }""")
    expect(L('.recommendations')).to_contain_text('ได้รับวิตามินครบถ้วน')
    assert ms < 3000
    check('20-items')
    print(f'{width}px passed, 20 item render {ms:.1f} ms',flush=True)
    page.close()

if __name__=='__main__':
    # สร้างเซิร์ฟเวอร์ชั่วคราวโดยใช้พอร์ตว่าง ปิดอัตโนมัติเมื่อจบทดสอบ
    with ThreadingHTTPServer(('127.0.0.1',0),Site) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            url=f'http://127.0.0.1:{server.server_port}/'
            if '--file' in sys.argv:
                url=(ROOT/'index.html').as_uri()
            browser=pw.chromium.launch(channel='chrome',headless=True)
            for width in (360,390,768,1366):
                scenario(browser,width,url,'--shots' in sys.argv)
            browser.close()
        finally:
            server.shutdown()
