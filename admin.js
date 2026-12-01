// ==============================================================================
// ITFix Pattani - Staff & Super Admin Dashboard Logic (admin.html)
// ==============================================================================

(function () {
  const SESSION_KEY = "itfix_static_session_v1";
  let currentUser = null;
  let activeTab = "repairs";
  let adminChatHistory = [];
  let pendingPin = null;

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (Date.now() - s.lastActivity > 30 * 60 * 1000) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      s.lastActivity = Date.now();
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
      return s.user;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user, lastActivity: Date.now() })
    );
  }

  window.logout = function () {
    sessionStorage.removeItem(SESSION_KEY);
    currentUser = null;
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("loginView").classList.remove("hidden");
  };

  // ==================== LOGIN ====================
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("loginError");
    errEl.classList.add("hidden");

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const staff = await window.ITFIX_DB.getStaff();
    const user = staff.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      errEl.textContent = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
      errEl.classList.remove("hidden");
      return;
    }
    if (!user.is_active) {
      errEl.textContent = "บัญชีนี้ถูกระงับการใช้งาน";
      errEl.classList.remove("hidden");
      return;
    }
    if (user.locked_until && Date.now() < new Date(user.locked_until).getTime()) {
      const mins = Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / 60000);
      errEl.textContent = `บัญชีถูกล็อกชั่วคราว กรุณาลองใหม่ในอีก ${mins} นาที`;
      errEl.classList.remove("hidden");
      return;
    }

    const hash = await window.ITFIX_DB.sha256(password);
    if (hash !== user.password_hash) {
      user.failed_attempts = (user.failed_attempts || 0) + 1;
      if (user.failed_attempts >= 5) {
        user.locked_until = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        errEl.textContent = "กรอกรหัสผ่านผิดครบ 5 ครั้ง ล็อกบัญชีชั่วคราว 15 นาที";
      } else {
        errEl.textContent = `รหัสผ่านไม่ถูกต้อง (เหลือโอกาสอีก ${5 - user.failed_attempts} ครั้ง)`;
      }
      await window.ITFIX_DB.upsertStaff(user);
      errEl.classList.remove("hidden");
      return;
    }

    user.failed_attempts = 0;
    user.locked_until = null;
    await window.ITFIX_DB.upsertStaff(user);
    currentUser = user;
    setSession(user);
    showDashboard();
  });

  // ==================== COPY REVIEW LINK ====================
  window.copyReviewLink = async function () {
    const base =
      (window.ITFIX_CONFIG?.SITE_URL || "").trim().replace(/\/$/, "") ||
      window.location.href.replace(/admin\.html.*$/, "index.html");
    const url = `${base}?review=true`;
    try {
      await navigator.clipboard.writeText(url);
      const btn = document.getElementById("copyReviewBtn");
      btn.textContent = "✅ คัดลอกลิงก์แล้ว!";
      setTimeout(() => (btn.textContent = "🔗 คัดลอกลิงก์รีวิว"), 2500);
    } catch {
      window.prompt("คัดลอกลิงก์สำหรับส่งให้ลูกค้ารีวิว:", url);
    }
  };

  window.toggleDashMobileNav = function () {
    document.getElementById("dashMobileMenu").classList.toggle("hidden");
  };

  function getTabs() {
    const isSuper = currentUser?.role === "super_admin";
    return [
      { id: "repairs", label: "🔧 จัดการงานซ่อม", show: true },
      { id: "ai", label: "🤖 ผู้ช่วยวิเคราะห์ AI", show: true },
      { id: "reviews", label: "💬 จัดการรีวิว (Real-time)", show: isSuper },
      { id: "staff", label: "👥 บัญชีเจ้าหน้าที่", show: isSuper },
      { id: "analytics", label: "📊 สถิติและออกรายงาน", show: isSuper },
      { id: "settings", label: "⚙️ ตั้งค่าระบบและบัญชี", show: isSuper },
    ].filter((t) => t.show);
  }

  window.switchTab = function (id) {
    activeTab = id;
    document.getElementById("dashMobileMenu").classList.add("hidden");
    renderNav();
    renderTabContent();
  };

  function renderNav() {
    const tabs = getTabs();
    const current = tabs.find((t) => t.id === activeTab) || tabs[0];
    document.getElementById("dashMobileLabel").textContent = `☰ เมนู: ${current.label}`;
    document.getElementById("dashMobileMenu").innerHTML = tabs
      .map(
        (t) =>
          `<button onclick="switchTab('${t.id}')" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${
            t.id === activeTab ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100"
          }">${t.label}</button>`
      )
      .join("");

    document.getElementById("dashDesktopTabs").innerHTML = tabs
      .map(
        (t) =>
          `<button onclick="switchTab('${t.id}')" class="px-4 py-2 rounded-xl text-xs font-semibold ${
            t.id === activeTab ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
          }">${t.label}</button>`
      )
      .join("");
  }

  let realtimeSubscribed = false;

  async function showDashboard() {
    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("dashboardView").classList.remove("hidden");
    document.getElementById("roleBadge").textContent =
      currentUser.role === "super_admin" ? "Super Admin" : "Staff / ช่างเทคนิค";
    document.getElementById("userSubtitle").textContent = `${currentUser.name} · ${currentUser.email}`;
    renderNav();
    renderTabContent();

    if (!realtimeSubscribed) {
      realtimeSubscribed = true;
      if (window.ITFIX_DB.subscribeRepairs) {
        window.ITFIX_DB.subscribeRepairs((payload) => {
          if (payload?.eventType === "INSERT") {
            showAdminToast("🔔 มีใบแจ้งซ่อมใหม่เข้าสู่ระบบ! กำลังอัปเดตตารางสด...", true);
          } else if (payload?.eventType === "UPDATE") {
            showAdminToast("🔄 อัปเดตข้อมูลงานซ่อมล่าสุดแบบ Real-time แล้ว", true);
          }
          if (activeTab === "repairs" || activeTab === "analytics") renderTabContent();
        });
      }
      if (currentUser.role === "super_admin") {
        window.ITFIX_DB.subscribeReviews((payload) => {
          if (payload?.eventType === "INSERT") {
            showAdminToast("🔔 มีรีวิวใหม่จากผู้ใช้งานเข้าสู่ระบบ!", true);
          }
          if (activeTab === "reviews") renderTabContent();
        });
        if (window.ITFIX_DB.subscribeStaff) {
          window.ITFIX_DB.subscribeStaff(() => {
            if (activeTab === "staff") renderTabContent();
          });
        }
      }
    }
  }

  // ==================== TAB RENDERER ====================
  async function renderTabContent() {
    const container = document.getElementById("tabContent");
    if (activeTab === "repairs") await renderRepairsTab(container);
    else if (activeTab === "ai") renderAiTab(container);
    else if (activeTab === "reviews") await renderReviewsTab(container);
    else if (activeTab === "staff") await renderStaffTab(container);
    else if (activeTab === "analytics") await renderAnalyticsTab(container);
    else if (activeTab === "settings") await renderSettingsTab(container);
  }

  let repairViewMode = "active"; // "active" | "trash"

  window.setRepairViewMode = function (mode) {
    repairViewMode = mode;
    renderTabContent();
  };

  window.softDeleteRepair = async function (id, ticketId) {
    await window.ITFIX_DB.updateRepair(id, {
      is_deleted: true,
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    await renderTabContent();

    document.getElementById("undoDeleteToast")?.remove();
    const toast = document.createElement("div");
    toast.id = "undoDeleteToast";
    toast.className =
      "fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-2xl border border-slate-700";
    toast.innerHTML = `
      <span>🗑️ ย้ายใบงาน <strong class="font-mono text-amber-300">#${ticketId}</strong> ไปยังถังขยะแล้ว</span>
      <button type="button" onclick="restoreRepair('${id}', '${ticketId}')" class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold">↩️ กู้คืนทันที (Undo)</button>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 8000);
  };

  window.restoreRepair = async function (id, ticketId) {
    document.getElementById("undoDeleteToast")?.remove();
    await window.ITFIX_DB.updateRepair(id, {
      is_deleted: false,
      deleted_at: null,
      updated_at: new Date().toISOString(),
    });
    await renderTabContent();
    const okToast = document.createElement("div");
    okToast.className =
      "fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-xl";
    okToast.textContent = `♻️ กู้คืนใบงาน #${ticketId} กลับสู่งานซ่อมปัจจุบันเรียบร้อยแล้ว`;
    document.body.appendChild(okToast);
    setTimeout(() => okToast.remove(), 3500);
  };

  async function renderRepairsTab(container) {
    const allRepairs = (await window.ITFIX_DB.getRepairs()).sort((a, b) => {
      const au = a.is_urgent && a.status !== "delivered" ? 1 : 0;
      const bu = b.is_urgent && b.status !== "delivered" ? 1 : 0;
      if (au !== bu) return bu - au;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const activeRepairs = allRepairs.filter((r) => r.is_deleted !== true);
    const trashedRepairs = allRepairs.filter((r) => r.is_deleted === true);
    const repairs = repairViewMode === "trash" ? trashedRepairs : activeRepairs;

    const newC = activeRepairs.filter((r) => r.status === "waiting_dropoff").length;
    const urgC = activeRepairs.filter((r) => r.is_urgent && r.status !== "delivered").length;
    const progC = activeRepairs.filter((r) => r.status === "checking" || r.status === "repairing").length;
    const doneC = activeRepairs.filter((r) => r.status === "completed").length;

    container.innerHTML = `
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div class="bg-white p-4 rounded-2xl border shadow-sm"><div class="text-xs text-slate-500">งานเข้าใหม่</div><div class="text-2xl font-bold mt-1">${newC}</div></div>
        <div class="bg-white p-4 rounded-2xl border border-red-100 shadow-sm"><div class="text-xs text-red-600">งานเร่งด่วน</div><div class="text-2xl font-bold text-red-600 mt-1">${urgC}</div></div>
        <div class="bg-white p-4 rounded-2xl border border-amber-100 shadow-sm"><div class="text-xs text-amber-700">กำลังซ่อม</div><div class="text-2xl font-bold text-amber-600 mt-1">${progC}</div></div>
        <div class="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm"><div class="text-xs text-emerald-700">รอรับคืน</div><div class="text-2xl font-bold text-emerald-600 mt-1">${doneC}</div></div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="setRepairViewMode('active')" class="px-4 py-2 rounded-xl text-xs font-bold transition ${repairViewMode === "active" ? "bg-brand-600 text-white shadow" : "bg-white border text-slate-600 hover:bg-slate-50"}">📋 งานซ่อมปัจจุบัน (${activeRepairs.length})</button>
          <button type="button" onclick="setRepairViewMode('trash')" class="px-4 py-2 rounded-xl text-xs font-bold transition ${repairViewMode === "trash" ? "bg-emerald-600 text-white shadow" : "bg-white border text-slate-600 hover:bg-slate-50"}">♻️ ถังขยะ / กู้คืนรายการ (${trashedRepairs.length})</button>
        </div>
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> เชื่อมต่อข้อมูลสด (Real-time)
        </span>
      </div>

      <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[780px] text-left text-xs">
            <thead class="bg-slate-50 border-b text-slate-600">
              <tr>
                <th class="p-3.5">${repairViewMode === "trash" ? "รหัสคิว / เวลาที่ลบ" : "รหัสคิว / นัดส่ง"}</th>
                <th class="p-3.5">ผู้แจ้ง / ระดับชั้น / แผนก</th>
                <th class="p-3.5">อุปกรณ์ & อาการเสีย</th>
                <th class="p-3.5">สถานะงานซ่อม</th>
                <th class="p-3.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              ${
                repairs.length === 0
                  ? `<tr><td colspan="5" class="p-8 text-center text-slate-400">${repairViewMode === "trash" ? "ยังไม่มีรายการในถังขยะ" : "ยังไม่มีรายการแจ้งซ่อม"}</td></tr>`
                  : repairs
                      .map((r) =>
                        repairViewMode === "trash"
                          ? `
                  <tr class="bg-slate-50/60 hover:bg-emerald-50/40">
                    <td class="p-3.5 align-top whitespace-nowrap">
                      <div class="font-mono font-bold text-slate-700">#${r.ticket_id}</div>
                      <div class="text-[11px] text-red-600 mt-1">ลบเมื่อ: ${r.deleted_at ? new Date(r.deleted_at).toLocaleString("th-TH") : "-"}</div>
                    </td>
                    <td class="p-3.5 align-top max-w-[220px]">
                      <div class="font-bold text-slate-800">${r.full_name}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5">${r.department} (${r.education_level || "-"})</div>
                    </td>
                    <td class="p-3.5 align-top max-w-[260px]">
                      <span class="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">${r.device_label}</span>
                      <p class="mt-1 text-slate-600">${r.symptom}</p>
                    </td>
                    <td class="p-3.5 align-top">
                      <span class="inline-block px-2.5 py-1 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 font-semibold">ส่งมอบเรียบร้อย</span>
                    </td>
                    <td class="p-3.5 align-top text-right whitespace-nowrap">
                      <button type="button" onclick="restoreRepair('${r.id}', '${r.ticket_id}')" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm">♻️ กู้คืนรายการ (Restore)</button>
                    </td>
                  </tr>
                `
                          : `
                  <tr class="hover:bg-blue-50/30">
                    <td class="p-3.5 align-top whitespace-nowrap">
                      <div class="font-mono font-bold text-brand-700">#${r.ticket_id}</div>
                      ${r.is_urgent ? '<span class="inline-block mt-1 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">งานเร่งด่วน</span>' : ""}
                      <div class="text-[11px] text-slate-500 mt-1">${window.formatThaiBE(r.booking_date)} · ${r.booking_time} น.</div>
                    </td>
                    <td class="p-3.5 align-top max-w-[220px]">
                      <div class="font-bold text-slate-800">${r.full_name}</div>
                      <span class="inline-block mt-0.5 px-2 py-0.5 rounded bg-blue-50 text-brand-700 text-[10px] font-semibold">${r.education_level || "-"}</span>
                      <div class="text-[11px] text-slate-500 mt-0.5">${r.department}</div>
                      ${r.line_user_id ? '<div class="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">🔗 เชื่อม LINE OA แล้ว</div>' : ""}
                      ${r.contact_line ? `<div class="text-[11px] text-emerald-700 font-semibold mt-0.5">💬 LINE/โทร: ${r.contact_line}</div>` : ""}
                    </td>
                    <td class="p-3.5 align-top max-w-[260px]">
                      <span class="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">${r.device_label}${r.device_model ? " · " + r.device_model : ""}</span>
                      <p class="mt-1 text-slate-700">${r.symptom}</p>
                      ${r.technician_note ? `<p class="mt-1 text-[11px] text-brand-700 bg-brand-50 p-1.5 rounded">ช่าง: ${r.technician_note}</p>` : ""}
                    </td>
                    <td class="p-3.5 align-top">
                      <select onchange="changeRepairStatus('${r.id}', this.value)" class="px-2.5 py-1.5 rounded-xl border text-xs font-semibold bg-slate-50">
                        ${window.ITFIX_DATA.STATUS_OPTIONS.map(
                          (o) => `<option value="${o.value}" ${o.value === r.status ? "selected" : ""}>${o.label}</option>`
                        ).join("")}
                      </select>
                    </td>
                    <td class="p-3.5 align-top text-right whitespace-nowrap space-x-1">
                      <button type="button" onclick="window.open('https://chat.line.biz/', '_blank')" class="px-2.5 py-1.5 rounded-xl bg-[#06C755]/10 text-emerald-700 hover:bg-[#06C755] hover:text-white font-semibold">💬 แชท LINE OA</button>
                      <button onclick="printRepairTicket('${r.id}')" class="px-2.5 py-1.5 rounded-xl bg-blue-50 text-brand-700 hover:bg-brand-600 hover:text-white font-semibold">🖨️ พิมพ์ใบรับซ่อม</button>
                      <button onclick="openNoteModal('${r.id}')" class="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-800 hover:text-white font-semibold">📝 บันทึกช่าง</button>
                      ${r.status === "delivered" ? `<button type="button" onclick="softDeleteRepair('${r.id}', '${r.ticket_id}')" class="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-sm">🗑️ ลบ</button>` : ""}
                    </td>
                  </tr>
                `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.changeRepairStatus = async function (id, status) {
    const beforeList = await window.ITFIX_DB.getRepairs();
    const prevItem = beforeList.find((x) => x.id === id);
    const previousStatus = prevItem ? prevItem.status : "";

    await window.ITFIX_DB.updateRepair(id, {
      status,
      last_notified_status: status,
      technician_name: currentUser.name,
      updated_at: new Date().toISOString(),
    });
    await renderTabContent();
    sendSilentLineStatusUpdate(id, { previousStatus, newStatus: status });
  };

  function showAdminToast(message, isSuccess = true) {
    document.getElementById("adminLineToast")?.remove();
    const toast = document.createElement("div");
    toast.id = "adminLineToast";
    toast.className = `fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl border ${
      isSuccess
        ? "bg-emerald-600 text-white border-emerald-500"
        : "bg-slate-900 text-amber-200 border-slate-700"
    }`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
  }

  async function sendSilentLineStatusUpdate(id, opts = {}) {
    const list = await window.ITFIX_DB.getRepairs();
    const r = list.find((x) => x.id === id);
    if (!r) return;

    if (!r.line_user_id) {
      showAdminToast("✅ บันทึกสถานะเรียบร้อย (⚠️ ใบงานนี้ยังไม่ได้สแกนเชื่อม LINE OA)", false);
      return;
    }

    const ticketCode = String(r.ticket_id || "").startsWith("#") ? r.ticket_id : `#${r.ticket_id}`;
    const rawLabel = String(r.device_label || "-").trim();
    const rawModel = String(r.device_model || "").trim();
    const deviceDisplay =
      rawModel && !rawLabel.toLowerCase().includes(rawModel.toLowerCase())
        ? `${rawLabel} (${rawModel})`
        : rawLabel;

    const STATUS_ORDER = ["waiting_dropoff", "checking", "repairing", "completed", "delivered"];
    const currentStatus = opts.newStatus || r.status || "waiting_dropoff";
    const statusObj = (window.ITFIX_DATA?.STATUS_OPTIONS || []).find((o) => o.value === currentStatus);
    const statusLabel = statusObj ? statusObj.label : currentStatus;

    const prevIdx = STATUS_ORDER.indexOf(opts.previousStatus || "");
    const newIdx = STATUS_ORDER.indexOf(currentStatus);
    const isMistakeOrBackward = Boolean(prevIdx >= 0 && newIdx >= 0 && newIdx <= prevIdx);

    let messages = [];
    if (isMistakeOrBackward) {
      messages = [
        `🙏 ขออภัยในความไม่สะดวกครับ เนื่องจากเมื่อสักครู่เจ้าหน้าที่อัปเดตสถานะคลาดเคลื่อน สถานะที่ถูกต้องล่าสุดของใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} คือ ${statusLabel} ครับ`,
      ];
    } else if (currentStatus === "waiting_dropoff") {
      messages = [
        `📥 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} ได้รับคำขอแจ้งซ่อมแล้ว กรุณานำเครื่องมาส่งตามวันเวลานัดหมายที่แผนก IT อาคาร 7 ครับ`,
      ];
    } else if (currentStatus === "checking") {
      messages = [
        `🔍 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} เจ้าหน้าที่ได้รับเครื่องและกำลังดำเนินการตรวจเช็กอาการเสียให้แล้วครับ`,
      ];
    } else if (currentStatus === "repairing") {
      messages = [
        `🛠️ [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} อยู่ในขั้นตอนการซ่อมบำรุง/จัดเตรียมอะไหล่ หากมีความคืบหน้าจะรีบแจ้งให้ทราบครับ`,
      ];
    } else if (currentStatus === "completed") {
      messages = [
        `✅ [ITFix Pattani] ข่าวดีครับ! ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} ซ่อมเสร็จเรียบร้อยแล้วครับ`,
        `🔔 [แจ้งเตือนย้ำครั้งที่ 2 - ITFix Pattani] กรุณาติดต่อรับเครื่องคืนได้ที่แผนกวิชาเทคโนโลยีสารสนเทศ อาคาร 7 วอศ.ปัตตานี (บริการฟรีไม่มีค่าใช้จ่าย) ครับ`,
      ];
    } else if (currentStatus === "delivered") {
      messages = [
        `🎉 [ITFix Pattani] ใบงาน ${ticketCode} ส่งมอบเครื่องคืนเรียบร้อยแล้ว ขอบคุณที่ใช้บริการศูนย์ซ่อมแผนก IT ครับ (สามารถให้คะแนนรีวิวบริการได้ที่ https://pnvcitservice-byte.github.io/itfix-pattani/)`,
      ];
    } else {
      messages = [
        `📢 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} อัปเดตสถานะเป็น ${statusLabel} ครับ`,
      ];
    }

    try {
      const res = await fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/notify-line", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          line_user_id: r.line_user_id,
          contact_line: r.contact_line || "",
          messages,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.pushed) {
        showAdminToast("✅ อัปเดตสถานะและส่งแจ้งเตือนเข้า LINE OA ของผู้แจ้งซ่อมอัตโนมัติเรียบร้อยแล้ว", true);
      } else {
        showAdminToast("✅ บันทึกสถานะเรียบร้อย (⚠️ ส่ง LINE อัตโนมัติไม่สำเร็จ กรุณาตรวจสอบแชท LINE OA)", false);
      }
    } catch {
      showAdminToast("✅ บันทึกสถานะเรียบร้อย (⚠️ ไม่สามารถเชื่อมต่อ LINE API ชั่วคราว)", false);
    }
  }

  window.openLineNotifyModal = async function (id, opts = {}) {
    const list = await window.ITFIX_DB.getRepairs();
    const r = list.find((x) => x.id === id);
    if (!r) return;

    const ticketCode = String(r.ticket_id || "").startsWith("#") ? r.ticket_id : `#${r.ticket_id}`;
    const rawLabel = String(r.device_label || "-").trim();
    const rawModel = String(r.device_model || "").trim();
    const deviceDisplay =
      rawModel && !rawLabel.toLowerCase().includes(rawModel.toLowerCase())
        ? `${rawLabel} (${rawModel})`
        : rawLabel;

    const STATUS_ORDER = ["waiting_dropoff", "checking", "repairing", "completed", "delivered"];
    const currentStatus = opts.newStatus || r.status || "waiting_dropoff";
    const statusObj = (window.ITFIX_DATA?.STATUS_OPTIONS || []).find((o) => o.value === currentStatus);
    const statusLabel = statusObj ? statusObj.label : currentStatus;

    const prevIdx = STATUS_ORDER.indexOf(opts.previousStatus || "");
    const newIdx = STATUS_ORDER.indexOf(currentStatus);
    const isMistakeOrBackward = Boolean(opts.fromDropdown && prevIdx >= 0 && newIdx >= 0 && newIdx <= prevIdx);

    let messages = [];
    if (isMistakeOrBackward) {
      messages = [
        `🙏 ขออภัยในความไม่สะดวกครับ เนื่องจากเมื่อสักครู่เจ้าหน้าที่อัปเดตสถานะคลาดเคลื่อน สถานะที่ถูกต้องล่าสุดของใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} คือ ${statusLabel} ครับ`,
      ];
    } else if (currentStatus === "waiting_dropoff") {
      messages = [
        `📥 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} ได้รับคำขอแจ้งซ่อมแล้ว กรุณานำเครื่องมาส่งตามวันเวลานัดหมายที่แผนก IT อาคาร 7 ครับ`,
      ];
    } else if (currentStatus === "checking") {
      messages = [
        `🔍 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} เจ้าหน้าที่ได้รับเครื่องและกำลังดำเนินการตรวจเช็กอาการเสียให้แล้วครับ`,
      ];
    } else if (currentStatus === "repairing") {
      messages = [
        `🛠️ [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} อยู่ในขั้นตอนการซ่อมบำรุง/จัดเตรียมอะไหล่ หากมีความคืบหน้าจะรีบแจ้งให้ทราบครับ`,
      ];
    } else if (currentStatus === "completed") {
      messages = [
        `✅ [ITFix Pattani] ข่าวดีครับ! ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} ซ่อมเสร็จเรียบร้อยแล้วครับ`,
        `🔔 [แจ้งเตือนย้ำครั้งที่ 2 - ITFix Pattani] กรุณาติดต่อรับเครื่องคืนได้ที่แผนกวิชาเทคโนโลยีสารสนเทศ อาคาร 7 วอศ.ปัตตานี (บริการฟรีไม่มีค่าใช้จ่าย) ครับ`,
      ];
    } else if (currentStatus === "delivered") {
      messages = [
        `🎉 [ITFix Pattani] ใบงาน ${ticketCode} ส่งมอบเครื่องคืนเรียบร้อยแล้ว ขอบคุณที่ใช้บริการศูนย์ซ่อมแผนก IT ครับ (สามารถให้คะแนนรีวิวบริการได้ที่ https://pnvcitservice-byte.github.io/itfix-pattani/)`,
      ];
    } else {
      messages = [
        `📢 [ITFix Pattani] ใบงาน ${ticketCode} อุปกรณ์ ${deviceDisplay} อัปเดตสถานะเป็น ${statusLabel} ครับ`,
      ];
    }

    const oaBasicId = String(window.ITFIX_CONFIG?.LINE_OA_BASIC_ID || "@594mzuvc").trim() || "@594mzuvc";
    const hasLinkedLine = Boolean(r.line_user_id);
    let pushedAuto = false;

    let pushStatusText = hasLinkedLine
      ? `📲 กำลังส่งข้อความแจ้งเตือนเข้าแชท LINE OA (${oaBasicId}) อัตโนมัติ...`
      : `⚠️ ผู้แจ้งซ่อมยังไม่ได้สแกนเชื่อม LINE OA (${oaBasicId}) — กรุณาคัดลอกข้อความด้านล่างส่งให้ผู้แจ้งซ่อม หรือให้ผู้แจ้งซ่อมสแกน QR Code เพื่อเปิดรับแจ้งเตือนอัตโนมัติ`;

    try {
      const res = await fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/notify-line", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          line_user_id: r.line_user_id || "",
          contact_line: r.contact_line || "",
          messages,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.pushed) {
        pushedAuto = true;
        pushStatusText = `✅ ส่งข้อความแจ้งเตือนเข้าแชท LINE OA ของผู้แจ้งซ่อมอัตโนมัติเรียบร้อยแล้ว! (${messages.length} ข้อความ)`;
      }
    } catch {}

    const oaChatUrl = `https://line.me/R/oaMessage/${encodeURIComponent(oaBasicId)}/`;

    const msgCardsHtml = messages
      .map(
        (m, idx) => `
      <div class="p-3 rounded-xl border ${idx === 1 ? "border-amber-300 bg-amber-50/50" : "border-slate-200 bg-slate-50"} space-y-2">
        <div class="flex items-center justify-between text-xs font-bold ${idx === 1 ? "text-amber-800" : "text-slate-700"}">
          <span>${messages.length === 2 ? (idx === 0 ? "ข้อความแจ้งเตือนครั้งที่ 1 (แจ้งซ่อมเสร็จ)" : "ข้อความแจ้งเตือนครั้งที่ 2 (แจ้งย้ำมารับเครื่อง)") : isMistakeOrBackward ? "ข้อความขออภัย (อัตโนมัติ)" : `ข้อความแจ้งเตือนสถานะ: ${statusLabel}`}</span>
        </div>
        <textarea id="lineNotifyText_${idx}" rows="3" class="w-full px-3 py-2 rounded-xl border bg-white text-xs leading-relaxed">${m}</textarea>
        <div class="flex flex-col sm:flex-row gap-2">
          <button type="button" onclick="copyLineNotifyIdx(${idx})" class="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow">📋 คัดลอกข้อความ</button>
          <button type="button" onclick="sendLineChatIdx(${idx}, '${oaChatUrl.replace(/'/g, "\\'")}')" class="flex-1 py-2 px-3 rounded-xl ${idx === 1 ? "bg-amber-600 hover:bg-amber-700" : "bg-[#06C755] hover:bg-[#05b34c]"} text-white font-bold text-xs shadow">📱 เปิดแชท LINE OA (${oaBasicId})</button>
        </div>
      </div>
    `
      )
      .join("");

    document.getElementById("noteModalTitle").textContent = `📲 แจ้งเตือน LINE อัจฉริยะ (${ticketCode})`;
    document.getElementById("noteModalBody").innerHTML = `
      <div class="p-3 rounded-xl ${pushedAuto ? "bg-emerald-50 border border-emerald-300 text-emerald-900" : isMistakeOrBackward ? "bg-amber-50 border border-amber-300 text-amber-900" : "bg-amber-50 border border-amber-200 text-amber-900"} text-xs font-semibold leading-relaxed">
        ${pushStatusText}
      </div>
      <div class="text-xs space-y-1 text-slate-600">
        <div><strong>ผู้แจ้งซ่อม:</strong> ${r.full_name} (${r.department})</div>
        <div><strong>สถานะการเชื่อม LINE OA:</strong> ${hasLinkedLine ? '<span class="font-bold text-emerald-700">🔗 เชื่อม LINE OA แล้ว (ส่งอัตโนมัติ)</span>' : `<span class="font-bold text-amber-700">ยังไม่ได้สแกนเชื่อม LINE OA (${oaBasicId})</span>`}</div>
      </div>
      <div class="space-y-3">${msgCardsHtml}</div>
    `;
    document.getElementById("noteModal").classList.remove("hidden");
  };

  window.copyLineNotifyIdx = async function (idx) {
    const txt = document.getElementById(`lineNotifyText_${idx}`)?.value || "";
    try {
      await navigator.clipboard.writeText(txt);
      alert("คัดลอกข้อความแจ้งเตือน LINE เรียบร้อยแล้ว!");
    } catch {
      alert("กรุณากด Ctrl+C เพื่อคัดลอกข้อความ");
    }
  };

  window.sendLineChatIdx = async function (idx, modeOrUrl) {
    const txt = document.getElementById(`lineNotifyText_${idx}`)?.value || "";
    try {
      await navigator.clipboard.writeText(txt);
    } catch {}
    if (modeOrUrl === "share") {
      window.location.href = `line://msg/text/${encodeURIComponent(txt)}`;
    } else {
      window.open(modeOrUrl, "_blank");
    }
  };

  window.openNoteModal = async function (id) {
    const list = await window.ITFIX_DB.getRepairs();
    const r = list.find((x) => x.id === id);
    if (!r) return;
    document.getElementById("noteModalTitle").textContent = `รายละเอียดงาน #${r.ticket_id}`;
    document.getElementById("noteModalBody").innerHTML = `
      <div><strong>อุปกรณ์:</strong> ${r.device_label}</div>
      <div><strong>อาการ:</strong> ${r.symptom}</div>
      ${r.photo_data_url ? `<img src="${r.photo_data_url}" onclick="window.open('${r.photo_data_url}','_blank')" title="คลิกเพื่อขยายใหญ่" class="w-full max-h-56 object-contain rounded-xl border bg-slate-50 cursor-zoom-in" />` : '<div class="text-slate-400">ไม่มีรูปภาพแนบ</div>'}
      <div>
        <label class="block font-semibold mb-1">ชื่อช่างผู้รับผิดชอบ</label>
        <input id="editTechName" value="${r.technician_name === "รอจัดสรรช่าง" ? currentUser.name : r.technician_name}" class="w-full px-3 py-2 rounded-xl border bg-slate-50" />
      </div>
      <div>
        <label class="block font-semibold mb-1">บันทึกการซ่อมของช่าง (Technician Note)</label>
        <textarea id="editTechNote" rows="3" class="w-full px-3 py-2 rounded-xl border bg-slate-50">${r.technician_note || ""}</textarea>
      </div>
      <button onclick="saveTechNote('${r.id}')" class="w-full py-2.5 rounded-xl bg-brand-600 text-white font-bold">บันทึกข้อมูลช่าง</button>
    `;
    document.getElementById("noteModal").classList.remove("hidden");
  };

  window.closeNoteModal = function () {
    document.getElementById("noteModal").classList.add("hidden");
  };

  window.saveTechNote = async function (id) {
    await window.ITFIX_DB.updateRepair(id, {
      technician_name: document.getElementById("editTechName").value.trim(),
      technician_note: document.getElementById("editTechNote").value.trim(),
      updated_at: new Date().toISOString(),
    });
    closeNoteModal();
    renderTabContent();
  };

  window.printRepairTicket = async function (id) {
    const list = await window.ITFIX_DB.getRepairs();
    const item = list.find((x) => x.id === id);
    if (!item) return;

    const rawLabel = String(item.device_label || "-").trim();
    const rawModel = String(item.device_model || "").trim();
    const deviceDisplay =
      rawModel && !rawLabel.toLowerCase().includes(rawModel.toLowerCase())
        ? `${rawLabel} (${rawModel})`
        : rawLabel;

    const statusMeta = (window.ITFIX_DATA?.STATUS_META || {})[item.status] || {
      label: item.status || "รอรับเครื่อง",
    };
    const ticketCode = String(item.ticket_id || "").startsWith("#")
      ? item.ticket_id
      : `#${item.ticket_id}`;
    const issuedDate = window.formatThaiBE
      ? window.formatThaiBE(new Date().toISOString().slice(0, 10))
      : new Date().toLocaleDateString("th-TH");
    const bookingDateStr = window.formatThaiBE
      ? window.formatThaiBE(item.booking_date)
      : item.booking_date || "-";
    const receiverName =
      item.technician_name && item.technician_name !== "รอจัดสรรช่าง"
        ? item.technician_name
        : currentUser?.name || "....................................................";
    const techNoteHtml = item.technician_note
      ? `<div class="note-content">${String(item.technician_note).replace(/\n/g, "<br>")}</div>`
      : `<div class="write-line"></div><div class="write-line"></div>`;

    const w = window.open("", "_blank", "width=900,height=1050");
    if (!w) return;
    w.document.write(`<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <title>ใบรับซ่อม / ใบส่งมอบงานบริการ ${ticketCode} - ITFix Pattani</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Sarabun', 'Tahoma', sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      margin: 0;
      padding: 20px;
      font-size: 13.5px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      padding: 9px 18px;
      border-radius: 8px;
      border: none;
      font-family: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary { background: #1d4ed8; color: #fff; }
    .btn-secondary { background: #e2e8f0; color: #1e293b; }
    .sheet {
      max-width: 210mm;
      margin: 0 auto;
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 18px 22px;
      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.08);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2.5px solid #1e3a8a;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .org-title { font-size: 17px; font-weight: 800; color: #1e3a8a; margin: 0; }
    .org-sub { font-size: 12.5px; color: #334155; margin: 2px 0 0; }
    .doc-title {
      margin-top: 8px;
      display: inline-block;
      background: #eff6ff;
      color: #1e3a8a;
      border: 1px solid #bfdbfe;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 13.5px;
      font-weight: 800;
    }
    .ticket-box {
      min-width: 185px;
      border: 1.5px solid #1e3a8a;
      border-radius: 8px;
      padding: 8px 12px;
      text-align: right;
      background: #f8fafc;
    }
    .ticket-label { font-size: 11px; color: #475569; font-weight: 600; }
    .ticket-no { font-size: 20px; font-weight: 800; color: #1d4ed8; letter-spacing: 0.5px; line-height: 1.2; }
    .ticket-meta { font-size: 11.5px; color: #334155; margin-top: 4px; }
    .badge-urgent {
      display: inline-block;
      background: #dc2626;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 1px 8px;
      border-radius: 999px;
      margin-left: 4px;
    }
    .badge-normal {
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      font-size: 11px;
      font-weight: 700;
      padding: 1px 8px;
      border-radius: 999px;
    }
    .section-title {
      font-size: 13px;
      font-weight: 800;
      color: #1e3a8a;
      background: #f1f5f9;
      padding: 5px 10px;
      border-left: 4px solid #1d4ed8;
      margin: 12px 0 8px;
    }
    table.info-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    table.info-table th, table.info-table td {
      border: 1px solid #cbd5e1;
      padding: 6px 10px;
      vertical-align: top;
      text-align: left;
    }
    table.info-table th {
      background: #f8fafc;
      color: #334155;
      font-weight: 700;
      width: 20%;
      white-space: nowrap;
    }
    .note-box {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 8px 12px;
      min-height: 58px;
      background: #fff;
    }
    .note-content { font-size: 13px; color: #0f172a; }
    .write-line {
      border-bottom: 1px dotted #94a3b8;
      height: 24px;
      margin-bottom: 4px;
    }
    table.fee-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-top: 6px;
    }
    table.fee-table th, table.fee-table td {
      border: 1px solid #cbd5e1;
      padding: 6px 10px;
    }
    table.fee-table th { background: #1e3a8a; color: #fff; font-weight: 700; text-align: center; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .total-row td {
      background: #eff6ff;
      font-weight: 800;
      color: #1e3a8a;
      font-size: 14px;
    }
    .free-notice {
      margin-top: 10px;
      padding: 8px 12px;
      border: 1.5px solid #0284c7;
      background: #f0f9ff;
      border-radius: 6px;
      font-size: 12px;
      color: #0c4a6e;
    }
    .signatures {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      margin-top: 22px;
      padding-top: 10px;
    }
    .sig-box {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px 10px 10px;
      text-align: center;
      font-size: 12px;
    }
    .sig-title { font-weight: 700; color: #1e293b; margin-bottom: 28px; }
    .sig-line { border-bottom: 1px dotted #475569; margin: 0 8px 5px; height: 1px; }
    .sig-name { color: #334155; font-size: 11.5px; }
    .sig-date { color: #64748b; font-size: 11px; margin-top: 4px; }
    @page { size: A4 portrait; margin: 10mm; }
    @media print {
      body { background: #fff; padding: 0; }
      .no-print { display: none !important; }
      .sheet { border: none; box-shadow: none; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button class="btn btn-secondary" onclick="window.close()">ปิดหน้าต่าง</button>
    <button class="btn btn-primary" onclick="window.print()">🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <h1 class="org-title">ศูนย์ซ่อมบำรุงและบริการเทคโนโลยีสารสนเทศ (ITFix Pattani)</h1>
        <p class="org-sub">แผนกวิชาเทคโนโลยีสารสนเทศ (IT) อาคาร 7 วิทยาลัยอาชีวศึกษาปัตตานี (PNVC)</p>
        <div class="doc-title">ใบรับซ่อม / ใบสำคัญรับฝากอุปกรณ์และส่งมอบงานบริการ</div>
      </div>
      <div class="ticket-box">
        <div class="ticket-label">เลขที่ใบงาน (Job Ticket No.)</div>
        <div class="ticket-no">${ticketCode}</div>
        <div class="ticket-meta">วันที่ออกเอกสาร: ${issuedDate}</div>
        <div class="ticket-meta">สถานะ: <strong>${statusMeta.label}</strong></div>
      </div>
    </div>

    <div class="section-title">1. ข้อมูลผู้ขอรับบริการและรายละเอียดอุปกรณ์</div>
    <table class="info-table">
      <tr>
        <th>ชื่อ-นามสกุลผู้แจ้งซ่อม</th>
        <td>${item.full_name || "-"}</td>
        <th>ระดับชั้น / สถานะ</th>
        <td>${item.education_level || "-"}</td>
      </tr>
      <tr>
        <th>แผนกวิชา / หน่วยงาน</th>
        <td>${item.department || "-"}</td>
        <th>ประเภทคิวบริการ</th>
        <td>${item.is_urgent ? '<span class="badge-urgent">งานเร่งด่วน</span>' : '<span class="badge-normal">คิวปกติ</span>'}</td>
      </tr>
      <tr>
        <th>ประเภทและรุ่นอุปกรณ์</th>
        <td><strong>${deviceDisplay}</strong></td>
        <th>วัน-เวลานัดส่งเครื่อง</th>
        <td>${bookingDateStr} เวลา ${item.booking_time || "-"} น.</td>
      </tr>
      <tr>
        <th>อาการเสียที่แจ้งซ่อม</th>
        <td colspan="3">${item.symptom || "-"}</td>
      </tr>
    </table>

    <div class="section-title">2. บันทึกผลการตรวจเช็ก / การดำเนินการของช่างเทคนิค</div>
    <div class="note-box">
      ${techNoteHtml}
    </div>

    <div class="section-title">3. รายการบริการและสรุปค่าใช้จ่าย</div>
    <table class="fee-table">
      <thead>
        <tr>
          <th style="width:8%">ลำดับ</th>
          <th>รายการดำเนินการ / บริการตรวจเช็กและซ่อมบำรุง</th>
          <th style="width:22%">ค่าบริการ (บาท)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="text-center">1</td>
          <td>บริการตรวจเช็ก วินิจฉัยอาการเสีย และซ่อมบำรุงอุปกรณ์ (${deviceDisplay})</td>
          <td class="text-right">0.00</td>
        </tr>
        <tr class="total-row">
          <td colspan="2" class="text-right">รวมค่าบริการทั้งสิ้น (ศูนย์บาทถ้วน)</td>
          <td class="text-right">0.00 บาท</td>
        </tr>
      </tbody>
    </table>

    <div class="free-notice">
      <strong>หมายเหตุ:</strong> บริการตรวจเช็กและซ่อมบำรุงเพื่อการศึกษาและบริการชุมชนโดยแผนกวิชาเทคโนโลยีสารสนเทศ ฟรีไม่มีค่าใช้จ่าย (ไม่รวมค่าอะไหล่ฮาร์ดแวร์กรณีจำเป็นต้องจัดซื้อเปลี่ยนใหม่ซึ่งผู้แจ้งซ่อมเป็นผู้จัดหามาเอง)
    </div>

    <div class="signatures">
      <div class="sig-box">
        <div class="sig-title">ลงชื่อผู้ส่งซ่อม / เจ้าของอุปกรณ์</div>
        <div class="sig-line"></div>
        <div class="sig-name">( ${item.full_name || "........................................"} )</div>
        <div class="sig-date">วันที่ ......... / ......... / .............</div>
      </div>
      <div class="sig-box">
        <div class="sig-title">ลงชื่อเจ้าหน้าที่ / นักศึกษาผู้รับเครื่อง</div>
        <div class="sig-line"></div>
        <div class="sig-name">( ${receiverName} )</div>
        <div class="sig-date">ตำแหน่ง: เจ้าหน้าที่/ช่างเทคนิคแผนก IT<br>วันที่ ......... / ......... / .............</div>
      </div>
      <div class="sig-box">
        <div class="sig-title">ลงชื่อผู้รับเครื่องคืน (เมื่อซ่อมเสร็จ)</div>
        <div class="sig-line"></div>
        <div class="sig-name">( .................................................. )</div>
        <div class="sig-date">วันที่รับคืน ......... / ......... / .............</div>
      </div>
    </div>
  </div>
</body>
</html>`);
    w.document.close();
  };

  // ==================== AI TAB ====================
  function renderAiTab(container) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl border shadow-sm overflow-hidden max-w-3xl mx-auto">
        <div class="px-5 py-4 bg-slate-900 text-white flex justify-between items-center">
          <div><div class="font-bold text-sm">🤖 IT Triage Assistant (โหมดช่างเทคนิค)</div><div class="text-[11px] text-slate-400">ถาม-ตอบวิเคราะห์อาการเสียเชิงลึกด้วย Gemini</div></div>
          <button onclick="adminResetAi()" class="px-2.5 py-1 rounded-lg bg-slate-800 text-xs">↻ เริ่มใหม่</button>
        </div>
        <div id="adminAiMsgs" class="p-5 space-y-4 bg-slate-50 min-h-[320px] max-h-[460px] overflow-y-auto text-xs sm:text-sm"></div>
        <form id="adminAiForm" class="p-4 bg-white border-t flex gap-2">
          <input id="adminAiInput" type="text" placeholder="พิมพ์อาการเสียเครื่องลูกค้าเพื่อวิเคราะห์..." class="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border text-xs sm:text-sm" />
          <button id="adminAiBtn" type="submit" class="px-4 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs">ส่ง</button>
        </form>
      </div>
    `;
    document.getElementById("adminAiForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("adminAiInput");
      const btn = document.getElementById("adminAiBtn");
      const box = document.getElementById("adminAiMsgs");
      const text = input.value.trim();
      if (!text) return;
      adminChatHistory.push({ role: "user", text });
      box.innerHTML += `<div class="flex justify-end"><div class="bg-brand-600 text-white px-4 py-2.5 rounded-2xl max-w-[85%]">${text}</div></div>`;
      input.value = "";
      btn.disabled = true;
      try {
        const res = await window.callGeminiTriage(adminChatHistory, "technician");
        adminChatHistory.push({ role: "model", text: res.diagnosis });
        box.innerHTML += `
          <div class="bg-white p-4 rounded-2xl border space-y-2">
            <div class="font-bold text-brand-700">${res.category}</div>
            <p>${res.diagnosis}</p>
            <ul class="space-y-1 text-xs text-slate-600">${(res.checklist || []).map((c) => `<li>✅ ${c}</li>`).join("")}</ul>
            <div class="p-2.5 rounded-xl bg-amber-50 text-xs text-amber-900"><b>แนวทางช่าง:</b> ${res.technicianNote}</div>
          </div>
        `;
      } catch (err) {
        box.innerHTML += `<div class="p-3 rounded-xl bg-red-50 text-red-700 text-xs">❌ ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        box.scrollTop = box.scrollHeight;
      }
    });
  }
  window.adminResetAi = function () {
    adminChatHistory = [];
    renderTabContent();
  };

  // ==================== REVIEWS TAB (SUPER ADMIN - REALTIME + EDIT + BAN) ====================
  async function renderReviewsTab(container) {
    const reviews = await window.ITFIX_DB.getReviews(true);
    container.innerHTML = `
      <div class="bg-white rounded-2xl p-6 border shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-base">จัดการรีวิวจากผู้ใช้งานแบบ Real-time (${reviews.length})</h2>
          <span class="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">● เชื่อมต่อ Realtime</span>
        </div>
        ${
          reviews.length === 0
            ? '<div class="text-center py-8 text-xs text-slate-400">ยังไม่มีรีวิวในระบบ</div>'
            : reviews
                .map(
                  (r) => `
            <div class="p-4 rounded-xl border flex flex-col sm:flex-row justify-between gap-3 ${r.is_visible === false ? "opacity-60 bg-slate-100" : "bg-slate-50"}">
              <div class="text-xs space-y-1">
                <div class="font-bold text-sm">${r.reviewer_name} <span class="text-amber-500">${"★".repeat(r.rating)}</span></div>
                <div class="text-slate-500">${r.department} · ${r.device_name} ${r.device_id ? `<span class="font-mono text-[10px] text-slate-400">(${r.device_id})</span>` : ""}</div>
                <p class="italic text-slate-700">"${r.comment}"</p>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                <button onclick="openEditReviewModal('${r.id}')" class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold bg-white hover:bg-blue-50">✏️ แก้ไข</button>
                <button onclick="toggleRev('${r.id}', ${r.is_visible === false})" class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold bg-white">${r.is_visible === false ? "👁️ แสดง" : "🙈 ซ่อน"}</button>
                <button onclick="delRev('${r.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold">🗑️ ลบ</button>
              </div>
            </div>
          `
                )
                .join("")
        }
      </div>
    `;
  }

  window.openEditReviewModal = async function (id) {
    const reviews = await window.ITFIX_DB.getReviews(true);
    const r = reviews.find((x) => x.id === id);
    if (!r) return;
    document.getElementById("noteModalTitle").textContent = "✏️ แก้ไขรีวิวผู้ใช้งาน";
    document.getElementById("noteModalBody").innerHTML = `
      <div>
        <label class="block font-semibold mb-1">ชื่อผู้รีวิว</label>
        <input id="editRevName" value="${r.reviewer_name}" class="w-full px-3 py-2 rounded-xl border bg-slate-50" />
      </div>
      <div>
        <label class="block font-semibold mb-1">คะแนนดาว (1-5)</label>
        <select id="editRevRating" class="w-full px-3 py-2 rounded-xl border bg-slate-50">
          ${[5,4,3,2,1].map((n) => `<option value="${n}" ${n === Number(r.rating) ? "selected" : ""}>${n} ดาว</option>`).join("")}
        </select>
      </div>
      <div>
        <label class="block font-semibold mb-1">ข้อความรีวิว</label>
        <textarea id="editRevComment" rows="3" class="w-full px-3 py-2 rounded-xl border bg-slate-50">${r.comment}</textarea>
      </div>
      <button onclick="saveEditedReview('${r.id}')" class="w-full py-2.5 rounded-xl bg-brand-600 text-white font-bold">บันทึกการแก้ไขรีวิว</button>
    `;
    document.getElementById("noteModal").classList.remove("hidden");
  };

  window.saveEditedReview = async function (id) {
    await window.ITFIX_DB.updateReview(id, {
      reviewer_name: document.getElementById("editRevName").value.trim(),
      rating: Number(document.getElementById("editRevRating").value),
      comment: document.getElementById("editRevComment").value.trim(),
    });
    closeNoteModal();
    renderTabContent();
  };

  window.toggleRev = async function (id, visible) {
    await window.ITFIX_DB.updateReview(id, { is_visible: visible });
    renderTabContent();
  };
  window.delRev = async function (id) {
    if (!confirm("ยืนยันการลบรีวิวนี้?")) return;
    await window.ITFIX_DB.deleteReview(id);
    renderTabContent();
  };

  // ==================== STAFF TAB (SUPER ADMIN — 7-COLUMN TABLE + REAL-TIME) ====================
  const PROTECTED_STAFF_EMAILS = [
    "pnvcitservice@gmail.com",
    "fiesadd@gmail.com",
    "rxfie2680@gmail.com",
    "rofie.esor@gmail.com",
  ];

  async function renderStaffTab(container) {
    const staff = await window.ITFIX_DB.getStaff();
    container.innerHTML = `
      <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div class="p-5 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <div class="flex items-center gap-2">
              <h2 class="font-bold text-base text-slate-900">👥 จัดการบัญชีเจ้าหน้าที่ (${staff.length} บัญชี)</h2>
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Real-time
              </span>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">บัญชี Whitelist หลัก 4 บัญชีได้รับการป้องกันไม่ให้ถูกลบหรือระงับอัตโนมัติ</p>
          </div>
          <button type="button" onclick="openAddStaffModal()" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow">+ เพิ่มเจ้าหน้าที่ใหม่</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[820px] text-left text-xs">
            <thead class="bg-slate-50 border-b text-slate-600">
              <tr>
                <th class="p-3.5 text-center w-12">ลำดับ</th>
                <th class="p-3.5">ชื่อ-สกุลช่าง</th>
                <th class="p-3.5">อีเมล</th>
                <th class="p-3.5">รหัสผ่าน</th>
                <th class="p-3.5">บทบาท (Role)</th>
                <th class="p-3.5">สถานะ (Status)</th>
                <th class="p-3.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              ${staff
                .map((u, idx) => {
                  const isProtected = PROTECTED_STAFF_EMAILS.includes(String(u.email || "").toLowerCase());
                  return `
                <tr class="hover:bg-blue-50/30">
                  <td class="p-3.5 text-center font-bold text-slate-500">${idx + 1}</td>
                  <td class="p-3.5 font-bold text-slate-900">
                    ${u.name}
                    ${isProtected ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">🛡️ หลัก</span>' : ""}
                  </td>
                  <td class="p-3.5 font-mono text-slate-600">${u.email}</td>
                  <td class="p-3.5 whitespace-nowrap">
                    <span class="font-mono tracking-widest text-slate-400 mr-1.5">••••••••</span>
                    <button type="button" onclick="resetStaffPassword('${u.id}', '${String(u.name || "").replace(/'/g, "\\'")}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold">🔑 รีเซ็ต</button>
                  </td>
                  <td class="p-3.5">
                    ${
                      isProtected
                        ? `<span class="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 font-bold">${u.role === "super_admin" ? "Super Admin" : "Staff"}</span>`
                        : `<select onchange="changeStaffRole('${u.id}', this.value)" class="px-2 py-1 rounded-lg border bg-slate-50 font-semibold text-xs">
                            <option value="staff" ${u.role === "staff" ? "selected" : ""}>Staff</option>
                            <option value="super_admin" ${u.role === "super_admin" ? "selected" : ""}>Super Admin</option>
                          </select>`
                    }
                  </td>
                  <td class="p-3.5 whitespace-nowrap">
                    ${
                      u.is_active !== false
                        ? '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">🟢 ปกติ Active</span>'
                        : '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold text-[11px]">🔴 ระงับชั่วคราว Suspended</span>'
                    }
                  </td>
                  <td class="p-3.5 text-right whitespace-nowrap space-x-1">
                    <button type="button" onclick="openEditStaffModal('${u.id}')" class="px-2.5 py-1.5 rounded-lg border bg-white hover:bg-blue-50 font-semibold">✏️ แก้ไข</button>
                    ${
                      isProtected
                        ? '<span class="text-[10px] text-slate-400 px-2">ล็อกป้องกัน</span>'
                        : `<button type="button" onclick="toggleStaff('${u.id}', ${u.is_active === false})" class="px-2.5 py-1.5 rounded-lg border bg-white hover:bg-amber-50 font-semibold">${u.is_active !== false ? "⏸️ ระงับ" : "▶️ เปิดใช้"}</button>
                           <button type="button" onclick="removeStaff('${u.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-semibold">🗑️ ลบ</button>`
                    }
                  </td>
                </tr>
              `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.openAddStaffModal = function () {
    document.getElementById("noteModalTitle").textContent = "➕ เพิ่มเจ้าหน้าที่ใหม่";
    document.getElementById("noteModalBody").innerHTML = `
      <form id="modalAddStaffForm" class="space-y-3 text-xs">
        <div><label class="block font-semibold mb-1">ชื่อ-สกุลช่าง</label><input id="mStName" required class="w-full px-3 py-2 rounded-xl border bg-slate-50" /></div>
        <div><label class="block font-semibold mb-1">อีเมล</label><input id="mStEmail" type="email" required class="w-full px-3 py-2 rounded-xl border bg-slate-50" /></div>
        <div><label class="block font-semibold mb-1">รหัสผ่าน (6+ ตัวอักษร)</label><input id="mStPass" type="password" required minlength="6" class="w-full px-3 py-2 rounded-xl border bg-slate-50" /></div>
        <div><label class="block font-semibold mb-1">บทบาท (Role)</label><select id="mStRole" class="w-full px-3 py-2 rounded-xl border bg-slate-50"><option value="staff">Staff / ช่างเทคนิค</option><option value="super_admin">Super Admin</option></select></div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-600 text-white font-bold">สร้างบัญชีเจ้าหน้าที่</button>
      </form>
    `;
    document.getElementById("noteModal").classList.remove("hidden");
    document.getElementById("modalAddStaffForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const hash = await window.ITFIX_DB.sha256(document.getElementById("mStPass").value);
      await window.ITFIX_DB.upsertStaff({
        id: "usr-" + Date.now(),
        name: document.getElementById("mStName").value.trim(),
        email: document.getElementById("mStEmail").value.trim().toLowerCase(),
        password_hash: hash,
        role: document.getElementById("mStRole").value,
        is_active: true,
        failed_attempts: 0,
        locked_until: null,
        created_at: new Date().toISOString(),
      });
      closeNoteModal();
      renderTabContent();
    });
  };

  window.openEditStaffModal = async function (id) {
    const list = await window.ITFIX_DB.getStaff();
    const u = list.find((x) => x.id === id);
    if (!u) return;
    document.getElementById("noteModalTitle").textContent = `✏️ แก้ไขบัญชี: ${u.name}`;
    document.getElementById("noteModalBody").innerHTML = `
      <form id="modalEditStaffForm" class="space-y-3 text-xs">
        <div><label class="block font-semibold mb-1">ชื่อ-สกุลช่าง</label><input id="eStName" value="${u.name}" required class="w-full px-3 py-2 rounded-xl border bg-slate-50" /></div>
        <div><label class="block font-semibold mb-1">อีเมล</label><input id="eStEmail" type="email" value="${u.email}" required class="w-full px-3 py-2 rounded-xl border bg-slate-50" /></div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-600 text-white font-bold">บันทึกการแก้ไข</button>
      </form>
    `;
    document.getElementById("noteModal").classList.remove("hidden");
    document.getElementById("modalEditStaffForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      u.name = document.getElementById("eStName").value.trim();
      u.email = document.getElementById("eStEmail").value.trim().toLowerCase();
      await window.ITFIX_DB.upsertStaff(u);
      closeNoteModal();
      renderTabContent();
    });
  };

  window.resetStaffPassword = async function (id, name) {
    const np = prompt(`ตั้งรหัสผ่านใหม่สำหรับ ${name} (อย่างน้อย 6 ตัวอักษร):`);
    if (!np || np.length < 6) return;
    const list = await window.ITFIX_DB.getStaff();
    const u = list.find((x) => x.id === id);
    if (u) {
      u.password_hash = await window.ITFIX_DB.sha256(np);
      await window.ITFIX_DB.upsertStaff(u);
      alert(`รีเซ็ตรหัสผ่านของ ${name} เรียบร้อยแล้ว`);
    }
  };

  window.changeStaffRole = async function (id, role) {
    const list = await window.ITFIX_DB.getStaff();
    const u = list.find((x) => x.id === id);
    if (u && !PROTECTED_STAFF_EMAILS.includes(String(u.email || "").toLowerCase())) {
      u.role = role;
      await window.ITFIX_DB.upsertStaff(u);
      renderTabContent();
    }
  };

  window.toggleStaff = async function (id, active) {
    const list = await window.ITFIX_DB.getStaff();
    const u = list.find((x) => x.id === id);
    if (u && !PROTECTED_STAFF_EMAILS.includes(String(u.email || "").toLowerCase())) {
      u.is_active = active;
      await window.ITFIX_DB.upsertStaff(u);
      renderTabContent();
    }
  };
  window.removeStaff = async function (id) {
    const list = await window.ITFIX_DB.getStaff();
    const u = list.find((x) => x.id === id);
    if (u && PROTECTED_STAFF_EMAILS.includes(String(u.email || "").toLowerCase())) {
      alert("ไม่สามารถลบบัญชี Whitelist หลักได้");
      return;
    }
    if (!confirm("ยืนยันการลบบัญชีนี้?")) return;
    await window.ITFIX_DB.deleteStaff(id);
    renderTabContent();
  };

  // ==================== ANALYTICS & CSV EXPORT (SUPER ADMIN) ====================
  async function renderAnalyticsTab(container) {
    const repairs = await window.ITFIX_DB.getRepairs();
    const byDev = {};
    repairs.forEach((r) => (byDev[r.device_label] = (byDev[r.device_label] || 0) + 1));

    container.innerHTML = `
      <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-center">
          <div><h2 class="font-bold text-base">สถิติและออกรายงาน (${repairs.length} งาน)</h2></div>
          <button onclick="exportRepairsCsv()" class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">📥 Export Excel / CSV (UTF-8)</button>
        </div>
        <div class="space-y-3 text-xs">
          ${Object.entries(byDev)
            .map(([k, v]) => {
              const p = repairs.length ? Math.round((v / repairs.length) * 100) : 0;
              return `<div><div class="flex justify-between mb-1"><span>${k}</span><strong>${v} งาน (${p}%)</strong></div><div class="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-brand-600" style="width:${p}%"></div></div></div>`;
            })
            .join("") || '<div class="text-slate-400">ยังไม่มีข้อมูลงานซ่อม</div>'}
        </div>
      </div>
    `;
  }
  window.exportRepairsCsv = async function () {
    const repairs = await window.ITFIX_DB.getRepairs();
    const headers = ["รหัสคิว", "ผู้แจ้ง", "ระดับชั้น", "แผนก/หน่วยงาน", "อุปกรณ์", "อาการเสีย", "วันนัด", "เวลา", "เร่งด่วน", "สถานะ", "ช่าง", "บันทึกช่าง"];
    const rows = repairs.map((r) => [
      r.ticket_id, r.full_name, r.education_level, r.department, r.device_label, r.symptom,
      r.booking_date, r.booking_time, r.is_urgent ? "ด่วน" : "ปกติ", r.status, r.technician_name, r.technician_note,
    ]);
    const csv = "\uFEFF" + [headers, ...rows].map((row) => row.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `ITFix-Pattani-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  // ==================== SETTINGS & 6-DIGIT PIN (SUPER ADMIN) ====================
  async function renderSettingsTab(container) {
    const s = await window.ITFIX_DB.getSettings();
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
          <h3 class="font-bold text-sm">ตั้งค่าคิวรับซ่อม</h3>
          <div class="flex justify-between items-center p-3 rounded-xl bg-slate-50 border">
            <span>สถานะเปิดรับจองคิว</span>
            <button onclick="toggleQueueOpen(${!s.is_queue_open})" class="px-3.5 py-1.5 rounded-lg font-bold text-white ${s.is_queue_open ? "bg-emerald-600" : "bg-red-600"}">${s.is_queue_open ? "เปิดรับคิวอยู่" : "ปิดรับคิว"}</button>
          </div>
          <div class="flex justify-between items-center p-3 rounded-xl bg-slate-50 border">
            <span>จำนวนคิวสูงสุดต่อรอบเวลา</span>
            <input type="number" min="1" value="${s.max_queue_per_slot || 5}" onchange="updateMaxSlot(this.value)" class="w-20 px-2 py-1 rounded-lg border text-center font-bold" />
          </div>
          <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
            <label class="block font-bold text-emerald-800">ตั้งค่า LINE Official Account (LINE OA Basic ID)</label>
            <div class="flex gap-2">
              <input id="settingLineOaId" type="text" value="${s.line_oa_basic_id || ""}" placeholder="เช่น @itfix (เว้นว่างใช้โหมด QR ติดตามสถานะ)" class="flex-1 px-3 py-2 rounded-lg border bg-white text-xs" />
              <button type="button" onclick="saveLineOaBasicId()" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">บันทึก</button>
            </div>
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-3">
          <h3 class="font-bold text-sm">เปลี่ยนอีเมล / รหัสผ่าน (ยืนยัน PIN 6 หลักทางอีเมล)</h3>
          <p class="text-[11px] text-slate-500">ระบบจะส่งรหัส PIN 6 หลักไปยังอีเมลปัจจุบัน <strong>${currentUser.email}</strong> (ไม่แสดงรหัสบนหน้าเว็บเพื่อความปลอดภัย)</p>
          <button id="sendPinBtn" onclick="generateSixDigitPin()" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold">1. ส่งรหัส PIN 6 หลักไปยังอีเมล (อายุ 5 นาที)</button>
          <div id="pinDisplay" class="hidden p-3 rounded-xl bg-blue-50 border border-blue-200 text-brand-800 text-xs leading-relaxed"></div>
          <form id="pinChangeForm" class="space-y-2.5 pt-2">
            <input id="pinInput" maxlength="6" required placeholder="กรอก PIN 6 หลักจากอีเมล" class="w-full px-3 py-2 rounded-xl border text-center font-mono tracking-widest" />
            <input id="newAdminEmail" type="email" placeholder="อีเมลใหม่ (เว้นว่างหากไม่เปลี่ยน)" class="w-full px-3 py-2 rounded-xl border" />
            <input id="newAdminPass" type="password" placeholder="รหัสผ่านใหม่ (เว้นว่างหากไม่เปลี่ยน)" class="w-full px-3 py-2 rounded-xl border" />
            <button id="confirmPinBtn" type="submit" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">ยืนยัน PIN และบันทึก</button>
          </form>
        </div>
      </div>
    `;
    document.getElementById("pinChangeForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pinCode = document.getElementById("pinInput").value.trim();
      if (!/^\d{6}$/.test(pinCode)) {
        alert("กรุณากรอกรหัส PIN ตัวเลข 6 หลักที่ได้รับจากอีเมล");
        return;
      }
      if (!pendingPin || Date.now() > pendingPin.exp) {
        alert("กรุณากดปุ่ม '1. ส่งรหัส PIN 6 หลักไปยังอีเมล' ก่อน หรือรหัสอาจหมดอายุเกิน 5 นาทีแล้ว");
        return;
      }
      const confirmBtn = document.getElementById("confirmPinBtn");
      confirmBtn.disabled = true;
      confirmBtn.textContent = "กำลังตรวจสอบรหัส PIN...";
      try {
        const verifyRes = await fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/send-admin-pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "verify",
            email: pendingPin.email,
            pin: pinCode,
          }),
        });
        const verifyData = await verifyRes.json().catch(() => ({}));
        if (!verifyRes.ok || !verifyData.ok) {
          alert(verifyData.error || "รหัส PIN 6 หลักไม่ถูกต้องหรือหมดอายุแล้ว");
          return;
        }

        const oldEmail = currentUser.email;
        const newEmail = document.getElementById("newAdminEmail").value.trim().toLowerCase();
        const newPass = document.getElementById("newAdminPass").value;
        const changed = [];
        if (newEmail) {
          currentUser.email = newEmail;
          changed.push("อีเมล");
        }
        if (newPass) {
          currentUser.password_hash = await window.ITFIX_DB.sha256(newPass);
          changed.push("รหัสผ่าน");
        }
        await window.ITFIX_DB.upsertStaff(currentUser);
        setSession(currentUser);
        pendingPin = null;

        // แจ้งเตือนยืนยันการเปลี่ยนแปลงข้อมูลบัญชี
        fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/send-admin-pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "notify",
            email: currentUser.email || oldEmail,
            changedFields: changed.join(" และ ") || "ข้อมูลบัญชี",
          }),
        }).catch(() => {});

        alert("ยืนยัน PIN สำเร็จ และบันทึกการเปลี่ยนแปลงข้อมูลบัญชีเรียบร้อยแล้ว");
        showDashboard();
      } catch (err) {
        alert("ไม่สามารถตรวจสอบรหัส PIN ได้: " + (err?.message || "กรุณาลองใหม่อีกครั้ง"));
      } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "ยืนยัน PIN และบันทึก";
      }
    });
  }

  window.toggleQueueOpen = async function (open) {
    const s = await window.ITFIX_DB.getSettings();
    s.is_queue_open = open;
    await window.ITFIX_DB.saveSettings(s);
    renderTabContent();
  };
  window.updateMaxSlot = async function (val) {
    const s = await window.ITFIX_DB.getSettings();
    s.max_queue_per_slot = Math.max(1, Number(val) || 5);
    await window.ITFIX_DB.saveSettings(s);
  };
  window.saveLineOaBasicId = async function () {
    const val = (document.getElementById("settingLineOaId")?.value || "").trim();
    const s = await window.ITFIX_DB.getSettings();
    s.line_oa_basic_id = val;
    await window.ITFIX_DB.saveSettings(s);
    alert(val ? `บันทึก LINE OA Basic ID (${val}) เรียบร้อยแล้ว!` : "ล้างค่า LINE OA Basic ID แล้ว (ใช้โหมด QR ติดตามสถานะอัตโนมัติ)");
  };
  window.generateSixDigitPin = async function () {
    const btn = document.getElementById("sendPinBtn");
    const box = document.getElementById("pinDisplay");
    if (!currentUser?.email) {
      alert("ไม่พบอีเมลของบัญชีผู้ดูแลระบบ");
      return;
    }
    btn.disabled = true;
    btn.textContent = "กำลังส่งรหัส PIN 6 หลักเข้าอีเมล...";
    box.classList.add("hidden");
    try {
      const res = await fetch("https://sqwxbeslnvebelswtjbs.supabase.co/functions/v1/send-admin-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          email: currentUser.email,
          adminName: currentUser.name,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.pin_code) {
        throw new Error(data.error || "สร้างรหัส PIN 6 หลักไม่สำเร็จ");
      }

      const targetEndpoint =
        data.target_endpoint ||
        (currentUser.email.toLowerCase() === "pnvcitservice@gmail.com"
          ? "73205ad0bc3b210a06f491ff037f37bc"
          : encodeURIComponent(currentUser.email.toLowerCase()));

      const fsRes = await fetch(`https://formsubmit.co/ajax/${targetEndpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: "รหัสยืนยัน PIN 6 หลัก - ITFix Pattani",
          _template: "box",
          _captcha: "false",
          รหัส_PIN_6_หลัก: data.pin_code,
          บัญชีผู้ดูแลระบบ: currentUser.email,
          รายละเอียด:
            "รหัสมีอายุ 5 นาที สำหรับยืนยันการเปลี่ยนข้อมูลผู้ดูแลระบบ (ITFix Pattani แผนกวิชาเทคโนโลยีสารสนเทศ วอศ.ปัตตานี) หากคุณไม่ได้ขอรหัสนี้กรุณาเพิกเฉย",
        }),
      });
      const fsData = await fsRes.json().catch(() => ({}));
      if (!fsRes.ok || (fsData.success !== "true" && fsData.success !== true)) {
        throw new Error(
          fsData.message || `FormSubmit ส่งอีเมลไม่สำเร็จ (HTTP ${fsRes.status})`
        );
      }

      pendingPin = { email: currentUser.email, exp: Date.now() + 5 * 60 * 1000 };
      box.classList.remove("hidden", "bg-red-50", "border-red-200", "text-red-700", "bg-blue-50", "border-blue-200", "text-brand-800");
      box.classList.add("bg-emerald-50", "border-emerald-200", "text-emerald-800");
      box.textContent = `✅ ส่งรหัส PIN 6 หลักไปยังอีเมล ${currentUser.email} เรียบร้อยแล้ว กรุณาตรวจสอบในกล่องจดหมาย (หรือโฟลเดอร์ Spam) รหัสมีอายุ 5 นาที`;
    } catch (err) {
      box.classList.remove("hidden", "bg-blue-50", "border-blue-200", "text-brand-800");
      box.classList.add("bg-red-50", "border-red-200", "text-red-700");
      box.textContent = `❌ ${err.message}`;
    } finally {
      btn.disabled = false;
      btn.textContent = "1. ส่งรหัส PIN 6 หลักไปยังอีเมล (อายุ 5 นาที)";
    }
  };

  // Init
  const existing = getSession();
  if (existing) {
    currentUser = existing;
    showDashboard();
  }
})();
