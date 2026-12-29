# Three.js Starter App

โปรเจกต์เริ่มต้นแบบเต็มรูปแบบด้วย **Three.js** + **Vite**

## คำสั่งใช้งาน

เปิด Terminal ในโฟลเดอร์นี้ แล้วรันคำสั่ง:

```bash
# เริ่มเซิร์ฟเวอร์พัฒนา (Hot Reload)
npm run dev

# Build สำหรับใช้งานจริง (ไฟล์จะอยู่ที่ dist/)
npm run build

# ทดลองรันไฟล์ที่ build แล้ว
npm run preview
```

> หมายเหตุสำหรับ PowerShell บน Windows: หากขึ้นข้อผิดพลาดเรื่อง Execution Policy เมื่อรัน `npm` ให้ใช้ `npm.cmd` แทน เช่น `npm.cmd run dev`

## โครงสร้างโปรเจกต์

- `index.html` — หน้า HTML หลัก
- `src/main.js` — โค้ดฉาก Three.js (แสง, เงา, `OrbitControls`, `TorusKnotGeometry`)
- `src/style.css` — สไตล์หน้าเว็บ
- `package.json` — รายการแพ็กเกจ (`three`, `vite`) และ scripts
