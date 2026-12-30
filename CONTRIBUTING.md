# ส่งงานกับทีมผ่าน GitHub Desktop

## โค้ดของทีมอยู่ที่ไหน

ทีมใช้ [Miraiz09/SE_Project](https://github.com/Miraiz09/SE_Project) ร่วมกันทั้ง 5 คน เลือกบัญชี GitHub ที่ได้รับเชิญและกดรับคำเชิญก่อนส่งงานขึ้น repo

- **เพิ่งเริ่ม** ให้ clone ตามข้อ 2 เพื่อดึงโค้ดพร้อมประวัติของทีม
- **เคย clone ตอนมีแค่ README** เลือก `SE_Project` ใน GitHub Desktop แล้วเริ่มที่ข้อ 3 หากมีงานค้างอยู่ ให้เก็บงานบน branch ของตัวเองก่อนสลับไป `main`
- **เริ่มใบงาน** เปิด [Issues → New issue](https://github.com/Miraiz09/SE_Project/issues/new/choose) เลือกงานของส่วนที่ได้รับมอบหมาย ตรวจดูก่อนว่าเพื่อนเปิด Issue ไว้แล้วหรือยัง
- **Repo นี้เป็น Public** ใช้ข้อมูลสมมติในภาพประกอบ เก็บข้อมูลส่วนตัว ลิงก์แก้ไข Figma และรหัสผ่านไว้นอกไฟล์ที่ส่งขึ้น GitHub

## สมาชิกทุกคน

1. ลงชื่อเข้าใช้ GitHub Desktop ด้วยบัญชีตัวเอง ที่ Windows เปิด File → Options → Git ตรวจชื่อผู้เขียนกับอีเมลที่ยืนยันแล้ว หรือใช้ noreply ของบัญชีตัวเอง
2. เลือก File → Clone repository → URL วาง `https://github.com/Miraiz09/SE_Project.git` กด Clone แล้วเปิดโฟลเดอร์นี้ใน VS Code
3. เลือก `main` แล้ว Fetch origin และ Pull origin หากมีข้อมูลใหม่ สร้าง New Branch จาก `main` ตามตารางด้านล่าง
4. เปิดใบงานของตัวเอง ดู `TODO` เลือกทำทีละอย่าง แล้วลองหน้าเว็บจริงก่อนบันทึกงาน
5. กลับมาที่ Changes ตรวจชื่อผู้เขียนกับไฟล์ที่เปลี่ยน ใส่ Summary อธิบายสิ่งที่ทำ กด Commit to ชื่อ branch ของเรา แล้ว Publish branch ครั้งแรก ครั้งต่อไปใช้ Push origin
6. เปิด commit บน GitHub ดูว่าเป็นชื่อเรา จากนั้นเปิด Pull Request (PR) เข้า `main` ใส่ลิงก์ Issue วิธีลองและภาพสองขนาด ถ้าเพื่อนเจอจุดผิดให้แก้แล้ว push เข้า branch เดิม
7. ให้เพื่อนที่กำหนดลองตามขั้นตอนและเขียนผล เมื่อผ่านให้คนรวมงานใช้ Create a merge commit หาก repo อนุญาต เพื่อคง commit ย่อยบน `main` แล้วตรวจประวัติบน GitHub อีกครั้ง

| ส่วนที่ดูแล | Branch แรก | ส่วนที่ช่วยทดสอบ |
|---|---|---|
| `auth` | `feat/auth` | `profile` |
| `profile` | `feat/profile` | `search` |
| `search` | `feat/search` | `summary` |
| `summary` | `feat/summary` | `diary` |
| `diary` | `feat/diary` | `auth` |

**จังหวะ commit** ให้บันทึกตามสิ่งที่ทำเสร็จจริง เช่น เพิ่มหน้าตาใหม่ เชื่อมปุ่มให้ทำงาน หรือแก้กรณีข้อมูลผิด ไม่ต้องแยกไฟล์เพื่อเพิ่มจำนวน commit ถ้ามี conflict ให้เปิดโค้ดเทียบกับเจ้าของไฟล์ก่อนรวม หลีกเลี่ยงการเขียนทับประวัติของทีม

**หลักฐานตอนส่ง** ให้แต่ละคนส่งลิงก์ PR ลิงก์ commit ที่อธิบายได้ และผลทดสอบไว้ใน Issue ของตนเอง ดูภาพรวมในโฟลเดอร์ที่อัปเดต `main` แล้วด้วยคำสั่งนี้

```powershell
git shortlog -sn --no-merges main
git log --graph --oneline --decorate main
```

[@Miraiz09](https://github.com/Miraiz09) สร้าง repo และ [@peeraphonza1](https://github.com/peeraphonza1) นำโครงเว็บจากต้นแบบของทีมเข้ามา ให้สมาชิกแต่ละคนใช้บัญชีของตัวเองบันทึกส่วนที่พัฒนาต่อ

อ่านเพิ่มจาก GitHub เรื่อง [ชื่อผู้เขียน](https://docs.github.com/en/desktop/configuring-and-customizing-github-desktop/configuring-git-for-github-desktop) · [การส่ง commit](https://docs.github.com/en/desktop/making-changes-in-a-branch/committing-and-reviewing-changes-to-your-project-in-github-desktop) · [วิธีรวม PR](https://docs.github.com/en/pull-requests/reference/pull-request-merges)
