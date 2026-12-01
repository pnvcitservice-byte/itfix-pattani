# ITFix Pattani · ระบบจองคิวและจัดการงานซ่อมอุปกรณ์ไอที
**แผนกเทคโนโลยีสารสนเทศ วิทยาลัยอาชีวะศึกษาปัตตานี**

Landing Page แบบ One-page เลื่อนยาว สไตล์ Modern Minimal SaaS เพื่อแนะนำระบบจองคิวและบริหารจัดการงานซ่อมอุปกรณ์ไอทีสำหรับนักเรียน นักศึกษา ครู อาจารย์ และบุคลากรภายในวิทยาลัย

---

## 🚀 Tech Stack
- **Framework:** [Next.js](https://nextjs.org/) (App Router) + TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Font:** Google Font "Prompt" / "Noto Sans Thai"
- **Design System:** สไตล์ขาว-ฟ้า (#2563EB, #38BDF8, #F4F9FF, #FFFFFF) ขอบโค้งมน นุ่มนวล Glassmorphism โปร่งสบาย

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)

```text
d:\it-service-hub\
├── src/
│   ├── app/
│   │   ├── globals.css          # สไตล์หลัก, Glassmorphism, Marquee Mask, Keyframes
│   │   ├── layout.tsx           # SEO Metadata ภาษาไทย, OpenGraph, Viewport, Prompt Font
│   │   └── page.tsx             # หน้า Landing Page One-page หลัก รวมทุก Section
│   ├── components/
│   │   ├── Navbar.tsx           # Sticky Header โปร่งใส Blur + เมนูลัด + ปุ่มแจ้งซ่อม
│   │   ├── Hero.tsx             # Headline + Mockup มือถือ 3 เครื่อง (HTML/CSS บริสุทธิ์)
│   │   ├── Steps.tsx            # ส่วน 3 ขั้นตอน แบบ Tab คลิกสลับ Mockup ได้
│   │   ├── Testimonials.tsx     # รีวิว Marquee อัตโนมัติ 2 แถวสวนทางกัน
│   │   ├── Features.tsx         # Bento Grid 6 ฟีเจอร์หลัก (Mini Calendar, Stepper, ฯลฯ)
│   │   ├── Assistant.tsx        # ผู้ช่วยวิเคราะห์อาการเสียเบื้องต้น (Typing Effect + สร้างใบแจ้งซ่อม)
│   │   ├── Stats.tsx            # แดชบอร์ดสถิติ วงกลม SLA %, สัดส่วนงาน, Heatmap รายสัปดาห์
│   │   ├── Cta.tsx              # Banner ปิดท้ายกระตุ้นการใช้งาน "อุปกรณ์เสีย? ให้เราดูแล"
│   │   ├── Footer.tsx           # ข้อมูลแผนก ที่อยู่ เบอร์โทร นโยบายความเป็นส่วนตัว © 2026
│   │   ├── QuickRepairModal.tsx # แบบฟอร์มแจ้งซ่อมและจองคิวจำลอง พร้อมออกบัตรคิว/QR Code
│   │   └── TrackingModal.tsx    # แบบฟอร์มตรวจเช็กสถานะงานซ่อมแบบเรียลไทม์
│   ├── data/
│   │   └── mockData.ts          # จุดรวม Mock Data ทั้งหมด (แก้ไขข้อความ/สถิติได้ง่าย)
│   └── lib/
│       └── utils.ts             # ฟังก์ชัน Classnames Helper (cn)
├── tailwind.config.ts           # การตั้งค่าชุดสี ฟอนต์ แอนิเมชัน เงา และความโค้ง
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## 🛠 วิธีติดตั้งและรันโปรเจกต์ (How to Run)

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. รันโหมด Development สำหรับทดสอบบนเครื่อง
```bash
npm run dev
```
จากนั้นเปิดเบราว์เซอร์ไปที่: `http://localhost:3000`

### 3. ตรวจสอบการ Build สำหรับ Production
```bash
npm run build
npm run start
```

---

## 🎨 จุดเด่นการออกแบบ (Design Highlights)
1. **Hero Section 3-Phone Mockup:** ทำด้วย Tailwind CSS และ HTML ล้วนโดยไม่ต้องพึ่งไฟล์รูปภาพภายนอก มีเอฟเฟกต์ Floating Animation นุ่มนวล
2. **Interactive 3 Steps Tab:** คลิกเลือกขั้นตอนที่ 1, 2 หรือ 3 แล้วการ์ด Mockup ด้านขวาจะสลับข้อมูลตามขั้นตอนนั้นๆ
3. **Infinite Marquee Testimonials:** แถวรีวิว 2 แถวเลื่อนสวนทางกันอย่างต่อเนื่อง และหยุดชั่วคราวเมื่อนำเมาส์ไปชี้ (Hover to pause)
4. **Bento Grid Features:** จัดการแสดงผล 6 ฟีเจอร์หลักด้วยสัดส่วน Asymmetric ที่ทันสมัย รองรับการคลิกวันที่ใน Mini Calendar และขยับ Stepper
5. **AI Triage Assistant:** จำลองระบบแชตผู้ช่วยอัจฉริยะด้วย Typing Animation เอฟเฟกต์พิมพ์ข้อความทีละตัว พร้อมปุ่ม "สร้างใบแจ้งซ่อมจากอาการนี้" ที่จะนำข้อมูลอาการไปกรอกในแบบฟอร์มให้อัตโนมัติ
6. **Live Stats & Heatmap:** แสดง SLA % ด้วย Circular Progress Ring และตาราง Heatmap สีฟ้าไล่เฉดตามความหนาแน่นของงานในแต่ละวัน
7. **Full Accessibility & Responsive:** ออกแบบรองรับ Mobile, Tablet, Desktop พร้อมคำนึงถึง `prefers-reduced-motion`

---

## 📝 การปรับแต่ง Mock Data
หากต้องการแก้ไขข้อมูลตัวอย่าง (เช่น ชื่ออาจารย์, ช่าง, อาการเสีย, สถิติ, หรือรีวิว) สามารถเข้าไปแก้ไขได้โดยตรงที่ไฟล์:
👉 `src/data/mockData.ts` (มีคอมเมนต์กำกับภาษาไทยทุกส่วน)

