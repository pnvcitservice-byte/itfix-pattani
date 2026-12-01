// ==============================================================================
// ITFix Pattani - Shared PNVC Data, Supabase Helper & Gemini AI Helper
// ==============================================================================

window.ITFIX_DATA = {
  EDUCATION_LEVELS: [
    { value: "ปวช.", label: "ปวช. (ประกาศนียบัตรวิชาชีพ)" },
    { value: "ปวส.", label: "ปวส. (ประกาศนียบัตรวิชาชีพชั้นสูง)" },
    { value: "ครู / เจ้าหน้าที่ / บุคลากร", label: "ครู / เจ้าหน้าที่ / บุคลากร" },
  ],

  DEPARTMENTS_BY_LEVEL: (function () {
    const PNVC_14 = [
      "แผนกวิชาเทคโนโลยีสารสนเทศ (IT)",
      "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล",
      "แผนกวิชาการบัญชี",
      "แผนกวิชาการตลาด",
      "แผนกวิชาการจัดการสำนักงาน",
      "แผนกวิชาธุรกิจค้าปลีก",
      "แผนกวิชาการโรงแรม",
      "แผนกวิชาการท่องเที่ยว",
      "แผนกวิชาอาหารและโภชนาการ",
      "แผนกวิชาคหกรรมศาสตร์ / แฟชั่นและสิ่งทอ",
      "แผนกวิชาวิจิตรศิลป์",
      "แผนกวิชาการออกแบบ",
      "แผนกวิชาดิจิทัลกราฟิก",
      "บุคลากร / อาจารย์ / งานบริหารทั่วไป",
    ];
    return {
      "ปวช.": PNVC_14,
      "ปวส.": PNVC_14,
      "ครู / เจ้าหน้าที่ / บุคลากร": PNVC_14,
    };
  })(),

  STATUS_OPTIONS: [
    { value: "waiting_dropoff", label: "รอรับเครื่อง", badge: "bg-slate-100 text-slate-700 border-slate-200" },
    { value: "checking", label: "กำลังตรวจเช็ก", badge: "bg-blue-50 text-blue-700 border-blue-200" },
    { value: "repairing", label: "กำลังซ่อม/รออะไหล่", badge: "bg-amber-50 text-amber-700 border-amber-200" },
    { value: "completed", label: "ซ่อมเสร็จแล้ว (รอรับคืน)", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { value: "delivered", label: "ส่งมอบเรียบร้อย", badge: "bg-teal-50 text-teal-700 border-teal-200" },
  ],

  QUICK_SYMPTOMS: [
    { label: "คอมเปิดไม่ติด ไฟไม่ขึ้น", query: "คอมพิวเตอร์ตั้งโต๊ะเปิดไม่ติดเลย กดปุ่ม Power แล้วพัดลมไม่หมุน ไฟหน้าเคสไม่สว่างครับ" },
    { label: "จอฟ้า บลูสกรีน (BSOD)", query: "โน้ตบุ๊กเปิดใช้งานแล้วขึ้นจอฟ้า Blue Screen บ่อยมากแล้วรีสตาร์ทเองครับ" },
    { label: "ปริ้นเตอร์ดึงกระดาษติด", query: "เครื่องพิมพ์ Epson ดึงกระดาษติดบ่อยและพิมพ์สีเพี้ยนเป็นเส้นค่ะ" },
    { label: "โปรเจคเตอร์ภาพไม่ขึ้น", query: "โปรเจคเตอร์ห้องเรียนเปิดติดแต่ไม่มีสัญญาณภาพขึ้นจอครับ" },
  ],

  DEVICE_LABELS: {
    notebook: "โน้ตบุ๊ก",
    pc: "คอมฯ ตั้งโต๊ะ",
    printer: "เครื่องพิมพ์",
    projector: "โปรเจคเตอร์",
  },

  DEVICE_MODELS_BY_TYPE: {
    notebook: [
      "Lenovo IdeaPad",
      "Lenovo ThinkPad",
      "Lenovo Legion",
      "ASUS VivoBook",
      "ASUS TUF Gaming",
      "ASUS ROG",
      "Acer Aspire",
      "Acer Nitro 5",
      "HP Pavilion",
      "HP Victus",
      "Dell Inspiron",
      "Dell Latitude",
      "MSI Modern",
      "MSI Katana",
      "MacBook Air",
      "MacBook Pro",
    ],
    pc: [
      "Dell OptiPlex",
      "HP ProDesk",
      "HP EliteDesk",
      "Lenovo ThinkCentre",
      "Acer Veriton",
      "ASUS ExpertCenter",
      "คอมพิวเตอร์ประกอบ (Custom PC)",
      "เครื่อง All-in-One (AIO)",
    ],
    printer: [
      "Epson EcoTank L3210",
      "Epson L3110",
      "Epson L5290",
      "Brother DCP-T420W",
      "Brother DCP-T520W",
      "Brother HL-L2320D",
      "Canon PIXMA G2010",
      "Canon G3010",
      "HP Smart Tank 580",
      "HP LaserJet Pro",
    ],
    projector: [
      "Epson EB-X06",
      "Epson EB-E01",
      "Epson EB-S41",
      "BenQ MS550",
      "BenQ MX560",
      "Acer X1128H",
      "ViewSonic PA503S",
      "Panasonic PT-LB305",
    ],
  },

  DEVICE_MODEL_PLACEHOLDERS: {
    notebook: "เช่น Lenovo ThinkPad, ASUS VivoBook, Acer Nitro 5...",
    pc: "เช่น Dell OptiPlex, HP ProDesk, คอมพิวเตอร์ประกอบ (Custom PC)...",
    printer: "เช่น Epson EcoTank L3210, Brother DCP-T420W, Canon G3010...",
    projector: "เช่น Epson EB-X06, BenQ MS550, Acer X1128H...",
  },
};

// ==================== DEVICE ID (ANTI-SPAM / BAN) ====================
window.ITFIX_DEVICE_ID = (function () {
  const key = "itfix_device_id_v1";
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      id = "DEV-" + Math.random().toString(36).slice(2, 10).toUpperCase();
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "DEV-ANON";
  }
})();

// ==================== THAI BUDDHIST ERA DATE FORMATTER ====================
window.formatThaiBE = function (dateStr) {
  if (!dateStr) return "-";
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(dateStr);
  const yearBE = Number(m[1]) + 543;
  return `${m[3]}/${m[2]}/${yearBE}`;
};

// ==================== SUPABASE CLIENT + LOCAL FALLBACK ====================
window.ITFIX_DB = (function () {
  const cfg = window.ITFIX_CONFIG || {};
  const isConfigured =
    typeof cfg.SUPABASE_URL === "string" &&
    cfg.SUPABASE_URL.startsWith("https://") &&
    !cfg.SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
    typeof cfg.SUPABASE_ANON_KEY === "string" &&
    cfg.SUPABASE_ANON_KEY.length > 20 &&
    typeof window.supabase !== "undefined";

  const client = isConfigured
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  const LS_KEYS = {
    staff: "itfix_static_staff_v1",
    settings: "itfix_static_settings_v1",
  };

  function lsGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function lsSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  // Seed default Super Admin in local fallback (hashed with SHA-256)
  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function ensureDefaultAdmin() {
    const list = lsGet(LS_KEYS.staff, null);
    if (!list || list.length === 0) {
      const hash = await sha256("Krupasin12345");
      lsSet(LS_KEYS.staff, [
        {
          id: "usr-super-admin-001",
          name: "ผู้ดูแลระบบสูงสุด (Super Admin)",
          email: "pnvcitservice@gmail.com",
          password_hash: hash,
          role: "super_admin",
          is_active: true,
          failed_attempts: 0,
          locked_until: null,
          created_at: new Date().toISOString(),
        },
      ]);
    }
  }

  function withTimeout(promise, ms, label) {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`${label} ใช้เวลานานเกิน ${ms / 1000} วินาที`)), ms)
      ),
    ]);
  }

  return {
    isSupabase: Boolean(client),
    sha256,

    async getRepairs() {
      if (!client) {
        console.warn("Supabase ยังไม่ได้ตั้งค่า SUPABASE_URL ใน config.js");
        return [];
      }
      const { data, error } = await withTimeout(
        client.from("service_requests").select("*").order("created_at", { ascending: false }),
        5000,
        "โหลดรายการซ่อม"
      );
      if (error) {
        console.error("Supabase getRepairs error:", error);
        throw new Error(error.message || "ไม่สามารถดึงรายการซ่อมจาก Supabase ได้");
      }
      return data || [];
    },

    async createRepair(record) {
      if (!client) {
        throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL จริงในไฟล์ config.js (กรุณาวาง Project URL จาก Supabase)");
      }
      const { data, error } = await Promise.race([
        client.from("service_requests").insert([record]).select(),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("เชื่อมต่อฐานข้อมูลช้าเกิน 4 วินาที กรุณาตรวจสอบตารางใน Supabase")),
            4000
          )
        ),
      ]);
      if (error) throw new Error(error.message || "บันทึกใบแจ้งซ่อมลง Supabase ไม่สำเร็จ");
      return (data && data[0]) || record;
    },

    async updateRepair(id, patch) {
      if (!client) {
        throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL จริงในไฟล์ config.js");
      }
      const { data, error } = await withTimeout(
        client.from("service_requests").update(patch).eq("id", id).select(),
        5000,
        "อัปเดตงานซ่อม"
      );
      if (error) throw new Error(error.message || "อัปเดตงานซ่อมไม่สำเร็จ");
      return (data && data[0]) || null;
    },

    async findRepair(query) {
      const q = String(query || "").trim().replace(/^#/, "").toLowerCase();
      if (!q) return null;
      const list = await this.getRepairs();
      return (
        list.find((r) => String(r.ticket_id || "").replace(/^#/, "").toLowerCase() === q) ||
        list.find((r) => String(r.full_name || "").toLowerCase().includes(q)) ||
        null
      );
    },

    async getReviews(includeHidden = false) {
      if (!client) {
        console.warn("Supabase ยังไม่ได้ตั้งค่า SUPABASE_URL ใน config.js");
        return [];
      }
      const { data, error } = await withTimeout(
        client.from("reviews").select("*").order("created_at", { ascending: false }),
        5000,
        "โหลดข้อมูลรีวิว"
      );
      if (error) {
        console.error("Supabase getReviews error:", error);
        throw new Error(error.message || "ไม่สามารถดึงข้อมูลรีวิวจาก Supabase ได้");
      }
      const rows = data || [];
      return includeHidden ? rows : rows.filter((r) => r.is_visible !== false);
    },

    async createReview(rev) {
      if (!client) {
        throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL จริงในไฟล์ config.js (กรุณาวาง Project URL จาก Supabase)");
      }
      const { data, error } = await Promise.race([
        client.from("reviews").insert([rev]).select(),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("เชื่อมต่อฐานข้อมูลช้าเกิน 4 วินาที กรุณาตรวจสอบตารางใน Supabase")),
            4000
          )
        ),
      ]);
      if (error) {
        console.error("Supabase createReview error:", error);
        throw new Error(error.message || "บันทึกรีวิวลง Supabase ไม่สำเร็จ");
      }
      return (data && data[0]) || rev;
    },

    async updateReview(id, patch) {
      if (!client) throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL จริงในไฟล์ config.js");
      const { error } = await client.from("reviews").update(patch).eq("id", id);
      if (error) throw new Error(error.message);
    },

    async deleteReview(id) {
      if (!client) throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL จริงในไฟล์ config.js");
      const { error } = await client.from("reviews").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },

    async getStaff() {
      await ensureDefaultAdmin();
      if (client) {
        const { data, error } = await client
          .from("staff_accounts")
          .select("*")
          .order("created_at", { ascending: true });
        if (!error && data && data.length > 0) return data;
      }
      return lsGet(LS_KEYS.staff, []);
    },

    async upsertStaff(user) {
      if (client) {
        await client.from("staff_accounts").upsert(user, { onConflict: "id" });
        return;
      }
      const list = lsGet(LS_KEYS.staff, []);
      const idx = list.findIndex((u) => u.id === user.id);
      if (idx === -1) list.push(user);
      else list[idx] = user;
      lsSet(LS_KEYS.staff, list);
    },

    async deleteStaff(id) {
      if (client) {
        await client.from("staff_accounts").delete().eq("id", id);
        return;
      }
      const list = lsGet(LS_KEYS.staff, []).filter((u) => u.id !== id);
      lsSet(LS_KEYS.staff, list);
    },

    async getSettings() {
      const def = {
        id: 1,
        is_queue_open: true,
        closed_message: "ขณะนี้ปิดรับจองคิวชั่วคราว กรุณาติดต่อแผนกเทคโนโลยีสารสนเทศ (IT) อาคาร 7 (ตึกสุดท้าย สีส้ม-เหลือง) วิทยาลัยอาชีวศึกษาปัตตานี",
        max_queue_per_slot: 5,
        holidays: [],
      };
      if (client) {
        const { data, error } = await client
          .from("system_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle();
        if (!error && data) return { ...def, ...data };
      }
      return { ...def, ...lsGet(LS_KEYS.settings, {}) };
    },

    async saveSettings(settings) {
      if (client) {
        await client.from("system_settings").upsert({ id: 1, ...settings }, { onConflict: "id" });
        return;
      }
      lsSet(LS_KEYS.settings, settings);
    },

    subscribeReviews(onChange) {
      if (client) {
        return client
          .channel("realtime-reviews")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "reviews" },
            (payload) => onChange(payload)
          )
          .subscribe();
      }
      return null;
    },

    subscribeRepairs(onChange) {
      if (client) {
        return client
          .channel("realtime-service-requests")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "service_requests" },
            (payload) => onChange(payload)
          )
          .subscribe();
      }
      return null;
    },

    subscribeStaff(onChange) {
      if (client) {
        return client
          .channel("realtime-staff-accounts")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "staff_accounts" },
            (payload) => onChange(payload)
          )
          .subscribe();
      }
      return null;
    },
  };
})();

// ==================== PROGRESSIVE COOLDOWN (2 -> 4 -> 8 -> 16 MIN + 4-EMAIL WHITELIST) ====================
window.ITFIX_COOLDOWN = (function () {
  const VIOLATION_KEY = "violationCount";
  const BAN_UNTIL_KEY = "banUntilTimestamp";
  const WHITELIST_EMAILS = [
    "pnvcitservice@gmail.com",
    "fiesadd@gmail.com",
    "rxfie2680@gmail.com",
    "rofie.esor@gmail.com",
  ];

  // ล้างคีย์แบนเก่าใน localStorage และ sessionStorage อัตโนมัติทันทีที่เปิดหน้าเว็บ
  try {
    const legacyKeys = [
      "itfix_static_repairs_v1",
      "itfix_static_reviews_v1",
      "itfix_static_banned_v1",
      "itfix_cooldown_v1",
      "isBanned",
      "banned",
      "blacklist",
    ];
    legacyKeys.forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    Object.keys(localStorage).forEach((k) => {
      if (/ban|spam|blacklist/i.test(k) && k !== BAN_UNTIL_KEY) {
        localStorage.removeItem(k);
      }
    });
    if (!localStorage.getItem("itfix_version_reset_v3")) {
      localStorage.removeItem(VIOLATION_KEY);
      localStorage.removeItem(BAN_UNTIL_KEY);
      localStorage.setItem("itfix_version_reset_v3", "1");
    }
  } catch {}

  function clear() {
    try {
      localStorage.removeItem(VIOLATION_KEY);
      localStorage.removeItem(BAN_UNTIL_KEY);
    } catch {}
  }

  function isWhitelisted(extraText) {
    try {
      const extra = String(extraText || "").trim().toLowerCase();
      if (extra && WHITELIST_EMAILS.some((em) => extra.includes(em))) {
        clear();
        return true;
      }
      const raw = sessionStorage.getItem("itfix_static_session_v1");
      if (raw) {
        const s = JSON.parse(raw);
        const email = String(s?.user?.email || "").trim().toLowerCase();
        if (s?.user?.role === "super_admin" || WHITELIST_EMAILS.includes(email)) {
          clear();
          return true;
        }
      }
    } catch {}
    return false;
  }

  // รองรับพารามิเตอร์ ?unban=pnvc เพื่อปลดล็อกทันที
  try {
    if (new URLSearchParams(window.location.search).get("unban") === "pnvc") {
      clear();
    }
  } catch {}

  return {
    WHITELIST_EMAILS,
    clear,
    isWhitelisted,
    getRemainingSeconds(extraText) {
      if (isWhitelisted(extraText)) return 0;
      const until = Number(localStorage.getItem(BAN_UNTIL_KEY) || "0");
      if (!until || Date.now() >= until) {
        if (until > 0) localStorage.removeItem(BAN_UNTIL_KEY);
        return 0;
      }
      return Math.ceil((until - Date.now()) / 1000);
    },
    formatRemaining(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")} นาที`;
    },
    applyPenalty(extraText) {
      if (isWhitelisted(extraText)) {
        return { violationCount: 0, minutes: 0, remainingSeconds: 0 };
      }
      const count = Number(localStorage.getItem(VIOLATION_KEY) || "0") + 1;
      const minutes = 2 * Math.pow(2, count - 1); // 2, 4, 8, 16...
      const banUntilTimestamp = Date.now() + minutes * 60 * 1000;
      try {
        localStorage.setItem(VIOLATION_KEY, String(count));
        localStorage.setItem(BAN_UNTIL_KEY, String(banUntilTimestamp));
      } catch {}
      return { violationCount: count, minutes, remainingSeconds: minutes * 60 };
    },
  };
})();

// ==================== LOCAL BAD-WORD FILTER (INSTANT FALLBACK) ====================
window.checkLocalBadWords = function (text) {
  const t = String(text || "").toLowerCase();
  const severeWords = [
    "ควย", "เหี้ย", "สัส", "เย็ด", "หี", "แตด", "มึง", "กู", "พ่อง", "แม่ง",
    "fuck", "shit", "bitch", "เว็บพนัน", "บาคาร่า", "สล็อต", "แทงบอล", "เครดิตฟรี",
  ];
  for (const w of severeWords) {
    if (t.includes(w)) {
      return { action: "BLOCK", reason: "ตรวจพบคำหยาบคายหรือโฆษณาไม่เหมาะสม" };
    }
  }
  if (/(.)\1{5,}/.test(t) || t.trim().length < 2) {
    return { action: "WARN", reason: "ข้อความสั้นเกินไปหรือมีตัวอักษรซ้ำกันมากผิดปกติ" };
  }
  return { action: "ALLOW", reason: "" };
};

// ==================== AI 2-STEP MODERATION (MAX 4s TIMEOUT + LOCAL FALLBACK) ====================
window.checkSpamWithAI = async function ({ name, text, context = "รีวิว" }) {
  const apiKey = (window.ITFIX_CONFIG?.GEMINI_API_KEY || "").trim();
  const trimmedText = String(text || "").trim();
  const localVerdict = window.checkLocalBadWords(`${name || ""} ${trimmedText}`);

  if (localVerdict.action !== "ALLOW") return localVerdict;
  if (!apiKey) return { action: "ALLOW", reason: "" };

  const payload = {
    system_instruction: {
      parts: [
        {
          text: `คุณคือระบบ AI ตรวจสอบความเหมาะสมของข้อความ${context} แผนกวิชาเทคโนโลยีสารสนเทศ วิทยาลัยอาชีวศึกษาปัตตานี จงตัดสินอย่างเป็นธรรมตาม 3 ระดับ:
- "ALLOW": คำชมสั้นๆ (เช่น "ดีมาก", "ซ่อมไว", "ขอบคุณครับ"), คำติชมหรือคำวิจารณ์การทำงานที่สุภาพและมีเหตุผล, หรือภาษาพูด/พิมพ์ตกหล่นเล็กน้อยที่ไม่หยาบคาย -> ให้ผ่านทันที
- "WARN": คำกำกวม, ข้อความสั้นเกินไปจนดูเหมือนพิมพ์มั่ว/ทดสอบ (เช่น "กหดกหด", "ทดสอบ", "asdfg", "11111"), หรือถ้อยคำที่ดูไม่สุภาพเล็กน้อย -> เตือนให้แก้ไขก่อน
- "BLOCK": คำหยาบคายรุนแรง, คำด่าทอ, คำลามกอนาจาร, โฆษณา/เว็บพนัน หรือสแปมก่อกวนอย่างชัดเจน -> ระงับทันที
ตอบเป็น JSON ตาม Schema เท่านั้น`,
        },
      ],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: `ชื่อผู้ส่ง: "${name || "-"}"\nข้อความ: "${trimmedText}"` }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          action: { type: "STRING", enum: ["ALLOW", "WARN", "BLOCK"] },
          reason: { type: "STRING" },
        },
        required: ["action", "reason"],
      },
    },
  };

  // Hard 3.5-second timeout -> falls back to local filter immediately
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    const data = await res.json();
    if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
      const action = ["ALLOW", "WARN", "BLOCK"].includes(parsed.action)
        ? parsed.action
        : "ALLOW";
      return { action, reason: String(parsed.reason || "") };
    }
  } catch {
    clearTimeout(timer);
  }
  return localVerdict;
};

// ==================== GEMINI AI HELPER (via Supabase Edge Function ai-triage) ====================
window.callGeminiTriage = async function (messages, mode = "public") {
  const lastUserText = String(messages?.[messages.length - 1]?.text || "").trim();
  const anonKey = (window.ITFIX_CONFIG?.SUPABASE_ANON_KEY || "").trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (anonKey) {
      headers.Authorization = `Bearer ${anonKey}`;
      headers.apikey = anonKey;
    }
    const res = await fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/ai-triage", {
      method: "POST",
      headers,
      body: JSON.stringify({ messages, mode }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.diagnosis) return data;
    }
  } catch {
    clearTimeout(timer);
  }
  return {
    category: "วิเคราะห์อาการเบื้องต้น",
    diagnosis: `รับทราบข้อความ "${lastUserText || "สอบถามข้อมูล"}" ครับ สามารถพิมพ์รายละเอียดอาการเพิ่มเติมหรือกดปุ่มสร้างใบแจ้งซ่อมด้านล่างได้เลยครับ`,
    checklist: [
      "ลองรีสตาร์ทอุปกรณ์ 1 ครั้งเพื่อล้างการทำงานที่ค้างอยู่",
      "ตรวจสอบสายเชื่อมต่อหรือแบตเตอรี่ให้แน่นหนา",
      "นำเครื่องเข้ามาตรวจเช็กฟรีได้ที่แผนก IT อาคาร 7 วอศ.ปัตตานี (จันทร์-ศุกร์ 08:30-16:30 น.)",
    ],
    technicianNote:
      "สามารถกดปุ่ม 'สร้างใบแจ้งซ่อมจากอาการนี้' ด้านล่าง เพื่อจองคิวนำเครื่องเข้ามาให้ทีมช่างตรวจเช็กฟรีได้ที่ แผนกวิชาเทคโนโลยีสารสนเทศ (IT) อาคาร 7 วิทยาลัยอาชีวศึกษาปัตตานี ครับ",
    summaryForTicket: lastUserText || "ตรวจเช็กอาการเสียอุปกรณ์ไอที",
  };
};
/* LEGACY_UNUSED_BLOCK_START */
window.__unusedLegacyTriage = async function (messages, mode = "public") {
  const apiKey = (window.ITFIX_CONFIG?.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const pnvcKnowledge = `ข้อมูลจริงของหน่วยงาน (ใช้อ้างอิงตอบคำถามเสมอ):
- ชื่อหน่วยงาน: แผนกวิชาเทคโนโลยีสารสนเทศ (ชื่อย่อ: แผนก IT) วิทยาลัยอาชีวศึกษาปัตตานี (PNVC) เป็นแผนกวิชาใหม่ล่าสุดของวิทยาลัย
- ที่ตั้งและจุดสังเกต: อาคารที่ 7 (ตึกสุดท้ายด้านในสุดของวิทยาลัย ตัวอาคารสีส้ม-เหลือง)
- บริการและค่าใช้จ่าย: รับตรวจเช็กและซ่อมบำรุงอุปกรณ์คอมพิวเตอร์ โน้ตบุ๊ก ปริ้นเตอร์ โปรเจคเตอร์ และระบบเครือข่าย ฟรีค่าบริการแรงงาน สำหรับนักศึกษา ครู และบุคลากรภายในวิทยาลัยอาชีวศึกษาปัตตานี (หากต้องเปลี่ยนอะไหล่ เจ้าหน้าที่จะแจ้งประเมินก่อนซ่อมเสมอ)

ฐานความรู้การตรวจเช็กและซ่อมแซมเบื้องต้นด้วยตัวเอง (ใช้แนะนำ Step-by-step อย่างละเอียดและปลอดภัย):
1. หมวดโน้ตบุ๊ก (Notebook / Laptop):
   - เปิดไม่ติด/จอดำ: ถอดสายชาร์จ กดปุ่ม Power ค้าง 15-30 วินาทีเพื่อคายประจุไฟ (Hard Reset), เช็กไฟสถานะที่อะแดปเตอร์, ลองต่อออกจอนอกเพื่อเช็กว่าจอเสียหรือบอร์ดเสีย
   - เครื่องช้า/ค้าง: เปิด Task Manager (Ctrl + Shift + Esc) ปิดโปรแกรมกินแรม, เช็กพื้นที่ไดรฟ์ C, อัปเดต Windows/Driver และสแกนไวรัสเบื้องต้น
   - ต่อ Wi-Fi ไม่ได้/คีย์บอร์ดพิมพ์ไม่ได้: กดปุ่มลัดเปิด Wi-Fi (Fn + ปุ่มสัญญาณ), รีเซ็ต Network Adapter, หรือใช้ On-Screen Keyboard ชั่วคราว
2. หมวดคอมพิวเตอร์ตั้งโต๊ะ (PC / Desktop):
   - เปิดติดแต่ภาพไม่ขึ้นจอ (No Signal): เช็กสายจอ (HDMI/VGA/DisplayPort) ว่าหลวมหรือเสียบผิดช่อง (เสียบออนบอร์ดแทนการ์ดจอแยก), สำหรับผู้มีทักษะช่างสามารถปิดเครื่องถอดปลั๊กแล้วถอด RAM ออกมาใช้ยางลบทำความสะอาดหน้าสัมผัสทองเหลืองแล้วใส่กลับให้แน่น
   - เปิดไม่ติดเงียบสนิท: เช็กปลั๊กไฟ สวิตช์ด้านหลัง Power Supply (PSU) และปุ่มเปิดบนเคส
3. หมวดเครื่องพิมพ์ (Printer):
   - พิมพ์ไม่ออก/สีเพี้ยน/เส้นขาด: เข้า Printer Properties > Maintenance > สั่งล้างหัวพิมพ์ (Head Cleaning) หรือล้างแบบละเอียด (Deep Cleaning) และเช็กระดับน้ำหมึกในแทงก์
   - กระดาษติด (Paper Jam): ปิดเครื่องก่อน ค่อยๆ ดึงกระดาษออกตามแนวทางเดินกระดาษอย่างเบามือเพื่อไม่ให้เฟืองหรือเซ็นเซอร์หัก และเช็กเศษกระดาษตกค้าง
   - สั่งพิมพ์แล้วค้างในคิว (Offline/Spooler ค้าง): กด Clear Print Queue หรือ Restart บริการ Print Spooler ใน Windows
4. หมวดโปรเจคเตอร์ (Projector):
   - ภาพไม่ขึ้น/ขึ้น No Signal: กด Windows + P บนคอมพิวเตอร์แล้วเลือก Duplicate หรือ Extend, กดปุ่ม Source / Input บนตัวโปรเจคเตอร์ให้ตรงกับสาย (HDMI/VGA) และเช็กสายเชื่อมต่อ
   - ภาพเบลอ/สีเพี้ยน/ร้อนดับ: หมุนวงแหวน Focus ปรับความคมชัด, เป่าฝุ่นแผ่นกรองอากาศ (Air Filter) ด้านข้างเครื่อง และตรวจสอบไฟเตือนสถานะหลอดภาพ (Lamp/Temp)

รูปแบบการตอบกลับ:
- วิเคราะห์สาเหตุที่เป็นไปได้ใน diagnosis
- ให้ขั้นตอนวิธีแก้ไขด้วยตัวเองแบบ Step-by-step ที่ชัดเจน ปลอดภัย และทำตามได้จริงใน checklist (3 ข้อ พร้อมคำเตือนความปลอดภัยหากเกี่ยวกับไฟฟ้าหรือเปิดฝาเครื่อง)
- ใน technicianNote ให้ระบุปิดท้ายเสมอว่า: "หากลองทำตามขั้นตอนข้างต้นแล้วยังไม่หาย หรือไม่สะดวกแก้ไขด้วยตัวเอง สามารถกดปุ่ม 'สร้างใบแจ้งซ่อมจากอาการนี้' ด้านล่าง เพื่อจองคิวนำเครื่องเข้ามาให้ทีมช่างตรวจเช็กฟรีได้ที่ แผนกวิชาเทคโนโลยีสารสนเทศ (IT) อาคาร 7 (ตึกสุดท้าย สีส้ม-เหลือง) วิทยาลัยอาชีวศึกษาปัตตานี ครับ"`;

  const systemInstruction =
    mode === "technician"
      ? `คุณคือหัวหน้าช่างซ่อม IT อาวุโส ประจำแผนกวิชาเทคโนโลยีสารสนเทศ (IT) วิทยาลัยอาชีวศึกษาปัตตานี ช่วยเจ้าหน้าที่ช่างวิเคราะห์อาการเสียเชิงเทคนิคอย่างแม่นยำ กระชับ ตอบเป็นภาษาไทยตาม JSON Schema เสมอ (checklist 3 ข้อ)\n${pnvcKnowledge}`
      : `คุณคือช่างซ่อม IT ผู้เชี่ยวชาญ ประจำแผนกวิชาเทคโนโลยีสารสนเทศ (IT) วิทยาลัยอาชีวศึกษาปัตตานี ช่วยผู้แจ้งซ่อมวิเคราะห์อาการเสียเบื้องต้นและตอบคำถามเกี่ยวกับแผนกอย่างเป็นกันเอง กระชับ ปลอดภัย ตอบเป็นภาษาไทยตาม JSON Schema เสมอ (checklist 3 ข้อ)\n${pnvcKnowledge}`;

  const payload = {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: messages.map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: m.text }],
    })),
    generationConfig: {
      maxOutputTokens: 600,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING" },
          diagnosis: { type: "STRING" },
          checklist: { type: "ARRAY", items: { type: "STRING" } },
          technicianNote: { type: "STRING" },
          summaryForTicket: { type: "STRING" },
        },
        required: ["category", "diagnosis", "checklist", "technicianNote", "summaryForTicket"],
      },
    },
  };

  const lastUserText = String(messages?.[messages.length - 1]?.text || "").trim();
  const footerNote =
    "หากลองทำตามขั้นตอนข้างต้นแล้วยังไม่หาย หรือไม่สะดวกแก้ไขด้วยตัวเอง สามารถกดปุ่ม 'สร้างใบแจ้งซ่อมจากอาการนี้' ด้านล่าง เพื่อจองคิวนำเครื่องเข้ามาให้ทีมช่างตรวจเช็กฟรีได้ที่ แผนกวิชาเทคโนโลยีสารสนเทศ (IT) อาคาร 7 (ตึกสุดท้าย สีส้ม-เหลือง) วิทยาลัยอาชีวศึกษาปัตตานี ครับ";

  function buildSmartLocalTriage(rawText) {
    const t = String(rawText || "").toLowerCase();
    if (/^(สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ทัก|hello|hi|hey)\b|สวัสดี|หวัดดี/.test(t) && t.length < 35) {
      return {
        category: "ทักทาย / สอบถามเบื้องต้น",
        diagnosis:
          "สวัสดีครับ! ยินดีต้อนรับสู่ IT Triage Assistant แผนกวิชาเทคโนโลยีสารสนเทศ (IT) วิทยาลัยอาชีวศึกษาปัตตานี มีอุปกรณ์ไอทีชิ้นไหนมีปัญหา พิมพ์เล่าอาการได้เลยครับ เช่น คอมเปิดไม่ติด, จอฟ้า, เครื่องช้า, ต่อ Wi-Fi ไม่ได้ หรือปริ้นเตอร์พิมพ์ไม่ออก",
        checklist: [
          "บอกประเภทอุปกรณ์ที่พบปัญหา (เช่น โน้ตบุ๊ก, คอมพิวเตอร์, มือถือ, ปริ้นเตอร์)",
          "ระบุอาการเบื้องต้นที่เกิดขึ้น (เช่น เปิดไม่ติด, จอฟ้า, ค้าง, เน็ตหลุด)",
          "หากต้องการนำเครื่องเข้ามาให้ช่างตรวจเช็ก สามารถกดปุ่มจองคิวด้านล่างได้ทันที",
        ],
        technicianNote:
          "ทีมช่างแผนกวิชาเทคโนโลยีสารสนเทศ (IT) อาคาร 7 (ตึกสุดท้าย สีส้ม-เหลือง) ยินดีให้บริการตรวจเช็กฟรีสำหรับนักศึกษา ครู และบุคลากร วอศ.ปัตตานี ครับ",
        summaryForTicket: "สอบถามอาการและขอรับคำปรึกษาการซ่อมอุปกรณ์ไอที",
      };
    }
    if (/จอฟ้า|bsod|blue\s*screen|ดับเอง|รีสตาร์ท/.test(t)) {
      return {
        category: "ระบบปฏิบัติการ / จอฟ้า (BSOD)",
        diagnosis: `จากอาการ "${rawText}" มักเกิดจากไดรเวอร์ขัดข้อง ไฟล์ระบบ Windows เสียหาย ความร้อนสะสม หรือหน่วยความจำ (RAM/SSD) มีปัญหา`,
        checklist: [
          "ถ่ายรูปโค้ด Error บนหน้าจอฟ้า (เช่น CRITICAL_PROCESS_DIED, MEMORY_MANAGEMENT) เก็บไว้ให้ช่างดู",
          "ถอดอุปกรณ์ USB ที่ไม่จำเป็นออกทั้งหมด แล้วลองรีสตาร์ทเครื่องเข้า Safe Mode",
          "ตรวจสอบช่องระบายความร้อนว่ามีฝุ่นอุดตันหรือพัดลมไม่หมุนหรือไม่",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    if (/เน็ต|wi-?fi|อินเทอร์เน็ต|lan|ต่อไม่ได้|สัญญาณ/.test(t)) {
      return {
        category: "ระบบเครือข่าย / อินเทอร์เน็ต",
        diagnosis: `จากอาการ "${rawText}" อาจเกิดจากโหมดเครื่องบินเปิดอยู่ ไดรเวอร์การ์ด Wi-Fi ค้าง หรือค่า IP/DNS ไม่ถูกต้อง`,
        checklist: [
          "ตรวจสอบว่าไม่ได้เปิด Airplane Mode และลองกดปุ่มลัดเปิด/ปิด Wi-Fi (Fn + ปุ่มสัญญาณ)",
          "กด Forget เครือข่าย Wi-Fi เดิมแล้วเชื่อมต่อใหม่ หรือลองสลับไปใช้สาย LAN / Hotspot เพื่อเทียบอาการ",
          "เข้า Settings > Network & Internet > Network Reset แล้วรีสตาร์ทเครื่อง 1 ครั้ง",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    if (/ช้า|ค้าง|อืด|หน่วง|กระตุก|เต็ม/.test(t)) {
      return {
        category: "ประสิทธิภาพเครื่อง / ช้า-ค้าง",
        diagnosis: `จากอาการ "${rawText}" มักเกิดจากโปรแกรมทำงานเบื้องหลังกิน RAM/CPU สูง พื้นที่ไดรฟ์ C ใกล้เต็ม หรือฮาร์ดดิสก์เริ่มเสื่อม`,
        checklist: [
          "กด Ctrl + Shift + Esc เปิด Task Manager เพื่อเช็กว่าโปรแกรมใดใช้ CPU / Memory / Disk สูงผิดปกติ",
          "ตรวจสอบพื้นที่ว่างในไดรฟ์ C ควรเหลืออย่างน้อย 15-20% และลบไฟล์ขยะในโฟลเดอร์ Temp",
          "ปิดโปรแกรม Startup ที่ไม่จำเป็น และสแกนไวรัสด้วย Windows Security",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    if (/ปริ้น|ปริน|printer|พิมพ์|หมึก|กระดาษ/.test(t)) {
      return {
        category: "เครื่องพิมพ์ (Printer)",
        diagnosis: `จากอาการ "${rawText}" มักเกิดจากคิวพิมพ์ค้าง หัวพิมพ์อุดตัน หมึกหมด หรือมีเศษกระดาษติดอยู่ภายใน`,
        checklist: [
          "ตรวจสอบสาย USB/Wi-Fi และเปิด Printer Queue เพื่อกด Cancel งานพิมพ์ที่ค้างอยู่ทั้งหมด",
          "หากสีเพี้ยนหรือพิมพ์ไม่ออก ให้เข้า Printer Properties > Maintenance > สั่งล้างหัวพิมพ์ (Head Cleaning)",
          "ปิดเครื่องแล้วตรวจดูว่ามีเศษกระดาษติดในช่องป้อนกระดาษหรือไม่ พร้อมเช็กระดับน้ำหมึก",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    if (/เปิดไม่ติด|จอดำ|ไม่ติด|ชาร์จไม่เข้า|power/.test(t)) {
      return {
        category: "ระบบไฟ / เปิดไม่ติด",
        diagnosis: `จากอาการ "${rawText}" อาจเกิดจากอะแดปเตอร์/ปลั๊กไฟหลวม ไฟฟ้าสถิตค้างในเมนบอร์ด หรือจอภาพไม่รับสัญญาณ`,
        checklist: [
          "ตรวจสอบปลั๊กไฟและไฟสถานะบนอะแดปเตอร์ว่าติดปกติหรือไม่",
          "ถอดสายชาร์จออกแล้วกดปุ่ม Power ค้างไว้ 15 วินาที (Hard Reset) จากนั้นเสียบสายชาร์จแล้วลองเปิดใหม่",
          "หากมีไฟเข้าแต่จอดำ ลองเช็กสายจอ (HDMI/VGA) หรือลองต่อออกจอนอกเพื่อทดสอบ",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    if (/พัง|เสีย|ซ่อม|ช่วยด้วย|มีปัญหา/.test(t)) {
      return {
        category: "ขอข้อมูลอาการเพิ่มเติม",
        diagnosis: `รับทราบครับว่า "${rawText}" — เพื่อให้ช่วยวิเคราะห์ได้ตรงจุด รบกวนพิมพ์บอกรายละเอียดอาการเพิ่มเติมหน่อยครับ เช่น เปิดไม่ติด, จอฟ้า, เครื่องช้า/ค้าง, ต่อ Wi-Fi ไม่ได้ หรือหน้าจอแตก`,
        checklist: [
          "แจ้งประเภทและยี่ห้อ/รุ่นของอุปกรณ์ (เช่น โน้ตบุ๊ก Acer, คอมตั้งโต๊ะ, มือถือ)",
          "ระบุอาการที่เห็นชัดที่สุดตอนนี้ และเริ่มเป็นตั้งแต่เมื่อไหร่",
          "หากไม่สะดวกเช็กเอง สามารถกดปุ่มด้านล่างเพื่อจองคิวนำเครื่องเข้ามาให้ช่างตรวจเช็กฟรีได้เลย",
        ],
        technicianNote: footerNote,
        summaryForTicket: rawText,
      };
    }
    return {
      category: "วิเคราะห์อาการเบื้องต้น",
      diagnosis: `รับทราบอาการ "${rawText}" ครับ เบื้องต้นแนะนำให้ลองเช็กการเชื่อมต่อและรีสตาร์ทอุปกรณ์ก่อน หากมีข้อความ Error หรือรายละเอียดเพิ่มเติมสามารถพิมพ์บอกต่อได้เลยครับ`,
      checklist: [
        "ลองรีสตาร์ทอุปกรณ์ 1 ครั้งเพื่อล้างการทำงานที่ค้างอยู่",
        "ตรวจสอบสายเชื่อมต่อ แบตเตอรี่ หรือการอัปเดตซอฟต์แวร์/ไดรเวอร์ที่เกี่ยวข้อง",
        "จดหรือถ่ายรูปอาการเสีย/ข้อความ Error เผื่อใช้ประกอบการส่งซ่อมกับทีมช่าง",
      ],
      technicianNote: footerNote,
      summaryForTicket: rawText || "ตรวจเช็กอาการเสียอุปกรณ์ไอที",
    };
  }

  const models = ["gemini-flash-latest", "gemini-flash-lite-latest"];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );
      const data = await res.json();
      if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        clearTimeout(timer);
        return JSON.parse(data.candidates[0].content.parts[0].text);
      }
    }
  } catch {
    // timeout or network error -> fall through to smart local triage
  } finally {
    clearTimeout(timer);
  }
  return buildSmartLocalTriage(lastUserText);
};
