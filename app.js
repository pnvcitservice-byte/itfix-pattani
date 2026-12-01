// ==============================================================================
// ITFix Pattani - Main Landing Page Logic (index.html)
// ==============================================================================

(function () {
  // 1. Always start at top (0px) on fresh load if no hash
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }

  // Mobile Menu Toggle
  window.toggleMobileMenu = function (force) {
    const el = document.getElementById("mobileMenu");
    if (!el) return;
    if (typeof force === "boolean") el.classList.toggle("hidden", !force);
    else el.classList.toggle("hidden");
  };

  // Populate Cascading Education Level -> Department selects
  function bindCascadingSelect(levelId, deptId) {
    const levelEl = document.getElementById(levelId);
    const deptEl = document.getElementById(deptId);
    if (!levelEl || !deptEl) return;

    levelEl.innerHTML =
      '<option value="">เลือกระดับชั้น / สถานะ...</option>' +
      window.ITFIX_DATA.EDUCATION_LEVELS.map(
        (o) => `<option value="${o.value}">${o.label}</option>`
      ).join("");

    levelEl.addEventListener("change", () => {
      const val = levelEl.value;
      const list = window.ITFIX_DATA.DEPARTMENTS_BY_LEVEL[val] || [];
      if (!val || list.length === 0) {
        deptEl.disabled = true;
        deptEl.className = "w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-400";
        deptEl.innerHTML = '<option value="">กรุณาเลือกระดับชั้นก่อน</option>';
      } else {
        deptEl.disabled = false;
        deptEl.className = "w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800";
        deptEl.innerHTML =
          '<option value="">เลือกแผนกวิชา / หน่วยงาน...</option>' +
          list.map((d) => `<option value="${d}">${d}</option>`).join("");
      }
    });
  }

  bindCascadingSelect("repEduLevel", "repDepartment");
  bindCascadingSelect("revEduLevel", "revDepartment");

  // ==================== THAI FLATPICKR (พ.ศ.) & REAL-TIME TIME SLOTS ====================
  const TIME_SLOTS = [
    { value: "08:30", label: "08:30 - 09:30 น.", hour: 8, min: 30 },
    { value: "09:30", label: "09:30 - 10:30 น. (แนะนำ)", hour: 9, min: 30 },
    { value: "11:00", label: "11:00 - 12:00 น.", hour: 11, min: 0 },
    { value: "13:30", label: "13:30 - 14:30 น.", hour: 13, min: 30 },
    { value: "15:00", label: "15:00 - 16:30 น.", hour: 15, min: 0 },
  ];

  function toLocalYmd(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function updateTimeSlotsForDate(selectedYmd) {
    const timeSelect = document.getElementById("repTime");
    if (!timeSelect) return;

    const now = new Date();
    const todayYmd = toLocalYmd(now);
    const isToday = selectedYmd === todayYmd;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    let firstAvailable = "";
    timeSelect.innerHTML = TIME_SLOTS.map((slot) => {
      const slotMinutes = slot.hour * 60 + slot.min;
      const isPast = isToday && nowMinutes >= slotMinutes;
      if (!isPast && !firstAvailable) firstAvailable = slot.value;
      return `<option value="${slot.value}" ${isPast ? "disabled" : ""}>${slot.label}${isPast ? " (เลยเวลาแล้ว)" : ""}</option>`;
    }).join("");

    if (firstAvailable) {
      timeSelect.value = firstAvailable;
    }
  }

  function syncCalendarYearBE(instance) {
    if (!instance || !instance.calendarContainer) return;
    const yearInput = instance.calendarContainer.querySelector(".cur-year");
    if (yearInput) {
      yearInput.value = String(instance.currentYear + 543);
    }
  }

  const repDate = document.getElementById("repDate");
  let repDatePicker = null;

  function nextWeekday(dateObj) {
    const d = new Date(dateObj);
    while (d.getDay() === 0 || d.getDay() === 6) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  function getDefaultBookingDate() {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const lastSlotMinutes = 15 * 60; // 15:00 น.
    const candidate = new Date(now);
    if (nowMinutes >= lastSlotMinutes) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return nextWeekday(candidate);
  }

  if (repDate && typeof window.flatpickr === "function") {
    const defaultDateObj = getDefaultBookingDate();
    repDatePicker = window.flatpickr(repDate, {
      locale: "th",
      dateFormat: "Y-m-d",
      altInput: true,
      altInputClass:
        "w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs sm:text-sm",
      minDate: "today",
      defaultDate: defaultDateObj,
      disable: [(date) => date.getDay() === 0 || date.getDay() === 6],
      formatDate: (dateObj, formatStr) => {
        if (formatStr === "Y-m-d") return toLocalYmd(dateObj);
        const d = String(dateObj.getDate()).padStart(2, "0");
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const yBE = dateObj.getFullYear() + 543;
        return `${d}/${m}/${yBE}`;
      },
      onReady: (_dates, dateStr, instance) => {
        syncCalendarYearBE(instance);
        updateTimeSlotsForDate(dateStr || toLocalYmd(defaultDateObj));
      },
      onOpen: (_dates, _dateStr, instance) => syncCalendarYearBE(instance),
      onMonthChange: (_dates, _dateStr, instance) => syncCalendarYearBE(instance),
      onYearChange: (_dates, _dateStr, instance) => syncCalendarYearBE(instance),
      onChange: (selectedDates, dateStr, instance) => {
        const picked = selectedDates?.[0];
        if (picked && (picked.getDay() === 0 || picked.getDay() === 6)) {
          alert("❌ วิทยาลัยอาชีวศึกษาปัตตานี ปิดทำการวันเสาร์–อาทิตย์ กรุณาเลือกวันจันทร์ – ศุกร์ (08:30 – 16:30 น.)");
          const mon = nextWeekday(picked);
          instance.setDate(mon, true);
          updateTimeSlotsForDate(toLocalYmd(mon));
          return;
        }
        updateTimeSlotsForDate(dateStr);
      },
    });
  } else if (repDate) {
    const defYmd = toLocalYmd(getDefaultBookingDate());
    repDate.value = defYmd;
    updateTimeSlotsForDate(defYmd);
  }

  // ==================== REPAIR MODAL (2 TABS + DRAG & DROP UPLOAD) ====================
  let selectedPhotoDataUrl = null;

  const DEVICE_MODELS_BY_TYPE = {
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
  };

  const DEVICE_MODEL_PLACEHOLDERS = {
    notebook: "เลือกหรือพิมพ์ยี่ห้อ/รุ่น เช่น Lenovo ThinkPad, ASUS TUF (เว้นว่างได้หากไม่ทราบ)",
    pc: "เลือกหรือพิมพ์ยี่ห้อ/รุ่น เช่น Dell OptiPlex, HP ProDesk, คอมประกอบ (เว้นว่างได้หากไม่ทราบ)",
    printer: "เลือกหรือพิมพ์ยี่ห้อ/รุ่น เช่น Epson L3210, Brother DCP-T420W (เว้นว่างได้หากไม่ทราบ)",
    projector: "เลือกหรือพิมพ์ยี่ห้อ/รุ่น เช่น Epson EB-X06, BenQ MS550 (เว้นว่างได้หากไม่ทราบ)",
  };

  function updateDeviceModelOptions(deviceType, clearInput = false) {
    const datalist = document.getElementById("deviceModelsList");
    const input = document.getElementById("repDeviceModel");
    if (!datalist || !input) return;

    const models = DEVICE_MODELS_BY_TYPE[deviceType] || DEVICE_MODELS_BY_TYPE.notebook;
    datalist.innerHTML = models.map((m) => `<option value="${m}"></option>`).join("");
    input.placeholder = DEVICE_MODEL_PLACEHOLDERS[deviceType] || DEVICE_MODEL_PLACEHOLDERS.notebook;
    if (clearInput) {
      input.value = "";
    }
  }

  document.querySelectorAll('input[name="deviceType"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        updateDeviceModelOptions(radio.value, true);
      }
    });
  });

  // ตั้งค่ารายการรุ่นเริ่มต้นเป็นโน้ตบุ๊ก
  updateDeviceModelOptions("notebook", false);

  window.switchRepairTab = function (tabNum) {
    const tab1 = document.getElementById("repairTab1");
    const tab2 = document.getElementById("repairTab2");
    const btn1 = document.getElementById("repairTabBtn1");
    const btn2 = document.getElementById("repairTabBtn2");
    if (!tab1 || !tab2 || !btn1 || !btn2) return;

    if (tabNum === 2) {
      tab1.classList.add("hidden");
      tab2.classList.remove("hidden");
      btn1.className = "py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 transition flex items-center justify-center gap-1.5";
      btn2.className = "py-3 px-4 border-b-2 border-brand-600 text-brand-700 bg-white transition flex items-center justify-center gap-1.5 flex-wrap";
    } else {
      tab2.classList.add("hidden");
      tab1.classList.remove("hidden");
      btn1.className = "py-3 px-4 border-b-2 border-brand-600 text-brand-700 bg-white transition flex items-center justify-center gap-1.5";
      btn2.className = "py-3 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 transition flex items-center justify-center gap-1.5 flex-wrap";
    }
  };

  function handleRepairPhotoFile(file) {
    const photoErr = document.getElementById("repairPhotoError");
    photoErr.classList.add("hidden");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      photoErr.textContent = "กรุณาเลือกไฟล์รูปภาพ (JPG, PNG) เท่านั้น";
      photoErr.classList.remove("hidden");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      photoErr.textContent = "ขนาดไฟล์รูปภาพต้องไม่เกิน 5MB";
      photoErr.classList.remove("hidden");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      selectedPhotoDataUrl = reader.result;
      document.getElementById("repPhotoPreviewImg").src = selectedPhotoDataUrl;
      document.getElementById("repPhotoFileName").textContent = file.name;
      document.getElementById("repPhotoEmpty").classList.add("hidden");
      document.getElementById("repPhotoPreviewBox").classList.remove("hidden");
      document.getElementById("repPhotoTabBadge").classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  }

  window.clearRepairPhoto = function (e) {
    if (e) e.stopPropagation();
    selectedPhotoDataUrl = null;
    const input = document.getElementById("repPhoto");
    if (input) input.value = "";
    document.getElementById("repPhotoPreviewImg").src = "";
    document.getElementById("repPhotoFileName").textContent = "";
    document.getElementById("repPhotoPreviewBox").classList.add("hidden");
    document.getElementById("repPhotoEmpty").classList.remove("hidden");
    document.getElementById("repPhotoTabBadge").classList.add("hidden");
    document.getElementById("repairPhotoError").classList.add("hidden");
  };

  const dropZone = document.getElementById("repDropZone");
  const photoInput = document.getElementById("repPhoto");
  if (dropZone && photoInput) {
    dropZone.addEventListener("click", () => photoInput.click());
    photoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleRepairPhotoFile(file);
    });
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("border-brand-500", "bg-brand-50/50");
    });
    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("border-brand-500", "bg-brand-50/50");
    });
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("border-brand-500", "bg-brand-50/50");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleRepairPhotoFile(file);
    });
  }

  window.openRepairModal = function (prefillSymptom = "") {
    document.getElementById("repairSuccessBox").classList.add("hidden");
    document.getElementById("repairForm").classList.remove("hidden");
    document.getElementById("repairTabBar").classList.remove("hidden");
    document.getElementById("repairErrorBox").classList.add("hidden");
    switchRepairTab(1);
    if (prefillSymptom) {
      document.getElementById("repSymptom").value = prefillSymptom;
    }
    document.getElementById("repairModal").classList.remove("hidden");
  };
  window.closeRepairModal = function () {
    document.getElementById("repairModal").classList.add("hidden");
  };

  document.getElementById("repairForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("repairErrorBox");
    const submitBtns = document.querySelectorAll(".repairSubmitBtn");
    errBox.classList.add("hidden");

    // ตรวจสอบข้อมูลจำเป็นในแท็บที่ 1 ก่อนบันทึก
    const requiredFields = [
      { id: "repFirstName", label: "ชื่อ" },
      { id: "repLastName", label: "นามสกุล" },
      { id: "repEduLevel", label: "ระดับชั้น" },
      { id: "repDepartment", label: "แผนกวิชา / หน่วยงาน" },
      { id: "repSymptom", label: "อาการเสียโดยละเอียด" },
      { id: "repDate", label: "วันที่สะดวกส่งเครื่อง" },
    ];
    for (const f of requiredFields) {
      const el = document.getElementById(f.id);
      if (!el || !el.value.trim()) {
        switchRepairTab(1);
        errBox.textContent = `กรุณากรอก "${f.label}" ให้ครบถ้วนก่อนยืนยันการแจ้งซ่อม`;
        errBox.classList.remove("hidden");
        if (el) el.focus();
        return;
      }
    }

    const settings = await window.ITFIX_DB.getSettings();
    if (!settings.is_queue_open) {
      switchRepairTab(1);
      errBox.textContent = settings.closed_message || "ขณะนี้ปิดรับจองคิวชั่วคราว";
      errBox.classList.remove("hidden");
      return;
    }

    const bookingDate = document.getElementById("repDate").value;
    const bookingTime = document.getElementById("repTime").value;
    const holiday = (settings.holidays || []).find((h) => h.date === bookingDate);
    if (holiday) {
      switchRepairTab(1);
      errBox.textContent = `วันที่ ${bookingDate} เป็นวันหยุด (${holiday.reason}) กรุณาเลือกวันอื่น`;
      errBox.classList.remove("hidden");
      return;
    }

    const existingRepairs = await window.ITFIX_DB.getRepairs();
    const slotCount = existingRepairs.filter(
      (r) => r.booking_date === bookingDate && r.booking_time === bookingTime && r.status !== "delivered"
    ).length;
    const maxSlot = settings.max_queue_per_slot || 5;
    if (slotCount >= maxSlot) {
      switchRepairTab(1);
      errBox.textContent = `รอบเวลา ${bookingTime} น. วันที่ ${bookingDate} คิวเต็มแล้ว (${maxSlot}/${maxSlot})`;
      errBox.classList.remove("hidden");
      return;
    }

    submitBtns.forEach((b) => {
      b.disabled = true;
      b.textContent = "กำลังบันทึกข้อมูล...";
    });

    try {
      const deviceType = document.querySelector('input[name="deviceType"]:checked')?.value || "notebook";
      const baseDeviceLabel = window.ITFIX_DATA.DEVICE_LABELS[deviceType] || deviceType;
      const deviceModel = document.getElementById("repDeviceModel")?.value.trim() || "ไม่ระบุรุ่น";
      const fullDeviceLabel = `${baseDeviceLabel} (${deviceModel})`;
      const firstName = document.getElementById("repFirstName").value.trim();
      const lastName = document.getElementById("repLastName").value.trim();
      const fullName = `${firstName} ${lastName}`;
      const educationLevel = document.getElementById("repEduLevel").value;
      const department = document.getElementById("repDepartment").value;
      const symptom = document.getElementById("repSymptom").value.trim();
      const isUrgent = document.getElementById("repUrgent").checked;

      // 1. Check Progressive Cooldown (No Permanent Ban, 4-Email Whitelist)
      const remSec = window.ITFIX_COOLDOWN.getRemainingSeconds(fullName);
      if (remSec > 0) {
        switchRepairTab(1);
        errBox.textContent = `คุณถูกระงับการส่งชั่วคราว กรุณารออีก ${window.ITFIX_COOLDOWN.formatRemaining(remSec)} ระบบจะปลดล็อกให้อัตโนมัติ`;
        errBox.classList.remove("hidden");
        return;
      }

      // 2. Instant Local Filter (Bypass for whitelisted emails)
      const localCheck = window.ITFIX_COOLDOWN.isWhitelisted(fullName)
        ? { action: "ALLOW", reason: "" }
        : window.checkLocalBadWords(`${fullName} ${symptom}`);
      if (localCheck.action === "BLOCK") {
        const p = window.ITFIX_COOLDOWN.applyPenalty(fullName);
        switchRepairTab(1);
        errBox.textContent = `คุณถูกระงับการส่งชั่วคราว กรุณารออีก ${window.ITFIX_COOLDOWN.formatRemaining(p.remainingSeconds)} ระบบจะปลดล็อกให้อัตโนมัติ`;
        errBox.classList.remove("hidden");
        return;
      }

      // 2.5 Additive Composite Duplicate Check (ชื่อซ้ำได้ แต่ห้ามชื่อซ้ำ + แผนกซ้ำ)
      const existingRepairs = await window.ITFIX_DB.getRepairs();
      const normFullName = fullName.trim().toLowerCase();
      const normDept = department.trim().toLowerCase();
      const dupRepair = existingRepairs.find(
        (r) =>
          String(r.full_name || "").trim().toLowerCase() === normFullName &&
          String(r.department || "").trim().toLowerCase() === normDept
      );
      if (dupRepair) {
        switchRepairTab(1);
        errBox.innerHTML = `
          <div>⚠️ พบข้อมูลชื่อ-นามสกุลและแผนกนี้ในระบบแล้ว (สามารถส่งซ้ำได้เฉพาะกรณีชื่อซ้ำแต่คนละแผนกเท่านั้น) กรุณาตรวจสอบและกรอกชื่อ-นามสกุลหรือแผนกใหม่อีกครั้ง</div>
          ${
            !dupRepair.line_scan_confirmed
              ? `<button type="button" onclick="closeRepairModal(); openLineScanModalForJob('${dupRepair.id}', '${dupRepair.ticket_id}', '${String(dupRepair.device_label || "").replace(/'/g, "\\'")}')" class="mt-2 w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">📲 เปิดหน้าต่างสแกน LINE ย้อนหลังของใบงาน #${dupRepair.ticket_id}</button>`
              : ""
          }
        `;
        errBox.classList.remove("hidden");
        return;
      }

      const photoDataUrl = selectedPhotoDataUrl;

      const ticketId = "JOB-" + Math.floor(1000 + Math.random() * 9000);
      const repairRecordId = "rep-" + Date.now();
      const now = new Date().toISOString();

      await window.ITFIX_DB.createRepair({
        id: repairRecordId,
        ticket_id: ticketId,
        device_type: deviceType,
        device_label: fullDeviceLabel,
        device_model: deviceModel,
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        education_level: educationLevel,
        department,
        symptom,
        booking_date: bookingDate,
        booking_time: bookingTime,
        is_urgent: isUrgent,
        status: "waiting_dropoff",
        technician_name: "รอจัดสรรช่าง",
        technician_note: "",
        photo_data_url: photoDataUrl,
        contact_line: (document.getElementById("repContactLine")?.value || "").trim(),
        device_id: window.ITFIX_DEVICE_ID,
        created_at: now,
        updated_at: now,
      });

      document.getElementById("repairForm").reset();
      updateDeviceModelOptions("notebook", true);
      clearRepairPhoto();
      const nextDefault = getDefaultBookingDate();
      if (repDatePicker) {
        repDatePicker.setDate(nextDefault, true);
      } else if (repDate) {
        repDate.value = toLocalYmd(nextDefault);
      }
      updateTimeSlotsForDate(toLocalYmd(nextDefault));
      document.getElementById("repairForm").classList.add("hidden");
      document.getElementById("repairTabBar").classList.add("hidden");
      const successBox = document.getElementById("repairSuccessBox");
      try {
        savePendingLineScan({
          id: repairRecordId,
          ticket_id: ticketId,
          full_name: fullName,
          device_label: fullDeviceLabel,
          line_scan_confirmed: false,
        });
        renderPendingLineScanBadge();
      } catch (e) {
        console.warn("Pending LINE scan badge warning:", e);
      }

      let lineCardHtml = "";
      try {
        lineCardHtml = renderLineConnectCardHtml(repairRecordId, ticketId, fullDeviceLabel, "success");
      } catch (e) {
        console.warn("LINE QR card warning:", e);
      }

      successBox.innerHTML = `
        <div class="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl">✓</div>
        <h4 class="text-xl font-bold text-slate-900">จองคิวสำเร็จ! รหัส <span class="text-brand-600 font-mono">#${ticketId}</span></h4>
        <p class="text-xs text-slate-500">ผู้แจ้ง: ${firstName} ${lastName} (${department} · ${educationLevel})<br/>อุปกรณ์: ${fullDeviceLabel}<br/>นัดส่งเครื่อง: ${bookingDate} เวลา ${bookingTime} น.</p>
        ${lineCardHtml}
        <button onclick="closeRepairModal()" class="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">ปิดหน้าต่าง (สามารถกดกระดิ่งด้านล่างเพื่อสแกนย้อนหลังได้)</button>
      `;
      successBox.classList.remove("hidden");
      loadStatsAndReviews();
    } catch (err) {
      document.getElementById("repairForm").classList.remove("hidden");
      document.getElementById("repairTabBar").classList.remove("hidden");
      document.getElementById("repairSuccessBox").classList.add("hidden");
      switchRepairTab(1);
      errBox.textContent = err.message || "บันทึกข้อมูลไม่สำเร็จ";
      errBox.classList.remove("hidden");
    } finally {
      submitBtns.forEach((b) => {
        b.disabled = false;
        b.textContent = "ยืนยันการแจ้งซ่อมและจองคิว →";
      });
    }
  });

  // ==================== TRACKING MODAL ====================
  window.openTrackingModal = function () {
    document.getElementById("trackingModal").classList.remove("hidden");
  };
  window.closeTrackingModal = function () {
    document.getElementById("trackingModal").classList.add("hidden");
  };

  document.getElementById("trackingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = document.getElementById("trackingInput").value.trim();
    const box = document.getElementById("trackingResult");
    box.innerHTML = '<div class="text-center py-4 text-slate-400">กำลังค้นหา...</div>';

    const found = await window.ITFIX_DB.findRepair(q);
    if (!found) {
      box.innerHTML = `<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600">ไม่พบข้อมูลงานซ่อมสำหรับ "${q}"</div>`;
      return;
    }

    const st = window.ITFIX_DATA.STATUS_OPTIONS.find((s) => s.value === found.status) || window.ITFIX_DATA.STATUS_OPTIONS[0];
    box.innerHTML = `
      <div class="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-mono font-bold text-base text-brand-700">#${found.ticket_id}</span>
          <span class="px-2.5 py-1 rounded-full border text-[11px] font-bold ${st.badge}">${st.label}</span>
        </div>
        <div><strong>ผู้แจ้ง:</strong> ${found.full_name} (${found.education_level} · ${found.department})</div>
        <div><strong>อุปกรณ์:</strong> ${found.device_label}${found.device_model ? " (" + found.device_model + ")" : ""}</div>
        <div><strong>อาการเสีย:</strong> ${found.symptom}</div>
        <div><strong>นัดส่งเครื่อง:</strong> ${window.formatThaiBE(found.booking_date)} เวลา ${found.booking_time} น.</div>
        <div><strong>ช่างผู้รับผิดชอบ:</strong> ${found.technician_name || "รอจัดสรรช่าง"}</div>
        ${found.technician_note ? `<div class="p-2.5 rounded-xl bg-white border border-brand-100 text-brand-800"><strong>บันทึกการซ่อมของช่าง:</strong> ${found.technician_note}</div>` : ""}
      </div>
    `;
  });

  // ==================== REVIEW MODAL & DIRECT LINK (?review=true) ====================
  window.openReviewModal = function () {
    document.getElementById("reviewModal").classList.remove("hidden");
  };
  window.closeReviewModal = function () {
    document.getElementById("reviewModal").classList.add("hidden");
  };

  if (new URLSearchParams(window.location.search).get("review") === "true") {
    openReviewModal();
  }

  let reviewCooldownTimer = null;
  let lastWarnedReviewKey = "";

  function showReviewAlert(type, message) {
    const box = document.getElementById("reviewAlertBox");
    if (!box) return;
    box.classList.remove("hidden", "bg-amber-50", "border-amber-300", "text-amber-900", "bg-red-50", "border-red-200", "text-red-700");
    if (type === "warn") {
      box.classList.add("bg-amber-50", "border", "border-amber-300", "text-amber-900");
    } else {
      box.classList.add("bg-red-50", "border", "border-red-200", "text-red-700");
    }
    box.textContent = message;
  }

  function startReviewCooldownCountdown() {
    clearInterval(reviewCooldownTimer);
    const btn = document.getElementById("reviewSubmitBtn");
    const tick = () => {
      const rem = window.ITFIX_COOLDOWN.getRemainingSeconds();
      if (rem > 0) {
        showReviewAlert(
          "block",
          `⏳ คุณถูกระงับการส่งชั่วคราว กรุณารออีก ${window.ITFIX_COOLDOWN.formatRemaining(rem)} ระบบจะปลดล็อกให้อัตโนมัติ`
        );
        if (btn) {
          btn.disabled = true;
          btn.textContent = `รอปลดล็อก (${window.ITFIX_COOLDOWN.formatRemaining(rem)})`;
        }
      } else {
        clearInterval(reviewCooldownTimer);
        document.getElementById("reviewAlertBox")?.classList.add("hidden");
        if (btn) {
          btn.disabled = false;
          btn.textContent = "ส่งรีวิวการให้บริการ";
        }
      }
    };
    tick();
    reviewCooldownTimer = setInterval(tick, 1000);
  }

  document.getElementById("reviewForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("reviewSubmitBtn");
    const alertBox = document.getElementById("reviewAlertBox");
    if (alertBox) alertBox.classList.add("hidden");

    const revName = document.getElementById("revName").value.trim();
    const revComment = document.getElementById("revComment").value.trim();

    // 1. Check Progressive Cooldown (Whitelist 4 emails bypass)
    if (window.ITFIX_COOLDOWN.getRemainingSeconds(revName) > 0) {
      startReviewCooldownCountdown();
      return;
    }

    btn.disabled = true;
    btn.textContent = "กำลังตรวจสอบและบันทึกรีวิว...";
    try {
      const reviewKey = `${revName}||${revComment}`;

      // 2. AI 2-Step Review Moderation (bypass for whitelisted emails)
      const mod = window.ITFIX_COOLDOWN.isWhitelisted(revName)
        ? { action: "ALLOW", reason: "" }
        : await window.checkSpamWithAI({ name: revName, text: revComment, context: "รีวิว" });

      if (mod.action === "BLOCK") {
        window.ITFIX_COOLDOWN.applyPenalty();
        lastWarnedReviewKey = "";
        startReviewCooldownCountdown();
        return;
      }

      if (mod.action === "WARN") {
        if (lastWarnedReviewKey === reviewKey) {
          window.ITFIX_COOLDOWN.applyPenalty();
          lastWarnedReviewKey = "";
          startReviewCooldownCountdown();
          return;
        }
        lastWarnedReviewKey = reviewKey;
        showReviewAlert(
          "warn",
          "⚠️ ข้อความอาจไม่เหมาะสมหรือสั้นเกินไป กรุณาตรวจสอบและแก้ไขก่อนส่งอีกครั้ง (หากยืนยันส่งข้อความเดิม ระบบจะระงับการใช้งานชั่วคราว)"
        );
        return;
      }

      lastWarnedReviewKey = "";
      const edu = document.getElementById("revEduLevel").value;
      const dept = document.getElementById("revDepartment").value;
      const fullDept = `${dept} (${edu})`;

      // 2.5 Additive Composite Duplicate Check (ชื่อซ้ำได้ แต่ห้ามชื่อซ้ำ + แผนกซ้ำ)
      const existingReviews = await window.ITFIX_DB.getReviews(true);
      const normRevName = revName.trim().toLowerCase();
      const normRevDept = fullDept.trim().toLowerCase();
      const hasDupReview = existingReviews.some(
        (r) =>
          String(r.reviewer_name || "").trim().toLowerCase() === normRevName &&
          String(r.department || "").trim().toLowerCase() === normRevDept
      );
      if (hasDupReview) {
        showReviewAlert(
          "block",
          "⚠️ พบข้อมูลชื่อ-นามสกุลและแผนกนี้ในระบบแล้ว (สามารถส่งซ้ำได้เฉพาะกรณีชื่อซ้ำแต่คนละแผนกเท่านั้น) กรุณาตรวจสอบและกรอกชื่อ-นามสกุลหรือแผนกใหม่อีกครั้ง"
        );
        return;
      }

      await window.ITFIX_DB.createReview({
        id: "rev-" + Date.now(),
        reviewer_name: revName,
        department: fullDept,
        device_name: document.getElementById("revDevice").value.trim(),
        rating: Number(document.getElementById("revRating").value),
        comment: revComment,
        is_visible: true,
        device_id: window.ITFIX_DEVICE_ID,
        created_at: new Date().toISOString(),
      });
      document.getElementById("reviewForm").reset();
      closeReviewModal();
      await loadStatsAndReviews();
    } catch (err) {
      console.error("Review submit error:", err);
      const msg = "ไม่สามารถบันทึกรีวิวลง Supabase ได้: " + (err?.message || "กรุณาลองใหม่อีกครั้ง");
      showReviewAlert("block", msg);
      alert(msg);
    } finally {
      if (window.ITFIX_COOLDOWN.getRemainingSeconds() === 0) {
        btn.disabled = false;
        btn.textContent = "ส่งรีวิวการให้บริการ";
      }
    }
  });

  // ==================== AI TRIAGE CHAT (MULTI-TURN) ====================
  let chatHistory = [];
  const chipsEl = document.getElementById("quickSymptomChips");
  chipsEl.innerHTML = window.ITFIX_DATA.QUICK_SYMPTOMS.map(
    (s, i) => `<button type="button" onclick="sendQuickSymptom(${i})" class="px-3 py-1.5 rounded-full bg-white hover:bg-brand-50 border border-slate-200 text-xs font-medium text-slate-700">${s.label}</button>`
  ).join("");

  function renderChatWelcome() {
    document.getElementById("triageMessages").innerHTML = `
      <div class="bg-white rounded-2xl p-4 border border-brand-100 text-xs sm:text-sm text-slate-700 shadow-sm">
        <div class="font-bold text-brand-700 mb-1">🤖 IT Triage Assistant พร้อมช่วยวิเคราะห์</div>
        พิมพ์อาการเสียของอุปกรณ์ไอทีหรือกดเลือกอาการตัวอย่างด้านบนได้เลยครับ
      </div>
    `;
  }
  renderChatWelcome();

  window.resetTriageChat = function () {
    chatHistory = [];
    renderChatWelcome();
  };

  window.sendQuickSymptom = function (idx) {
    const item = window.ITFIX_DATA.QUICK_SYMPTOMS[idx];
    if (item) sendTriageMessage(item.query);
  };

  async function sendTriageMessage(text) {
    const msgBox = document.getElementById("triageMessages");
    const btn = document.getElementById("triageSendBtn");
    const input = document.getElementById("triageInput");
    if (!text.trim()) return;

    chatHistory.push({ role: "user", text: text.trim() });
    msgBox.innerHTML += `
      <div class="flex justify-end">
        <div class="max-w-[85%] bg-brand-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-xs sm:text-sm">${text.trim()}</div>
      </div>
    `;
    const loadId = "load-" + Date.now();
    msgBox.innerHTML += `<div id="${loadId}" class="text-xs text-brand-600 font-medium animate-pulse">⏳ กำลังวิเคราะห์อาการเสีย...</div>`;
    msgBox.scrollTop = msgBox.scrollHeight;

    btn.disabled = true;
    input.value = "";
    try {
      const res = await window.callGeminiTriage(chatHistory, "public");
      chatHistory.push({ role: "model", text: `${res.category}: ${res.diagnosis}` });
      document.getElementById(loadId)?.remove();

      const safeSummary = String(res.summaryForTicket || text).replace(/'/g, "\\'");
      msgBox.innerHTML += `
        <div class="bg-white rounded-2xl p-4 sm:p-5 border border-brand-100 shadow-sm text-xs sm:text-sm space-y-3">
          <div class="flex items-center justify-between border-b pb-2">
            <span class="font-bold text-brand-700">✨ ผลการวิเคราะห์เบื้องต้น</span>
            <span class="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full">${res.category}</span>
          </div>
          <p class="text-slate-700">${res.diagnosis}</p>
          <ul class="space-y-1 text-xs text-slate-600">
            ${(res.checklist || []).map((c) => `<li>✅ ${c}</li>`).join("")}
          </ul>
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>คำแนะนำจากช่าง:</strong> ${res.technicianNote}
          </div>
          <button onclick="openRepairModal('${safeSummary}')" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold">📋 สร้างใบแจ้งซ่อมจากอาการนี้ →</button>
        </div>
      `;
    } catch (err) {
      document.getElementById(loadId)?.remove();
      msgBox.innerHTML += `<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">❌ ${err.message}</div>`;
    } finally {
      btn.disabled = false;
      msgBox.scrollTop = msgBox.scrollHeight;
    }
  }

  document.getElementById("triageForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendTriageMessage(document.getElementById("triageInput").value);
  });

  // ==================== REAL STATS & REVIEWS RENDERER ====================
  async function loadStatsAndReviews() {
    const [repairs, reviews, staff] = await Promise.all([
      window.ITFIX_DB.getRepairs(),
      window.ITFIX_DB.getReviews(false),
      window.ITFIX_DB.getStaff(),
    ]);

    const total = repairs.length;
    const completed = repairs.filter((r) => r.status === "completed" || r.status === "delivered").length;
    const inProg = repairs.filter((r) => r.status === "checking" || r.status === "repairing").length;
    const waiting = repairs.filter((r) => r.status === "waiting_dropoff").length;
    const urgent = repairs.filter((r) => r.is_urgent && r.status !== "delivered").length;
    const activeTechs = staff.filter((u) => u.is_active).length;
    const avgRating = reviews.length
      ? (reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length).toFixed(1)
      : null;
    const slaPct = total > 0 ? Math.round((completed / total) * 100) : null;

    // Update Trust Badge
    document.getElementById("reviewsTrustBadge").textContent = `🏆 ซ่อมสำเร็จแล้ว ${completed} งานทั่วทั้งวิทยาลัย`;

    // Render Reviews (0 mock data)
    const revBox = document.getElementById("reviewsContainer");
    if (reviews.length === 0) {
      revBox.innerHTML = `
        <div class="max-w-lg mx-auto px-4">
          <div class="bg-white rounded-3xl p-8 border border-brand-100 text-center space-y-3 shadow-sm">
            <div class="text-3xl">💬</div>
            <h3 class="font-bold text-slate-800">ยังไม่มีรีวิวจากผู้ใช้งานในขณะนี้</h3>
            <p class="text-xs text-slate-500">ร่วมเป็นคนแรกที่แบ่งปันประสบการณ์การใช้บริการซ่อมบำรุงแผนก IT</p>
            <button onclick="openReviewModal()" class="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">เขียนรีวิวการให้บริการ</button>
          </div>
        </div>
      `;
    } else {
      const cards = reviews
        .map(
          (r) => `
          <div class="w-[320px] flex-shrink-0 bg-white rounded-2xl p-5 border border-brand-100 shadow-sm mx-2.5 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="font-bold text-sm text-slate-900 truncate">${r.reviewer_name}</div>
                <div class="text-amber-400 text-xs">${"★".repeat(r.rating)}</div>
              </div>
              <div class="text-[11px] text-slate-500 mb-2 truncate">${r.department}</div>
              <p class="text-xs text-slate-600 italic">"${r.comment}"</p>
            </div>
            <div class="mt-3 pt-2 border-t text-[11px] text-brand-700 font-medium">อุปกรณ์: ${r.device_name}</div>
          </div>
        `
        )
        .join("");
      revBox.innerHTML = `<div class="overflow-hidden"><div class="animate-marquee">${cards}${cards}</div></div>`;
    }

    // Render 4 KPI Cards
    document.getElementById("statsKpiGrid").innerHTML = `
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-xs text-slate-500">งานซ่อมเสร็จสะสม</div><div class="text-2xl font-bold text-slate-900 mt-1">${completed} งาน</div></div>
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-xs text-slate-500">เวลาซ่อมเฉลี่ย</div><div class="text-xl font-bold text-slate-900 mt-1">ไม่เกิน 24 ชม.</div></div>
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-xs text-slate-500">ทีมช่างและอาจารย์</div><div class="text-2xl font-bold text-slate-900 mt-1">${activeTechs} นาย</div></div>
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-xs text-slate-500">ความพึงพอใจ</div><div class="text-xl font-bold text-slate-900 mt-1">${avgRating ? avgRating + " / 5.0" : "ยังไม่มีคะแนน"}</div></div>
    `;

    // Real 5x4 Heatmap (จันทร์ - ศุกร์ เท่านั้น)
    const days = ["จ.", "อ.", "พ.", "พฤ.", "ศ."];
    const slots = ["08:30", "10:30", "13:00", "15:00"];
    const mat = Array.from({ length: 5 }, () => [0, 0, 0, 0]);
    repairs.forEach((r) => {
      const d = new Date(r.booking_date || r.created_at);
      const day = d.getDay();
      if (day >= 1 && day <= 5) {
        const hr = Number(String(r.booking_time || "09").split(":")[0]);
        const sIdx = hr < 10 ? 0 : hr < 12 ? 1 : hr < 15 ? 2 : 3;
        mat[day - 1][sIdx] += 1;
      }
    });
    const maxC = Math.max(1, ...mat.flat());

    document.getElementById("statsCardsGrid").innerHTML = `
      <div class="p-6 rounded-3xl border border-brand-100 bg-gradient-to-br from-white to-brand-50/40">
        <div class="text-xs font-bold text-brand-600">SLA PERFORMANCE</div>
        <h3 class="font-bold text-lg mt-1">งานซ่อมเสร็จตรงตามนัด</h3>
        <div class="my-8 text-center">
          <div class="text-5xl font-extrabold text-brand-600">${slaPct !== null ? slaPct + "%" : "-"}</div>
          <div class="text-xs text-slate-500 mt-2">ซ่อมสำเร็จ ${completed} / ${total} งานทั้งหมด</div>
        </div>
      </div>
      <div class="p-6 rounded-3xl border border-brand-100 bg-white space-y-3">
        <div class="text-xs font-bold text-brand-600">LIVE WORKLOAD</div>
        <h3 class="font-bold text-lg">สัดส่วนสถานะงานทั้งหมด (${total} งาน)</h3>
        <div class="text-xs space-y-2 pt-2">
          <div class="flex justify-between p-2.5 rounded-xl bg-emerald-50"><span>ซ่อมเสร็จ / ส่งมอบแล้ว</span><strong>${completed} งาน</strong></div>
          <div class="flex justify-between p-2.5 rounded-xl bg-blue-50"><span>กำลังตรวจเช็ก / ซ่อม</span><strong>${inProg} งาน</strong></div>
          <div class="flex justify-between p-2.5 rounded-xl bg-amber-50"><span>รอรับเครื่อง</span><strong>${waiting} งาน</strong></div>
          <div class="flex justify-between p-2.5 rounded-xl bg-red-50"><span>งานเร่งด่วน</span><strong>${urgent} งาน</strong></div>
        </div>
      </div>
      <div class="p-6 rounded-3xl border border-brand-100 bg-white">
        <div class="text-xs font-bold text-skybrand-500">PEAK HOURS HEATMAP</div>
        <h3 class="font-bold text-lg mb-3">วันและเวลาที่งานซ่อมชุกที่สุด</h3>
        <table class="w-full text-center text-[11px]">
          <thead><tr><th>วัน</th>${slots.map((s) => `<th>${s}</th>`).join("")}</tr></thead>
          <tbody>
            ${days
              .map(
                (d, di) =>
                  `<tr><td class="font-bold py-1">${d}</td>${slots
                    .map((_, si) => {
                      const c = mat[di][si];
                      const cls = c === 0 ? "bg-slate-100 text-slate-400" : c / maxC > 0.6 ? "bg-brand-600 text-white" : "bg-brand-200 text-brand-900";
                      return `<td class="p-1"><div class="py-1.5 rounded-lg font-bold ${cls}">${c}</div></td>`;
                    })
                    .join("")}</tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  loadStatsAndReviews();

  // ==================== SUPABASE REALTIME REVIEWS (อัปเดตทุกเครื่องทันทีไม่ต้องรีเฟรช) ====================
  if (window.ITFIX_DB && typeof window.ITFIX_DB.subscribeReviews === "function") {
    window.ITFIX_DB.subscribeReviews(() => {
      loadStatsAndReviews();
    });
  }

  // ==================== PENDING LINE SCAN FLOATING BADGE & QR HELPER ====================
  const PENDING_LINE_KEY = "itfix_pending_line_scan_v1";

  function getPendingLineScan() {
    try {
      const raw = localStorage.getItem(PENDING_LINE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function savePendingLineScan(obj) {
    try {
      if (!obj) localStorage.removeItem(PENDING_LINE_KEY);
      else localStorage.setItem(PENDING_LINE_KEY, JSON.stringify(obj));
    } catch {}
  }

  let cachedLineOaId = String(window.ITFIX_CONFIG?.LINE_OA_BASIC_ID || "").trim();
  window.ITFIX_DB?.getSettings?.()
    .then((s) => {
      if (s?.line_oa_basic_id) cachedLineOaId = String(s.line_oa_basic_id).trim();
    })
    .catch(() => {});

  function buildLineConnectLinks(ticketId, deviceLabel) {
    const rawOa = String(cachedLineOaId || window.ITFIX_CONFIG?.LINE_OA_BASIC_ID || "").trim();
    const hasRealOa = Boolean(rawOa && rawOa !== "@itfixpnvc" && rawOa.startsWith("@"));
    const bindCode = `ผูกใบงาน #${ticketId}`;
    const shareText = `ผูกใบงาน #${ticketId} ศูนย์ซ่อม ITFix Pattani (อุปกรณ์: ${deviceLabel || "อุปกรณ์ไอที"})`;
    const deepLinkUrl = `line://msg/text/${encodeURIComponent(shareText)}`;
    const trackUrl = `https://pnvcitservice-byte.github.io/itfix-pattani/?track=${encodeURIComponent(ticketId)}`;
    const btnUrl = hasRealOa
      ? `https://line.me/R/oaMessage/${encodeURIComponent(rawOa)}/?${encodeURIComponent(bindCode)}`
      : deepLinkUrl;
    const qrTarget = hasRealOa
      ? `https://line.me/R/oaMessage/${encodeURIComponent(rawOa)}/?${encodeURIComponent(bindCode)}`
      : trackUrl;
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrTarget)}`;
    return { bindCode, btnUrl, qrImgUrl };
  }

  function renderLineConnectCardHtml(repairId, ticketId, deviceLabel, scopeId) {
    const { bindCode, btnUrl, qrImgUrl } = buildLineConnectLinks(ticketId, deviceLabel);
    const safeBind = bindCode.replace(/'/g, "\\'");
    const safeUrl = btnUrl.replace(/'/g, "\\'");
    return `
      <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5 text-center">
        <div class="font-bold text-emerald-800 text-sm">📲 เชื่อมต่อ LINE เพื่อรับแจ้งเตือนสถานะซ่อมอัตโนมัติ</div>
        <p class="text-[11px] text-emerald-700 leading-relaxed">สแกน QR Code จากมือถือ หรือกดปุ่มสีเขียวด้านล่างเพื่อส่งรหัสใบงานเข้าแชท LINE ของแผนก</p>
        <img src="${qrImgUrl}" alt="QR Code เชื่อมต่อ LINE" class="w-36 h-36 mx-auto rounded-xl border bg-white p-1.5 shadow-sm" />
        <button type="button" onclick="handleOpenLineBind('${safeBind}', '${safeUrl}', '${scopeId}')" class="w-full py-2.5 px-4 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs shadow">📲 เปิดแชท LINE เพื่อผูกใบงาน #${ticketId} ทันที</button>
        <div id="lineCopyHint_${scopeId}" class="hidden text-[11px] font-semibold text-emerald-800 bg-white/80 rounded-lg p-2 border border-emerald-200"></div>
        <button type="button" onclick="confirmLineScanDone('${repairId}', '${ticketId}')" class="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow">✅ ฉันสแกน / เชื่อม LINE เสร็จแล้ว</button>
      </div>
    `;
  }

  window.handleOpenLineBind = async function (bindCode, url, scopeId) {
    try {
      await navigator.clipboard.writeText(bindCode);
    } catch {}
    const hint = document.getElementById(`lineCopyHint_${scopeId}`);
    if (hint) {
      hint.textContent = `คัดลอกรหัส${bindCode} แล้ว สามารถวางส่งในแชท LINE ของแผนกได้ทันที`;
      hint.classList.remove("hidden");
    }
    if (url.startsWith("line://")) {
      window.location.href = url;
    } else {
      window.open(url, "_blank");
    }
  };

  window.confirmLineScanDone = async function (repairId, ticketId) {
    try {
      if (repairId && window.ITFIX_DB?.updateRepair) {
        await window.ITFIX_DB.updateRepair(repairId, { line_scan_confirmed: true });
      }
    } catch {}
    savePendingLineScan(null);
    renderPendingLineScanBadge();

  // รองรับการสแกน QR Code เข้ามาที่ ?track=JOB-XXXX เพื่อเปิดเช็กสถานะใบงานทันที
  (() => {
    const tp = new URLSearchParams(window.location.search).get("track");
    if (tp && !window.__itfixTrackHandled && typeof window.openTrackingModal === "function") {
      window.__itfixTrackHandled = true;
      window.openTrackingModal();
      const tInput = document.getElementById("trackingInput");
      if (tInput) {
        tInput.value = tp.startsWith("#") ? tp : `#${tp}`;
        document.getElementById("trackingForm")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }
  })();
    window.closePendingLineScanModal();
    if (typeof window.closeRepairModal === "function") window.closeRepairModal();

    const toast = document.createElement("div");
    toast.className = "fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-2xl";
    toast.textContent = `✅ บันทึกการเชื่อมต่อ LINE (#${ticketId}) เรียบร้อยแล้ว ระบบจะแจ้งเตือนสถานะให้คุณทราบครับ`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
  };

  function renderPendingLineScanBadge() {
    const btn = document.getElementById("pendingLineScanBtn");
    const txt = document.getElementById("pendingLineScanText");
    if (!btn || !txt) return;
    const pending = getPendingLineScan();
    if (pending && !pending.line_scan_confirmed) {
      txt.textContent = `🔔 ใบงาน #${pending.ticket_id} ยังไม่ได้สแกนเชื่อม LINE (กดเพื่อสแกนย้อนหลัง)`;
      btn.classList.remove("hidden");
    } else {
      btn.classList.add("hidden");
    }
  }

  window.openLineScanModalForJob = function (repairId, ticketId, deviceLabel) {
    const modal = document.getElementById("pendingLineScanModal");
    const body = document.getElementById("pendingLineScanBody");
    if (!modal || !body) return;
    body.innerHTML = renderLineConnectCardHtml(repairId, ticketId, deviceLabel, "retro");
    modal.classList.remove("hidden");
  };

  window.openPendingLineScanModal = function () {
    const p = getPendingLineScan();
    if (!p) return;
    window.openLineScanModalForJob(p.id, p.ticket_id, p.device_label);
  };

  window.closePendingLineScanModal = function () {
    document.getElementById("pendingLineScanModal")?.classList.add("hidden");
  };

  renderPendingLineScanBadge();

  // รองรับการสแกน QR Code เข้ามาที่ ?track=JOB-XXXX เพื่อเปิดเช็กสถานะใบงานทันที
  (() => {
    const tp = new URLSearchParams(window.location.search).get("track");
    if (tp && !window.__itfixTrackHandled && typeof window.openTrackingModal === "function") {
      window.__itfixTrackHandled = true;
      window.openTrackingModal();
      const tInput = document.getElementById("trackingInput");
      if (tInput) {
        tInput.value = tp.startsWith("#") ? tp : `#${tp}`;
        document.getElementById("trackingForm")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }
  })();
})();
