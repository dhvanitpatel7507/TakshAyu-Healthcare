/* ==========================================================================
   TakshAyu Healthcare — Interactive Futuristic Client Controller
   Handles: Molecular Canvas, Theme Toggle, Capacity Simulator,
   Product Category Filtering & Specifications Modal, Configurator & Admin
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileNav();
  initMolecularCanvas();
  initCapacitySimulator();
  initRangeTabs();
  initInquiryForm();
  initContactMap();
  initCategoryModalAndSearch();
  initConfiguratorPage();
  initAdminPage();
  checkDbHealth();
});

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.toggle("error-toast", Boolean(isError));
  toast.style.borderColor = isError ? "#ff6b7d" : "var(--brand-neon)";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3600);
}

/* --------------------------------------------------------------------------
   1. Bio-Dark / Clean Lab Theme Switcher
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const saved = localStorage.getItem("takshayu_theme") || "dark";
  root.setAttribute("data-theme", saved);
  if (icon) icon.textContent = saved === "dark" ? "☀" : "☾";

  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("takshayu_theme", next);
      if (icon) icon.textContent = next === "dark" ? "☀" : "☾";
    });
  }
}

function initMobileNav() {
  const btn = document.getElementById("mobileMenuBtn");
  const links = document.getElementById("navLinks");
  if (btn && links) {
    btn.addEventListener("click", () => links.classList.toggle("open"));
  }
}

/* --------------------------------------------------------------------------
   2. Full-Website Scroll-Anchored Molecular Hexagon Particle Network
   -------------------------------------------------------------------------- */
function initMolecularCanvas() {
  const canvas = document.getElementById("molecular-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, docH, nodes = [];
  const mouse = { clientX: -999, clientY: -999 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    docH = Math.max(document.documentElement.scrollHeight, h);
    const count = Math.min(180, Math.max(48, Math.floor((w * docH) / 28000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * docH,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 2 + 1.3,
    }));
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.clientX = e.clientX;
    mouse.clientY = e.clientY;
  });
  document.addEventListener("mouseleave", () => {
    mouse.clientX = -999;
    mouse.clientY = -999;
  });

  function draw() {
    const currentDocH = Math.max(document.documentElement.scrollHeight, h);
    if (Math.abs(currentDocH - docH) > 250) {
      docH = currentDocH;
    }

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const mouseDocX = mouse.clientX;
    const mouseDocY = mouse.clientY >= 0 ? mouse.clientY + scrollY : -9999;

    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const nodeColor = isLight ? "rgba(27, 127, 158, 0.55)" : "rgba(50, 224, 240, 0.58)";
    const lineRgb = isLight ? "27, 127, 158" : "38, 176, 196";
    const mouseRgb = isLight ? "166, 124, 68" : "196, 168, 130";

    const visible = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > docH) n.vy *= -1;

      const sy = n.y - scrollY;
      if (sy >= -170 && sy <= h + 170) {
        visible.push({ n, sy });
      }
    }

    for (let i = 0; i < visible.length; i++) {
      const { n, sy } = visible[i];
      ctx.beginPath();
      ctx.arc(n.x, sy, n.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < visible.length; j++) {
        const { n: m, sy: msy } = visible[j];
        const dist = Math.hypot(n.x - m.x, sy - msy);
        if (dist < 145) {
          ctx.beginPath();
          ctx.moveTo(n.x, sy);
          ctx.lineTo(m.x, msy);
          ctx.strokeStyle = `rgba(${lineRgb}, ${0.18 * (1 - dist / 145)})`;
          ctx.stroke();
        }
      }

      if (mouse.clientX >= 0) {
        const mDist = Math.hypot(n.x - mouseDocX, n.y - mouseDocY);
        if (mDist < 175) {
          ctx.beginPath();
          ctx.moveTo(n.x, sy);
          ctx.lineTo(mouse.clientX, mouse.clientY);
          ctx.strokeStyle = `rgba(${mouseRgb}, ${0.38 * (1 - mDist / 175)})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  draw();
}

/* --------------------------------------------------------------------------
   3. Production Capacity Simulator (/api/capacity/simulate)
   -------------------------------------------------------------------------- */
function initCapacitySimulator() {
  const cards = document.querySelectorAll(".cap-stat");
  const slider = document.getElementById("simSlider");
  const recalcBtn = document.getElementById("simRecalcBtn");
  if (!cards.length || !slider) return;

  let activeLine = "tablet";
  const lineConfigs = {
    tablet: { min: 500, max: 1000000, step: 500, val: 100000, unit: "Tablets", title: "Tablet Line Simulation" },
    capsule: { min: 500, max: 600000, step: 500, val: 60000, unit: "Capsules", title: "Capsule Line Simulation" },
    syrup: { min: 100, max: 100000, step: 100, val: 20000, unit: "Bottles", title: "Syrup & Liquid Simulation" },
    powder: { min: 10, max: 15000, step: 10, val: 3000, unit: "Kg", title: "Powder Blending Simulation" },
  };

  async function runSim() {
    const qty = Number(slider.value);
    const cfg = lineConfigs[activeLine];
    document.getElementById("simQtyDisplay").textContent = `${qty.toLocaleString()} ${cfg.unit}`;

    try {
      const res = await fetch("/api/capacity/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line_id: activeLine, quantity: qty }),
      });
      const data = await res.json();
      if (res.ok) {
        document.getElementById("simHours").textContent = `${data.production_hours} hrs`;
        document.getElementById("simShifts").textContent = `${data.shifts_8hr}`;
        document.getElementById("simDays").textContent = `${data.estimated_turnaround_days} days`;
      }
    } catch (_) {}
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      activeLine = card.dataset.line;
      const cfg = lineConfigs[activeLine];
      slider.min = cfg.min;
      slider.max = cfg.max;
      slider.step = cfg.step;
      slider.value = cfg.val;
      document.getElementById("simLineTitle").textContent = cfg.title;
      runSim();
    });
  });

  slider.addEventListener("input", runSim);
  if (recalcBtn) recalcBtn.addEventListener("click", () => { runSim(); showToast("Synced with Plant Telemetry API"); });
  runSim();
}

/* --------------------------------------------------------------------------
   4. Therapeutic Range Command Deck & Turnkey 5-Step Pipeline
   -------------------------------------------------------------------------- */
function initRangeTabs() {
  const tabs = document.querySelectorAll("[data-range-tab]");
  if (tabs.length) {
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        document.querySelectorAll(".range-panel").forEach((panel) => {
          panel.style.display = panel.id === `range-${tab.dataset.rangeTab}` ? "block" : "none";
        });
      });
    });

    document.querySelectorAll("[data-range-search]").forEach((input) => {
      input.addEventListener("input", () => {
        const term = input.value.trim().toLowerCase();
        const cloud = document.getElementById(`cloud-${input.dataset.rangeSearch}`);
        if (!cloud) return;
        cloud.querySelectorAll("[data-chip-text]").forEach((chip) => {
          chip.style.display = !term || chip.dataset.chipText.includes(term) ? "inline-flex" : "none";
        });
      });
    });
  }

  const pipeSteps = document.querySelectorAll("[data-pipe]");
  const pipeHost = document.getElementById("pipelineDataHost");
  if (pipeSteps.length && pipeHost) {
    const rawStages = JSON.parse(pipeHost.dataset.pipeline || "[]");
    const stages = {};
    rawStages.forEach((s) => { stages[String(s.step)] = s; });

    pipeSteps.forEach((btn) => {
      btn.addEventListener("click", () => {
        pipeSteps.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const st = stages[btn.dataset.pipe];
        if (!st) return;
        document.getElementById("pipeStageBadge").textContent = st.badge;
        document.getElementById("pipeTitle").textContent = st.title;
        document.getElementById("pipeDesc").textContent = st.desc;
        document.getElementById("pipeDeliverable").textContent = st.deliverable;
      });
    });
  }
}

/* --------------------------------------------------------------------------
   5. Interactive Contact Partnership Wizard & Live Product Q&A Chat
   -------------------------------------------------------------------------- */
function initInquiryForm() {
  const wizardSteps = document.querySelectorAll(".wizard-step");
  const form = document.getElementById("inquiryForm");

  const state = {
    services: new Set(),
    products: new Set(),
    packaging: new Set(),
    currentStep: 1,
  };

  const errBanner = document.getElementById("wizardErrorBanner");
  const errText = document.getElementById("wizardErrorText");
  const errOkBtn = document.getElementById("wizardErrorOkBtn");
  const wizardCard = document.querySelector(".wizard-card");

  function clearStepError() {
    if (errBanner) errBanner.classList.remove("show");
    document.querySelectorAll(".selected-pill").forEach((p) => p.classList.remove("error"));
    document.querySelectorAll(".choice-grid").forEach((g) => g.classList.remove("error-highlight"));
    document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
  }

  function scrollWizardTop() {
    if (wizardCard) {
      wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showStepError(msg, step, shouldScroll = true) {
    if (errText) errText.textContent = `⚠ ${msg}`;
    if (errBanner) {
      errBanner.classList.remove("show");
      void errBanner.offsetWidth;
      errBanner.classList.add("show");
    }
    document.getElementById(`step${step}Counter`)?.classList.add("error");
    document.querySelector(`.wizard-step[data-step="${step}"] .choice-grid`)?.classList.add("error-highlight");
    if (shouldScroll) scrollWizardTop();
    showToast(msg, true);
  }

  if (errOkBtn) errOkBtn.addEventListener("click", clearStepError);

  if (wizardSteps.length) {
    const prevBtn = document.getElementById("wizPrevBtn");
    const nextBtn = document.getElementById("wizNextBtn");
    const indicator = document.getElementById("wizStepIndicator");

    function updateCounters() {
      const c1 = document.getElementById("step1Counter");
      const c2 = document.getElementById("step2Counter");
      const c3 = document.getElementById("step3Counter");
      if (c1) c1.textContent = `${state.services.size} selected`;
      if (c2) c2.textContent = `${state.products.size} selected`;
      if (c3) c3.textContent = `${state.packaging.size} selected`;
    }

    function renderStep(step, shouldScroll = true) {
      clearStepError();
      state.currentStep = step;
      wizardSteps.forEach((el) => {
        el.style.display = Number(el.dataset.step) === step ? "block" : "none";
      });
      document.querySelectorAll("[data-bar]").forEach((bar) => {
        bar.classList.toggle("active", Number(bar.dataset.bar) <= step);
      });
      prevBtn.style.visibility = step > 1 ? "visible" : "hidden";
      nextBtn.style.display = step < 4 ? "inline-flex" : "none";
      indicator.textContent = `Step ${step} of 4`;

      if (step === 4) {
        const sumBox = document.getElementById("wizardSummaryBox");
        const batchTier = document.getElementById("wizBatchTier")?.value || "";
        const servicesStr = Array.from(state.services).join(", ") || "Contract Manufacturing";
        const productsStr = Array.from(state.products).join(", ") || "Custom Nutraceuticals";
        const packStr = Array.from(state.packaging).join(", ") || "Standard Export Pack";
        sumBox.innerHTML = `
          <span>SELECTED SUMMARY</span>
          <div style="margin-top:6px; color:var(--text-primary); line-height:1.55;">
            <strong>Service:</strong> ${escapeHtml(servicesStr)}<br />
            <strong>Products:</strong> ${escapeHtml(productsStr)}<br />
            <strong>Packaging:</strong> ${escapeHtml(packStr)} · ${escapeHtml(batchTier)}
          </div>
        `;
      }
      if (shouldScroll) scrollWizardTop();
    }

    document.querySelectorAll(".choice-card").forEach((card) => {
      card.addEventListener("click", () => {
        const grp = card.dataset.group;
        const val = card.dataset.value;
        if (!state[grp]) return;
        if (state[grp].has(val)) {
          state[grp].delete(val);
          card.classList.remove("selected");
        } else {
          state[grp].add(val);
          card.classList.add("selected");
        }
        clearStepError();
        updateCounters();
      });
    });

    prevBtn.addEventListener("click", () => {
      if (state.currentStep > 1) renderStep(state.currentStep - 1);
    });
    nextBtn.addEventListener("click", () => {
      if (state.currentStep === 1 && state.services.size === 0) {
        return showStepError("Please select at least one Manufacturing Service!", 1);
      }
      if (state.currentStep === 2 && state.products.size === 0) {
        return showStepError("Please select at least one Product to continue!", 2);
      }
      if (state.currentStep === 3 && state.packaging.size === 0) {
        return showStepError("Please select at least one Packaging format!", 3);
      }
      if (state.currentStep < 4) renderStep(state.currentStep + 1);
    });
    renderStep(1, false);
  }

  // Intelligent AI Product Q&A Assistant (/api/assistant)
  const qaForm = document.getElementById("qaChatForm");
  const qaMessages = document.getElementById("qaMessages");
  const qaInput = document.getElementById("qaInput");
  const qaSuggestions = document.getElementById("qaSuggestions");
  const qaResetBtn = document.getElementById("qaResetBtn");

  function bindSuggestionChips() {
    document.querySelectorAll(".qa-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (chip.dataset.wa) {
          window.open("https://wa.me/918401822019?text=Hello%20TakshAyu%20Healthcare%2C%20I%20would%20like%20to%20discuss%20a%20product%20order.", "_blank", "noopener,noreferrer");
          return;
        }
        replyToQuestion(chip.dataset.q || chip.textContent);
      });
    });
  }

  async function replyToQuestion(qText) {
    if (!qaMessages || !qText) return;
    const uDiv = document.createElement("div");
    uDiv.className = "qa-msg user";
    uDiv.textContent = qText;
    qaMessages.appendChild(uDiv);

    const tDiv = document.createElement("div");
    tDiv.className = "qa-msg bot typing";
    tDiv.textContent = "TakshAyu AI is checking product specs...";
    qaMessages.appendChild(tDiv);
    qaMessages.scrollTop = qaMessages.scrollHeight;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: qText }),
      });
      const data = await res.json();
      tDiv.classList.remove("typing");
      tDiv.innerHTML = res.ok && data.reply
        ? data.reply
        : "I couldn't reach the product desk right now—please try again or tap WhatsApp.";

      if (qaSuggestions && Array.isArray(data.suggestions) && data.suggestions.length) {
        qaSuggestions.innerHTML = data.suggestions.map((label) => {
          if (label.toLowerCase().includes("whatsapp")) {
            return `<button type="button" class="pill-btn qa-chip" data-wa="1" style="border-color:#25d366; color:#25d366;">${escapeHtml(label)} →</button>`;
          }
          return `<button type="button" class="pill-btn qa-chip" data-q="${escapeAttr(label)}">${escapeHtml(label)}</button>`;
        }).join("");
        bindSuggestionChips();
      }
    } catch (_) {
      tDiv.classList.remove("typing");
      tDiv.textContent = "Connection hiccup—please try again or message us directly on WhatsApp (+91 84018 22019).";
    }
    qaMessages.scrollTop = qaMessages.scrollHeight;
  }

  bindSuggestionChips();

  if (qaResetBtn && qaMessages) {
    qaResetBtn.addEventListener("click", () => {
      qaMessages.innerHTML = `<div class="qa-msg bot">Hello! I'm your <strong>TakshAyu AI Specialist</strong>. Ask me naturally about any product, <strong>low/trial quantities (&lt;1,000)</strong>, packaging, samples, or certificates.</div>`;
    });
  }

  if (qaForm) {
    qaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = qaInput.value.trim();
      if (!txt) return;
      qaInput.value = "";
      replyToQuestion(txt);
    });
  }

  function validateContactStep() {
    clearStepError();
    const requiredFields = [
      { el: document.getElementById("inqName"), label: "Full Name" },
      { el: document.getElementById("inqCompany"), label: "Brand / Company" },
      { el: document.getElementById("inqEmail"), label: "Business Email" },
      { el: document.getElementById("inqPhone"), label: "Phone / WhatsApp (10 Digits)" },
    ];
    const missing = [];
    let firstBad = null;

    requiredFields.forEach(({ el, label }) => {
      if (!el || !el.value.trim()) {
        if (el) el.classList.add("input-error");
        missing.push(label);
        if (!firstBad) firstBad = el;
      }
    });

    const emailEl = document.getElementById("inqEmail");
    const phoneEl = document.getElementById("inqPhone");
    const emailVal = emailEl ? emailEl.value.trim() : "";
    const phoneVal = phoneEl ? phoneEl.value.trim() : "";

    let errMsg = "";
    if (missing.length) {
      errMsg = `Please fill in ${missing.join(", ")} before submitting.`;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailEl?.classList.add("input-error");
      firstBad = emailEl;
      errMsg = "Please enter a valid Business Email address.";
    } else if (!/^\d{10}$/.test(phoneVal)) {
      phoneEl?.classList.add("input-error");
      firstBad = phoneEl;
      errMsg = "Phone number must be exactly 10 digits (numbers 0-9 only).";
    }

    if (errMsg) {
      showStepError(errMsg, 4, false);
      firstBad?.focus({ preventScroll: true });
      return false;
    }
    return true;
  }

  ["inqName", "inqCompany", "inqEmail", "inqPhone"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        el.classList.remove("input-error");
        if (errBanner && !document.querySelector(".input-error")) {
          errBanner.classList.remove("show");
        }
      });
    }
  });

  const waBtn = document.getElementById("wizardWhatsappBtn");
  if (waBtn) {
    waBtn.addEventListener("click", () => {
      if (!validateContactStep()) return;
      const phone = waBtn.dataset.waPhone || "918401822019";
      const name = document.getElementById("inqName")?.value.trim() || "Client";
      const company = document.getElementById("inqCompany")?.value.trim() || "";
      const email = document.getElementById("inqEmail")?.value.trim() || "";
      const clientPhone = document.getElementById("inqPhone")?.value.trim() || "";
      const notes = document.getElementById("inqMessage")?.value.trim() || "";
      const servicesStr = Array.from(state.services).join(", ") || "Contract Manufacturing";
      const productsStr = Array.from(state.products).join(", ") || "Nutraceutical Formulations";
      const packStr = Array.from(state.packaging).join(", ") || "Standard Packaging";
      const batchTier = document.getElementById("wizBatchTier")?.value || "";
      const msg = [
        `Hello TakshAyu Healthcare, I would like to place an order:`,
        `*Name:* ${name}${company ? ` (${company})` : ""}`,
        `*Email:* ${email}`,
        `*Phone:* ${clientPhone}`,
        `*Service:* ${servicesStr}`,
        `*Products:* ${productsStr}`,
        `*Packaging:* ${packStr}`,
        `*Batch Scale:* ${batchTier}`,
        notes ? `*Notes:* ${notes}` : "",
      ].filter(Boolean).join("\n");
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });
  }

  const inqPhone = document.getElementById("inqPhone");
  if (inqPhone) {
    const sanitizePhone = () => {
      const cleaned = inqPhone.value.replace(/\D/g, "").slice(0, 10);
      if (inqPhone.value !== cleaned) inqPhone.value = cleaned;
    };
    inqPhone.addEventListener("beforeinput", (e) => {
      if (e.data && /\D/.test(e.data)) {
        e.preventDefault();
      }
    });
    inqPhone.addEventListener("input", sanitizePhone);
    inqPhone.addEventListener("paste", () => {
      requestAnimationFrame(sanitizePhone);
    });
  }

  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateContactStep()) return;
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.services = Array.from(state.services);
    payload.selected_products = Array.from(state.products);
    payload.packaging = Array.from(state.packaging);
    payload.batch_tier = document.getElementById("wizBatchTier")?.value || "";

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit inquiry");
      clearStepError();
      form.reset();
      showToast("Inquiry submitted! TakshAyu team will contact you shortly.");
    } catch (err) {
      showStepError(err.message, 4, false);
    }
  });
}

/* --------------------------------------------------------------------------
   5b. Contact Us Interactive Google Maps Location Switcher
   -------------------------------------------------------------------------- */
function initContactMap() {
  const mapFrame = document.getElementById("takshayuGoogleMap");
  const addrEl = document.getElementById("mapSelectedAddress");
  const openBtn = document.getElementById("openGoogleMapsBtn");
  const floatOpen = document.getElementById("mapFloatOpenLink");
  const locBtns = document.querySelectorAll(".map-loc-btn");
  if (!mapFrame || !locBtns.length) return;

  locBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      locBtns.forEach((b) => b.classList.toggle("active", b === btn));
      const query = btn.dataset.locQuery || btn.dataset.locAddr || "TakshAyu Healthcare Ahmedabad";
      const addr = btn.dataset.locAddr || query;
      if (addrEl) addrEl.textContent = addr;
      const encoded = encodeURIComponent(query);
      mapFrame.src = `https://maps.google.com/maps?q=${encoded}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
      const externalUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
      if (openBtn) openBtn.href = externalUrl;
      if (floatOpen) floatOpen.href = externalUrl;
    });
  });
}

/* --------------------------------------------------------------------------
   6. Product Categories Search & Full Specifications Modal
   -------------------------------------------------------------------------- */
function initCategoryModalAndSearch() {
  const modal = document.getElementById("categoryModal");
  const closeBtn = document.getElementById("closeCatModalBtn");
  if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

  function bindModalButtons() {
    document.querySelectorAll(".cat-info-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = JSON.parse(btn.dataset.category);
        document.getElementById("catModalBadge").textContent = cat.name;
        document.getElementById("catModalTitle").textContent = cat.series_title;
        document.getElementById("catModalDesc").textContent = cat.description;
        document.getElementById("catModalPhoto").src = cat.image_url;
        document.getElementById("catModalFormats").textContent = cat.formats || "-";
        document.getElementById("catModalPackaging").textContent = cat.packaging || "-";
        document.getElementById("catModalApps").textContent = cat.applications || "-";
        document.getElementById("catModalMoq").textContent = cat.moq || "-";
        document.getElementById("catModalCap").textContent = cat.capacity_text || "-";
        document.getElementById("catModalLead").textContent = `${cat.lead_days || 18} Days`;
        document.getElementById("catModalQuoteLink").href = `/configurator?dosage=${encodeURIComponent(cat.name)}`;
        const waLink = document.getElementById("catModalWaLink");
        if (waLink) {
          const baseHref = waLink.href.split("?")[0];
          const msg = `Hello TakshAyu Healthcare, I want to place an order for *${cat.name}* (${cat.series_title}, MOQ: ${cat.moq}).`;
          waLink.href = `${baseHref}?text=${encodeURIComponent(msg)}`;
        }
        modal.classList.add("open");
      });
    });
  }
  bindModalButtons();

  const searchInput = document.getElementById("categorySearch");
  const grid = document.getElementById("categoryGrid");
  const countLabel = document.getElementById("categoryCountLabel");
  if (!searchInput || !grid) return;

  let timer;
  searchInput.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = encodeURIComponent(searchInput.value.trim());
      const res = await fetch(`/api/categories?q=${q}`);
      const data = await res.json();
      countLabel.textContent = `Showing ${data.count} Product${data.count === 1 ? "" : "s"}`;
      grid.innerHTML = data.categories.map((cat) => `
        <article class="glass-card category-photo-card">
          <div class="cat-thumb-wrap">
            <img src="${escapeAttr(cat.image_url)}" alt="${escapeAttr(cat.name)}" loading="lazy" />
          </div>
          <div class="cat-body">
            <span class="cat-pill-tag">${escapeHtml(cat.name)}</span>
            <h3>${escapeHtml(cat.series_title)}</h3>
            <p class="cat-desc">${escapeHtml(cat.description)}</p>
            <div class="cat-pack-line">
              <span>📦</span>
              <span><strong>Packaging:</strong> ${escapeHtml(cat.packaging)}</span>
            </div>
            <div class="cat-actions">
              <button type="button" class="btn btn-outline btn-sm cat-info-btn" data-category='${escapeAttr(JSON.stringify(cat))}' style="flex:1;">Full Specifications</button>
              <a href="/configurator?dosage=${encodeURIComponent(cat.name)}" class="btn btn-primary btn-sm" style="flex:1;">Request Quote</a>
            </div>
          </div>
        </article>
      `).join("");
      bindModalButtons();
    }, 200);
  });
}

/* --------------------------------------------------------------------------
   7. Private Label Configurator
   -------------------------------------------------------------------------- */
function initConfiguratorPage() {
  const form = document.getElementById("quoteBuilderForm");
  const waBtn = document.getElementById("wizardWhatsappBtn");
  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const phone = waBtn.dataset.waPhone || "918401822019";
      const name = document.getElementById("inqName")?.value.trim() || "Client";
      const company = document.getElementById("inqCompany")?.value.trim() || "";
      const notes = document.getElementById("inqMessage")?.value.trim() || "";
      const servicesStr = Array.from(state.services).join(", ") || "Contract Manufacturing";
      const productsStr = Array.from(state.products).join(", ") || "Nutraceutical Formulations";
      const packStr = Array.from(state.packaging).join(", ") || "Standard Packaging";
      const batchTier = document.getElementById("wizBatchTier")?.value || "";
      const msg = [
        `Hello TakshAyu Healthcare, I would like to place an order:`,
        `*Name:* ${name}${company ? ` (${company})` : ""}`,
        `*Service:* ${servicesStr}`,
        `*Products:* ${productsStr}`,
        `*Packaging:* ${packStr}`,
        `*Batch Scale:* ${batchTier}`,
        notes ? `*Notes:* ${notes}` : "",
      ].filter(Boolean).join("\n");
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });
  }

  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get("dosage")) document.getElementById("qDosage").value = params.get("dosage");
  if (params.get("range")) document.getElementById("qRange").value = params.get("range");
  if (params.get("product") || params.get("category")) {
    document.getElementById("qCategory").value = params.get("product") || params.get("category");
  }

  function updateBlueprint() {
    const dosageSel = document.getElementById("qDosage");
    const dosage = dosageSel.value;
    const lead = dosageSel.selectedOptions[0]?.dataset.lead || 18;
    const range = document.getElementById("qRange").value;
    const batch = Number(document.getElementById("qBatch").value || 0).toLocaleString();
    const unit = document.getElementById("qUnit").value;

    document.getElementById("bpDosageTitle").textContent = `${dosage} Formulation`;
    document.getElementById("bpMeta").textContent = `${range} · ${batch} ${unit}`;
    document.getElementById("bpLead").textContent = `${lead} Days`;
  }

  ["qDosage", "qRange", "qBatch", "qUnit"].forEach((id) => {
    document.getElementById(id).addEventListener("change", updateBlueprint);
  });
  updateBlueprint();

  // Interactive White-Label Bottle / Packaging Mockup Studio (Photorealistic Unbranded Studio Photos + Live Label Print)
  const mkSvg = document.getElementById("mockupSvg");
  const mkBaseImg = document.getElementById("mockupBaseImg");
  if (mkSvg && mkBaseImg) {
    const MODEL_CONFIG = {
      bottle: { src: "/static/images/mockups/blank_bottle_hd.jpg", vw: 500, vh: 500 },
      gummy_jar: { src: "/static/images/mockups/blank_gummy_jar_bear_hd.jpg", vw: 500, vh: 500 },
      tube: { src: "/static/images/mockups/blank_effervescent_tube_hd.jpg", vw: 575, vh: 500 },
      blister_box: { src: "/static/images/mockups/blank_blister_box_hd.jpg", vw: 500, vh: 500 },
    };

    const mkState = {
      model: "bottle",
      gummyShape: "bear",
      finish: "obsidian",
      accent: "#26b0c4",
      brand: "YOUR BRAND",
      product: "Immune Support",
      subtitle: "60 Capsules · GMP Quality",
      actives: "Vitamin C · Zinc · D3",
      logoDataUrl: "",
      angle: 0,
    };

    const mkBrandIn = document.getElementById("mkBrandName");
    const mkProdIn = document.getElementById("mkProductTitle");
    const mkSubIn = document.getElementById("mkSubtitle");
    const mkActIn = document.getElementById("mkActivesLine");
    const mkLogoIn = document.getElementById("mkLogoUpload");
    const mkClearLogoBtn = document.getElementById("mkClearLogoBtn");
    const mkCustomColor = document.getElementById("mkCustomColor");
    const mkAngleSlider = document.getElementById("mkAngleSlider");
    const mkTiltLayer = document.getElementById("mockupTiltLayer");
    const mkStage = document.getElementById("mockupStage");

    const FINISH_PALETTES = {
      obsidian: {
        labelBg: "#0d1f30",
        labelInk: "#f2f9fc",
        labelSub: "#9ec0d1",
        opacity: 0.94,
      },
      amber: {
        labelBg: "#faf3e3",
        labelInk: "#172531",
        labelSub: "#5a6d7b",
        opacity: 0.93,
      },
      clinical: {
        labelBg: "#ffffff",
        labelInk: "#102837",
        labelSub: "#4c6677",
        opacity: 0.94,
      },
    };

    function xmlEsc(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function initialsOf(brand) {
      const words = String(brand || "YB").trim().split(/\s+/).filter(Boolean);
      if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
      return (words[0] || "YB").slice(0, 2).toUpperCase();
    }

    function logoMarkup(cx, cy, size, accent, brand, tag = "m") {
      const r = size / 2;
      if (mkState.logoDataUrl) {
        const clipId = `mkClip_${tag}_${Math.round(cx)}_${Math.round(cy)}`;
        return `
          <defs>
            <clipPath id="${clipId}"><rect x="${cx - r}" y="${cy - r}" width="${size}" height="${size}" rx="7"/></clipPath>
          </defs>
          <rect x="${cx - r - 2}" y="${cy - r - 2}" width="${size + 4}" height="${size + 4}" rx="9" fill="#ffffff" fill-opacity="0.96" stroke="${accent}" stroke-width="1.3"/>
          <image href="${mkState.logoDataUrl}" x="${cx - r}" y="${cy - r}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})"/>
        `;
      }
      return `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="1.6"/>
        <text x="${cx}" y="${cy + Math.round(size * 0.14)}" text-anchor="middle" fill="${accent}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="${Math.round(size * 0.4)}">${xmlEsc(initialsOf(brand))}</text>
      `;
    }

    function applyRestingTilt() {
      if (!mkTiltLayer) return;
      mkTiltLayer.style.transform = mkState.angle === 0 ? "none" : `rotateY(${mkState.angle}deg) rotateX(2deg)`;
    }

    function getModelConfig() {
      if (mkState.model === "gummy_jar") {
        return {
          src: mkState.gummyShape === "dome"
            ? "/static/images/mockups/blank_gummy_jar_hd.jpg"
            : "/static/images/mockups/blank_gummy_jar_bear_hd.jpg",
          vw: 500,
          vh: 500,
        };
      }
      return MODEL_CONFIG[mkState.model] || MODEL_CONFIG.bottle;
    }

    function renderMockup() {
      const cfg = getModelConfig();
      const shapeBar = document.getElementById("mkGummyShapeBar");
      if (shapeBar) shapeBar.style.display = mkState.model === "gummy_jar" ? "flex" : "none";
      if (!mkBaseImg.getAttribute("src") || !mkBaseImg.getAttribute("src").endsWith(cfg.src)) {
        mkBaseImg.src = cfg.src;
      }
      mkSvg.setAttribute("viewBox", `0 0 ${cfg.vw} ${cfg.vh}`);

      const p = FINISH_PALETTES[mkState.finish] || FINISH_PALETTES.obsidian;
      const ac = mkState.accent;
      const brand = (mkState.brand || "YOUR BRAND").toUpperCase().slice(0, 22);
      const product = (mkState.product || "Custom Formula").slice(0, 26);
      const sub = (mkState.subtitle || "GMP Nutraceuticals").slice(0, 32);
      const actives = (mkState.actives || "Targeted Bio-Actives").slice(0, 40);

      let overlay = "";
      if (mkState.model === "bottle") {
        // Exact HD close-up HDPE cylinder wrap in blank_bottle_hd.jpg (x:131.9..368.1, y:150.0..444.4)
        overlay = `
          <defs>
            <linearGradient id="mkCylShade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#000000" stop-opacity="0.26"/>
              <stop offset="22%" stop-color="#ffffff" stop-opacity="0.12"/>
              <stop offset="55%" stop-color="#000000" stop-opacity="0.02"/>
              <stop offset="85%" stop-color="#000000" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.30"/>
            </linearGradient>
          </defs>
          <rect x="131.9" y="150" width="236.2" height="294.4" rx="8" fill="${p.labelBg}" fill-opacity="${p.opacity}"/>
          <rect x="131.9" y="150" width="236.2" height="18" rx="4" fill="${ac}"/>
          ${logoMarkup(250, 208, 50, ac, brand, "bot")}
          <text x="250" y="259" text-anchor="middle" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="19" letter-spacing="1.4">${xmlEsc(brand)}</text>
          <line x1="175" y1="272" x2="325" y2="272" stroke="${ac}" stroke-opacity="0.5" stroke-width="1.4"/>
          <text x="250" y="302" text-anchor="middle" fill="${ac}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="20.5">${xmlEsc(product)}</text>
          <text x="250" y="328" text-anchor="middle" fill="${p.labelSub}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="600" font-size="13.5">${xmlEsc(sub)}</text>
          <rect x="152" y="346" width="196" height="34" rx="8" fill="${ac}" fill-opacity="0.14" stroke="${ac}" stroke-opacity="0.38"/>
          <text x="250" y="368" text-anchor="middle" fill="${p.labelInk}" font-family="JetBrains Mono, monospace" font-size="11.2">${xmlEsc(actives)}</text>
          <rect x="131.9" y="405" width="236.2" height="39.4" rx="4" fill="${ac}"/>
          <text x="250" y="430" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="10.2" letter-spacing="1.1">WHO-GMP · FSSAI CERTIFIED</text>
          <rect x="131.9" y="150" width="236.2" height="294.4" rx="8" fill="url(#mkCylShade)"/>
        `;
      } else if (mkState.model === "gummy_jar") {
        // HD tight-cropped flush-cap gummy canister + 3 bear/dome gummies at base (500x500):
        // Straight cylinder x:77.9..323.8 (cx=200.85), cap lid y:29.4..129.3, body label y:130.5..395.8
        overlay = `
          <defs>
            <linearGradient id="mkJarShade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#000000" stop-opacity="0.28"/>
              <stop offset="22%" stop-color="#ffffff" stop-opacity="0.13"/>
              <stop offset="60%" stop-color="#000000" stop-opacity="0.03"/>
              <stop offset="86%" stop-color="#000000" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.32"/>
            </linearGradient>
          </defs>
          <!-- Flush Matte Accent Cap (y:29.4..129.3) -->
          <path d="M77.9 29.4 Q201.0 19.6 323.8 29.4 L323.8 129.3 L77.9 129.3 Z" fill="${ac}" fill-opacity="0.86"/>
          <path d="M77.9 29.4 Q201.0 19.6 323.8 29.4 L323.8 129.3 L77.9 129.3 Z" fill="url(#mkJarShade)"/>

          <!-- Main Cylindrical Canister Body Label (y:130.5..395.8, cleanly clears bears/gummies) -->
          <rect x="77.9" y="130.5" width="245.9" height="265.3" fill="${p.labelBg}" fill-opacity="${p.opacity}"/>
          <rect x="77.9" y="130.5" width="245.9" height="5.5" fill="${ac}" fill-opacity="0.65"/>

          <!-- Top Row: Brand Logo / Wordmark + Veg Symbol -->
          ${logoMarkup(117, 168, 36, ac, brand, "jar")}
          <text x="144" y="174" text-anchor="start" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="16.2" letter-spacing="1.1">${xmlEsc(brand.slice(0, 12))}</text>
          <g transform="translate(280 156)">
            <rect x="0" y="0" width="19" height="19" rx="3" fill="#ffffff" stroke="#18a354" stroke-width="1.6"/>
            <circle cx="9.5" cy="9.5" r="4.8" fill="#18a354"/>
          </g>

          <!-- Bold Product Headline -->
          <text x="200.85" y="220" text-anchor="middle" fill="${ac}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="20" letter-spacing="0.5">${xmlEsc(product.toUpperCase().slice(0, 17))}</text>
          <text x="200.85" y="242" text-anchor="middle" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="13.4" letter-spacing="1.8">${mkState.gummyShape === "dome" ? "DOME PECTIN GUMMIES" : "BEAR PECTIN GUMMIES"}</text>
          <line x1="112" y1="256" x2="290" y2="256" stroke="${ac}" stroke-opacity="0.45" stroke-width="1.4"/>

          <!-- Claim & Key Actives Strip -->
          <text x="200.85" y="278" text-anchor="middle" fill="${p.labelSub}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="600" font-size="12">${xmlEsc(sub)}</text>
          <rect x="98" y="293" width="205.7" height="30" rx="15" fill="${ac}" fill-opacity="0.14" stroke="${ac}" stroke-opacity="0.42"/>
          <text x="200.85" y="312" text-anchor="middle" fill="${p.labelInk}" font-family="JetBrains Mono, monospace" font-size="10">${xmlEsc(actives)}</text>

          <!-- Clean Nutrient Badges + Bottom Bar -->
          <text x="200.85" y="342" text-anchor="middle" fill="${p.labelSub}" font-family="JetBrains Mono, monospace" font-size="8.6" letter-spacing="0.7">100% VEG · NO PRESERVATIVES</text>
          <rect x="77.9" y="356.8" width="245.9" height="39" fill="${ac}"/>
          <text x="200.85" y="381" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="9.4" letter-spacing="1.0">WHO-GMP · FSSAI CERTIFIED</text>

          <rect x="77.9" y="130.5" width="245.9" height="265.3" fill="url(#mkJarShade)"/>
        `;
      } else if (mkState.model === "tube") {
        // HD tight-cropped full-bleed geometry on blank_effervescent_tube_hd.jpg (575x500):
        // Leaning carton exact polygon: (245.0,18.8) (362.5,58.8) (222.5,482.5) (102.5,442.5); Upright tube: (362.5..453.1, 50.0..480.0)
        overlay = `
          <defs>
            <clipPath id="mkLeanBoxClip">
              <polygon points="245.0,18.8 362.5,58.8 222.5,482.5 102.5,442.5"/>
            </clipPath>
            <clipPath id="mkUprightTubeClip">
              <rect x="362.5" y="50" width="90.6" height="430" rx="2.5"/>
            </clipPath>
            <linearGradient id="mkTubeCyl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#000000" stop-opacity="0.26"/>
              <stop offset="28%" stop-color="#ffffff" stop-opacity="0.14"/>
              <stop offset="72%" stop-color="#000000" stop-opacity="0.06"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>
            </linearGradient>
            <linearGradient id="mkCartonShade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.14"/>
            </linearGradient>
          </defs>

          <!-- Full-Bleed Leaning Outer Carton Box -->
          <g clip-path="url(#mkLeanBoxClip)">
            <g transform="translate(233.1 250.6) rotate(18) scale(1.25)">
              <rect x="-56" y="-186" width="112" height="372" fill="${p.labelBg}" fill-opacity="${p.opacity}"/>
              <rect x="-56" y="-186" width="112" height="40" fill="${ac}"/>
              <text x="0" y="-154" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="7.6" letter-spacing="0.8">EFFERVESCENT</text>
              ${logoMarkup(0, -108, 36, ac, brand, "boxt")}
              <text x="0" y="-68" text-anchor="middle" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="12" letter-spacing="0.8">${xmlEsc(brand.slice(0, 14))}</text>
              <line x1="-30" y1="-58" x2="30" y2="-58" stroke="${ac}" stroke-opacity="0.5"/>
              <text x="0" y="-36" text-anchor="middle" fill="${ac}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="12">${xmlEsc(product.slice(0, 14))}</text>
              <text x="0" y="-18" text-anchor="middle" fill="${p.labelSub}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="600" font-size="8">${xmlEsc(sub.slice(0, 19))}</text>
              <rect x="-41" y="4" width="82" height="24" rx="5" fill="${ac}" fill-opacity="0.14" stroke="${ac}" stroke-opacity="0.4"/>
              <text x="0" y="19" text-anchor="middle" fill="${p.labelInk}" font-family="JetBrains Mono, monospace" font-size="6.8">${xmlEsc(actives.slice(0, 20))}</text>
              <rect x="-56" y="128" width="112" height="58" fill="${ac}"/>
              <text x="0" y="145" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="8.8">20N TABLETS</text>
              <text x="0" y="158" text-anchor="middle" fill="#ffffff" fill-opacity="0.92" font-family="JetBrains Mono, monospace" font-size="6">DIETARY SUPPLEMENT</text>
              <rect x="-56" y="-186" width="112" height="372" fill="url(#mkCartonShade)"/>
            </g>
          </g>

          <!-- Full-Bleed Upright Effervescent Tube (x:362.5..453.1, y:50..480) -->
          <g clip-path="url(#mkUprightTubeClip)">
            <rect x="362.5" y="50" width="90.6" height="430" fill="${p.labelBg}" fill-opacity="${p.opacity}"/>
            <rect x="362.5" y="50" width="90.6" height="30" fill="${ac}"/>
            <text x="407.8" y="70" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="8.2" letter-spacing="0.6">FIZZ FORMULA</text>
            ${logoMarkup(407.8, 120, 35, ac, brand, "tube")}
            <text x="407.8" y="164" text-anchor="middle" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="11.5">${xmlEsc(brand.slice(0, 12))}</text>
            <text x="407.8" y="196" text-anchor="middle" fill="${ac}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="12.2">${xmlEsc(product.slice(0, 12))}</text>
            <text x="407.8" y="219" text-anchor="middle" fill="${p.labelSub}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="8.8">${xmlEsc(sub.slice(0, 16))}</text>
            <rect x="368.5" y="245" width="78.6" height="28" rx="5" fill="${ac}" fill-opacity="0.14"/>
            <text x="407.8" y="263" text-anchor="middle" fill="${p.labelInk}" font-family="JetBrains Mono, monospace" font-size="7.5">${xmlEsc(actives.slice(0, 15))}</text>
            <rect x="362.5" y="422.5" width="90.6" height="57.5" fill="${ac}"/>
            <text x="407.8" y="444" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="9.5">20N TABS</text>
            <text x="407.8" y="459" text-anchor="middle" fill="#ffffff" fill-opacity="0.92" font-family="JetBrains Mono, monospace" font-size="7">MOISTURE-LOCK</text>
            <rect x="362.5" y="50" width="90.6" height="430" fill="url(#mkTubeCyl)"/>
          </g>
        `;
      } else {
        // HD tight-cropped 3D perspective front & spine polygons on blank_blister_box_hd.jpg (500x500):
        // Front face exact edges: TL(71.6, 89.0), TR(268.8, 76.7), BR(268.8, 399.4), BL(71.6, 430.5)
        // Left spine exact edges: TL(24.3, 78.9), TR(71.6, 89.0), BR(71.6, 430.5), BL(26.7, 416.3)
        overlay = `
          <defs>
            <clipPath id="mkBoxFrontClip">
              <polygon points="71.6,89.0 268.8,76.7 268.8,399.4 71.6,430.5"/>
            </clipPath>
            <linearGradient id="mkBoxShade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>
              <stop offset="75%" stop-color="#000000" stop-opacity="0.04"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
            </linearGradient>
          </defs>
          <!-- Tinted Left Spine & Top Lid Seam -->
          <polygon points="24.3,78.9 71.6,89.0 71.6,430.5 26.7,416.3" fill="${p.labelBg}" fill-opacity="0.92"/>
          <polygon points="24.3,78.9 71.6,89.0 71.6,430.5 26.7,416.3" fill="#000000" fill-opacity="0.24"/>
          <polygon points="24.3,78.9 71.6,89.0 71.6,122.6 25.0,111.7" fill="${ac}" fill-opacity="0.88"/>
          <polygon points="26.2,369.0 71.6,381.0 71.6,430.5 26.7,416.3" fill="${ac}" fill-opacity="0.88"/>
          <polygon points="24.3,78.9 220.9,66.7 268.8,76.7 71.6,89.0" fill="${p.labelBg}" fill-opacity="0.55"/>

          <!-- Full-Bleed Perspective-Aligned Carton Front Face -->
          <g clip-path="url(#mkBoxFrontClip)">
            <g transform="translate(170.2 250.0) scale(1.2136) skewY(-5.4)">
              <rect x="-88" y="-154" width="176" height="312" fill="${p.labelBg}" fill-opacity="${p.opacity}"/>
              <rect x="-88" y="-154" width="176" height="44" fill="${ac}"/>
              <text x="0" y="-121" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="7.4" letter-spacing="0.8">CONTRACT MANUFACTURED</text>
              ${logoMarkup(0, -80, 40, ac, brand, "blis")}
              <text x="0" y="-40" text-anchor="middle" fill="${p.labelInk}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="14" letter-spacing="1.1">${xmlEsc(brand)}</text>
              <line x1="-48" y1="-29" x2="48" y2="-29" stroke="${ac}" stroke-opacity="0.52"/>
              <text x="0" y="-6" text-anchor="middle" fill="${ac}" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="15">${xmlEsc(product)}</text>
              <text x="0" y="14" text-anchor="middle" fill="${p.labelSub}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="600" font-size="9.5">${xmlEsc(sub)}</text>
              <rect x="-66" y="31" width="132" height="26" rx="6" fill="${ac}" fill-opacity="0.14" stroke="${ac}" stroke-opacity="0.4"/>
              <text x="0" y="48" text-anchor="middle" fill="${p.labelInk}" font-family="JetBrains Mono, monospace" font-size="8">${xmlEsc(actives)}</text>
              <rect x="-88" y="92" width="176" height="66" fill="${ac}"/>
              <text x="0" y="110" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="700" font-size="7.6" letter-spacing="0.8">10×10 ALU-ALU BLISTER PACK</text>
              <text x="0" y="123" text-anchor="middle" fill="#ffffff" fill-opacity="0.92" font-family="JetBrains Mono, monospace" font-size="6.3">WHO-GMP · FSSAI CERTIFIED</text>
              <rect x="-88" y="-154" width="176" height="312" fill="url(#mkBoxShade)"/>
            </g>
          </g>
        `;
      }
      mkSvg.innerHTML = overlay;
      applyRestingTilt();
    }

    // Two-way sync from Formulation Lab builder fields
    const qCompEl = document.getElementById("qCompany");
    const qCatEl = document.getElementById("qCategory");
    const qDosEl = document.getElementById("qDosage");
    const qPackEl = document.getElementById("qPack");
    const qActEl = document.getElementById("qActives");
    const qBatchEl = document.getElementById("qBatch");
    const qUnitEl = document.getElementById("qUnit");

    let userEditedBrand = false;
    let userEditedProd = false;
    let userEditedSub = false;
    let userEditedAct = false;

    function syncModelFromForm() {
      const dos = (qDosEl?.value || "").toLowerCase();
      const pack = (qPackEl?.value || "").toLowerCase();
      if (pack.includes("tube")) mkState.model = "tube";
      else if (pack.includes("blister")) mkState.model = "blister_box";
      else if (dos.includes("gumm")) mkState.model = "gummy_jar";
      else mkState.model = "bottle";
      document.querySelectorAll(".mk-model-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.model === mkState.model);
      });
    }

    if (qCompEl) {
      qCompEl.addEventListener("input", () => {
        if (!userEditedBrand && qCompEl.value.trim()) {
          mkState.brand = qCompEl.value.trim();
          if (mkBrandIn) mkBrandIn.value = mkState.brand;
          renderMockup();
        }
      });
    }
    if (qCatEl) {
      qCatEl.addEventListener("input", () => {
        if (!userEditedProd && qCatEl.value.trim()) {
          mkState.product = qCatEl.value.trim();
          if (mkProdIn) mkProdIn.value = mkState.product;
          renderMockup();
        }
      });
    }
    if (qActEl) {
      qActEl.addEventListener("input", () => {
        if (!userEditedAct && qActEl.value.trim()) {
          mkState.actives = qActEl.value.trim().split(",").slice(0, 3).map((s) => s.trim()).join(" · ");
          if (mkActIn) mkActIn.value = mkState.actives;
          renderMockup();
        }
      });
    }
    [qDosEl, qPackEl, qBatchEl, qUnitEl].forEach((el) => {
      el?.addEventListener("change", () => {
        if (!userEditedProd && (!qCatEl || !qCatEl.value.trim()) && qDosEl) {
          mkState.product = qDosEl.value;
          if (mkProdIn) mkProdIn.value = mkState.product;
        }
        if (!userEditedSub && qUnitEl) {
          mkState.subtitle = `60 ${qUnitEl.value} · GMP Quality`;
          if (mkSubIn) mkSubIn.value = mkState.subtitle;
        }
        syncModelFromForm();
        renderMockup();
      });
    });

    if (mkBrandIn) mkBrandIn.addEventListener("input", () => { userEditedBrand = true; mkState.brand = mkBrandIn.value; renderMockup(); });
    if (mkProdIn) mkProdIn.addEventListener("input", () => { userEditedProd = true; mkState.product = mkProdIn.value; renderMockup(); });
    if (mkSubIn) mkSubIn.addEventListener("input", () => { userEditedSub = true; mkState.subtitle = mkSubIn.value; renderMockup(); });
    if (mkActIn) mkActIn.addEventListener("input", () => { userEditedAct = true; mkState.actives = mkActIn.value; renderMockup(); });

    document.querySelectorAll(".mk-model-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        mkState.model = btn.dataset.model;
        if (mkState.model === "gummy_jar" && !userEditedSub) {
          mkState.subtitle = "60 Gummies · Pectin Formula";
          if (mkSubIn) mkSubIn.value = mkState.subtitle;
        }
        document.querySelectorAll(".mk-model-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderMockup();
      });
    });

    document.querySelectorAll(".mk-shape-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        mkState.gummyShape = btn.dataset.shape || "bear";
        document.querySelectorAll(".mk-shape-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderMockup();
      });
    });

    document.querySelectorAll(".mk-finish-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        mkState.finish = btn.dataset.finish;
        document.querySelectorAll(".mk-finish-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderMockup();
      });
    });

    document.querySelectorAll(".mk-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        mkState.accent = sw.dataset.color;
        if (mkCustomColor) mkCustomColor.value = mkState.accent;
        document.querySelectorAll(".mk-swatch").forEach((s) => s.classList.toggle("active", s === sw));
        renderMockup();
      });
    });

    if (mkCustomColor) {
      mkCustomColor.addEventListener("input", () => {
        mkState.accent = mkCustomColor.value;
        document.querySelectorAll(".mk-swatch").forEach((s) => s.classList.remove("active"));
        renderMockup();
      });
    }

    if (mkLogoIn) {
      mkLogoIn.addEventListener("change", () => {
        const file = mkLogoIn.files && mkLogoIn.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          mkState.logoDataUrl = String(reader.result || "");
          if (mkClearLogoBtn) mkClearLogoBtn.style.display = "inline-flex";
          renderMockup();
          showToast("Brand logo applied to live packaging mockup!");
        };
        reader.readAsDataURL(file);
      });
    }

    if (mkClearLogoBtn) {
      mkClearLogoBtn.addEventListener("click", () => {
        mkState.logoDataUrl = "";
        if (mkLogoIn) mkLogoIn.value = "";
        mkClearLogoBtn.style.display = "none";
        renderMockup();
      });
    }

    if (mkAngleSlider) {
      mkAngleSlider.addEventListener("input", () => {
        mkState.angle = Number(mkAngleSlider.value);
        applyRestingTilt();
      });
    }

    document.getElementById("mkResetAngleBtn")?.addEventListener("click", () => {
      mkState.angle = 0;
      if (mkAngleSlider) mkAngleSlider.value = "0";
      applyRestingTilt();
    });

    if (mkStage && mkTiltLayer) {
      mkStage.addEventListener("mousemove", (e) => {
        const rect = mkStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const ry = Math.round(nx * 26);
        const rx = Math.round(-ny * 14);
        mkTiltLayer.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg)`;
      });
      mkStage.addEventListener("mouseleave", () => {
        applyRestingTilt();
      });
    }

    syncModelFromForm();
    renderMockup();
  }

  const quoteErrBanner = document.getElementById("quoteErrorBanner");
  const quoteErrText = document.getElementById("quoteErrorText");
  const quoteErrOkBtn = document.getElementById("quoteErrorOkBtn");

  function clearQuoteError() {
    if (quoteErrBanner) quoteErrBanner.classList.remove("show");
    form.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
  }

  function showQuoteError(msg) {
    if (quoteErrText) quoteErrText.textContent = `⚠ ${msg}`;
    if (quoteErrBanner) {
      quoteErrBanner.classList.remove("show");
      void quoteErrBanner.offsetWidth;
      quoteErrBanner.classList.add("show");
    }
    showToast(msg, true);
  }

  if (quoteErrOkBtn) quoteErrOkBtn.addEventListener("click", clearQuoteError);

  const qPhone = document.getElementById("qPhone");
  if (qPhone) {
    const sanitizeQPhone = () => {
      const cleaned = qPhone.value.replace(/\D/g, "").slice(0, 10);
      if (qPhone.value !== cleaned) qPhone.value = cleaned;
    };
    qPhone.addEventListener("beforeinput", (e) => {
      if (e.data && /\D/.test(e.data)) e.preventDefault();
    });
    qPhone.addEventListener("input", sanitizeQPhone);
    qPhone.addEventListener("paste", () => requestAnimationFrame(sanitizeQPhone));
  }

  ["qBatch", "qCompany", "qContact", "qEmail", "qPhone"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        el.classList.remove("input-error");
        if (quoteErrBanner && !form.querySelector(".input-error")) {
          quoteErrBanner.classList.remove("show");
        }
      });
    }
  });

  function validateQuoteForm() {
    clearQuoteError();
    const requiredFields = [
      { el: document.getElementById("qBatch"), label: "Target Batch Volume" },
      { el: document.getElementById("qCompany"), label: "Brand / Company Name" },
      { el: document.getElementById("qContact"), label: "Contact Person" },
      { el: document.getElementById("qEmail"), label: "Business Email" },
      { el: document.getElementById("qPhone"), label: "Phone / WhatsApp (10 Digits)" },
    ];
    const missing = [];
    let firstBad = null;

    requiredFields.forEach(({ el, label }) => {
      if (!el || !el.value.trim()) {
        if (el) el.classList.add("input-error");
        missing.push(label);
        if (!firstBad) firstBad = el;
      }
    });

    const batchEl = document.getElementById("qBatch");
    const emailEl = document.getElementById("qEmail");
    const batchVal = Number(batchEl?.value || 0);
    const emailVal = emailEl ? emailEl.value.trim() : "";
    const phoneVal = qPhone ? qPhone.value.trim() : "";

    let errMsg = "";
    if (missing.length) {
      errMsg = `Please fill in ${missing.join(", ")} before submitting.`;
    } else if (!Number.isInteger(batchVal) || batchVal <= 0) {
      batchEl?.classList.add("input-error");
      firstBad = batchEl;
      errMsg = "Target Batch Volume must be a positive whole number.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailEl?.classList.add("input-error");
      firstBad = emailEl;
      errMsg = "Please enter a valid Business Email address.";
    } else if (!/^\d{10}$/.test(phoneVal)) {
      qPhone?.classList.add("input-error");
      firstBad = qPhone;
      errMsg = "Phone number must be exactly 10 digits (numbers 0-9 only).";
    }

    if (errMsg) {
      showQuoteError(errMsg);
      firstBad?.focus({ preventScroll: true });
      return false;
    }
    return true;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateQuoteForm()) return;
    const payload = Object.fromEntries(new FormData(form).entries());
    const lead = document.getElementById("qDosage").selectedOptions[0]?.dataset.lead || 18;
    payload.estimated_lead_days = Number(lead);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit quote");

      clearQuoteError();
      document.getElementById("savedRefId").textContent = data.quote.reference_id;
      const quoteWaBtn = document.getElementById("quoteWaBtn");
      if (quoteWaBtn) {
        const phone = quoteWaBtn.dataset.waPhone || "918401822019";
        const q = data.quote;
        const msg = `Hello TakshAyu Healthcare, I submitted Formulation Order *${q.reference_id}* (${q.dosage_form}, ${Number(q.batch_size).toLocaleString()} ${q.batch_unit}) for *${q.company_name}*.`;
        quoteWaBtn.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      }
      document.getElementById("quoteResultBox").style.display = "block";
      showToast(`Quote ${data.quote.reference_id} submitted successfully!`);
    } catch (err) {
      showQuoteError(err.message);
    }
  });
}

/* --------------------------------------------------------------------------
   8. Admin Command Center (Product Categories, Photos, Quotes & Inquiries)
   -------------------------------------------------------------------------- */
function initAdminPage() {
  const navBtns = document.querySelectorAll("[data-admin-tab]");
  const panels = document.querySelectorAll(".admin-panel");
  const adminMain = document.querySelector(".admin-main");
  if (navBtns.length && panels.length) {
    function openAdminTab(tabName, shouldScroll = true) {
      navBtns.forEach((b) => b.classList.toggle("active", b.dataset.adminTab === tabName));
      panels.forEach((p) => p.classList.toggle("active", p.id === `panel-${tabName}`));
      sessionStorage.setItem("takshayu_admin_tab", tabName);
      if (shouldScroll && adminMain) {
        if (window.innerWidth > 960) {
          adminMain.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          adminMain.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }

    navBtns.forEach((btn) => {
      btn.addEventListener("click", () => openAdminTab(btn.dataset.adminTab, true));
    });

    document.querySelectorAll("[data-admin-jump]").forEach((btn) => {
      btn.addEventListener("click", () => openAdminTab(btn.dataset.adminJump, true));
    });

    const savedTab = sessionStorage.getItem("takshayu_admin_tab");
    if (savedTab && document.getElementById(`panel-${savedTab}`)) {
      openAdminTab(savedTab, false);
    }
  }

  const generalForm = document.getElementById("adminGeneralSettingsForm");
  if (generalForm) {
    generalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const res = await fetch("/admin/api/settings/general", { method: "POST", body: new FormData(generalForm) });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to update settings", true);
      showToast("Brand, Hero & Contact settings saved live!");
      setTimeout(() => window.location.reload(), 650);
    });
  }

  const capForm = document.getElementById("adminCapacityForm");
  if (capForm) {
    capForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const capacity = Array.from(document.querySelectorAll(".cap-edit-row")).map((row) => ({
        id: row.dataset.id,
        icon: row.dataset.icon,
        label: row.querySelector(".cap-label-in").value.trim(),
        rate: Number(row.querySelector(".cap-rate-in").value),
        unit: row.querySelector(".cap-unit-in").value.trim(),
        period: row.querySelector(".cap-period-in").value,
      }));
      const res = await fetch("/admin/api/settings/capacity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capacity }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Capacity update failed", true);
      showToast("Plant capacity updated live!");
    });
  }

  const contentForm = document.getElementById("adminContentForm");
  if (contentForm) {
    contentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pillars = Array.from(document.querySelectorAll(".pillar-edit-row")).map((row) => ({
        num: row.querySelector(".pil-num-in").value.trim(),
        title: row.querySelector(".pil-title-in").value.trim(),
        desc: row.querySelector(".pil-desc-in").value.trim(),
      }));
      const pipeline = Array.from(document.querySelectorAll(".pipe-edit-row")).map((row) => ({
        short_title: row.querySelector(".pipe-stitle-in").value.trim(),
        short_sub: row.querySelector(".pipe-ssub-in").value.trim(),
        badge: row.querySelector(".pipe-badge-in").value.trim(),
        title: row.querySelector(".pipe-title-in").value.trim(),
        deliverable: row.querySelector(".pipe-deliv-in").value.trim(),
        desc: row.querySelector(".pipe-desc-in").value.trim(),
      }));
      const res = await fetch("/admin/api/settings/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pillars, pipeline }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Content update failed", true);
      showToast("Ethos & 5-Step Pipeline updated live!");
    });
  }

  const certForm = document.getElementById("adminCertForm");
  if (certForm) {
    certForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const res = await fetch("/admin/api/settings/certificates", { method: "POST", body: new FormData(certForm) });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to save certificate", true);
      showToast("Certificate saved live!");
      setTimeout(() => window.location.reload(), 650);
    });
  }

  document.querySelectorAll(".fill-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cert = JSON.parse(btn.dataset.cert);
      document.getElementById("certCode").value = cert.code || "";
      if (document.getElementById("certNo")) document.getElementById("certNo").value = cert.cert_no || "";
      document.getElementById("certLabel").value = cert.label || "";
      document.getElementById("certTitle").value = cert.title || "";
      document.getElementById("certDesc").value = cert.desc || "";
      document.getElementById("certCode").focus();
    });
  });

  document.querySelectorAll(".delete-cert-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm(`Delete certificate ${btn.dataset.code}?`)) return;
      const res = await fetch(`/admin/api/settings/certificates/${encodeURIComponent(btn.dataset.code)}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Certificate deleted.");
        setTimeout(() => window.location.reload(), 500);
      }
    });
  });

  const editProdForm = document.getElementById("adminEditProductForm");
  const editSlugSel = document.getElementById("eSlug");
  function fillEditProductFields(prod) {
    if (!prod || !editProdForm) return;
    document.getElementById("eName").value = prod.name || "";
    document.getElementById("eSeries").value = prod.series_title || "";
    document.getElementById("eMoq").value = prod.moq || "";
    document.getElementById("eCap").value = prod.capacity_text || "";
    document.getElementById("eLead").value = prod.lead_days || 18;
    document.getElementById("ePack").value = prod.packaging || "";
    document.getElementById("eFormats").value = prod.formats || "";
    document.getElementById("eApps").value = prod.applications || "";
    document.getElementById("eDesc").value = prod.description || "";
  }
  if (editSlugSel) {
    editSlugSel.addEventListener("change", () => {
      const opt = editSlugSel.selectedOptions[0];
      if (opt?.dataset.product) fillEditProductFields(JSON.parse(opt.dataset.product));
    });
    const firstOpt = editSlugSel.selectedOptions[0];
    if (firstOpt?.dataset.product) fillEditProductFields(JSON.parse(firstOpt.dataset.product));
  }
  if (editProdForm) {
    editProdForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const res = await fetch("/admin/api/categories/edit", { method: "POST", body: new FormData(editProdForm) });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Update failed", true);
      showToast("Product updated live!");
      setTimeout(() => window.location.reload(), 650);
    });
  }

  document.querySelectorAll(".edit-product-row-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prod = JSON.parse(btn.dataset.product);
      if (editSlugSel) editSlugSel.value = prod.slug;
      fillEditProductFields(prod);
      document.querySelector('[data-admin-tab="edit-product"]')?.click();
    });
  });

  const pwForm = document.getElementById("adminPasswordForm");
  if (pwForm) {
    pwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(pwForm).entries());
      const res = await fetch("/admin/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Password update failed", true);
      pwForm.reset();
      showToast("Admin password updated successfully!");
    });
  }

  const catalogForm = document.getElementById("adminCatalogUploadForm");
  if (catalogForm) {
    catalogForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(catalogForm);
      const res = await fetch("/admin/api/catalog/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Brochure upload failed", true);
      showToast("Company Brochure PDF updated for Catalog Download!");
      setTimeout(() => window.location.reload(), 650);
    });
  }

  document.querySelectorAll(".delete-catdoc-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this uploaded brochure PDF?")) return;
      const res = await fetch(`/admin/api/catalog/${btn.dataset.id}`, { method: "DELETE" });
      if (res.ok) {
        document.getElementById(`catdoc-row-${btn.dataset.id}`)?.remove();
        showToast("Brochure removed.");
      }
    });
  });

  const addCatForm = document.getElementById("adminAddCategoryForm");
  if (addCatForm) {
    addCatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(addCatForm);
      const res = await fetch("/admin/api/categories", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to add category", true);
      showToast(`Added ${data.category.name} successfully!`);
      setTimeout(() => window.location.reload(), 650);
    });
  }

  const catPhotoForm = document.getElementById("adminCatPhotoForm");
  if (catPhotoForm) {
    catPhotoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(catPhotoForm);
      const res = await fetch("/admin/api/categories/photo", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to update category", true);
      showToast("Category photo & specs updated!");
      setTimeout(() => window.location.reload(), 650);
    });
  }

  document.querySelectorAll(".delete-cat-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this product category?")) return;
      const res = await fetch(`/admin/api/categories/${btn.dataset.id}`, { method: "DELETE" });
      if (res.ok) {
        document.getElementById(`cat-row-${btn.dataset.id}`)?.remove();
        showToast("Category removed.");
      }
    });
  });

  const statusMeasureCtx = document.createElement("canvas").getContext("2d");
  function fitStatusSelect(sel) {
    if (!sel) return;
    if (window.CSS && CSS.supports && CSS.supports("field-sizing", "content")) {
      sel.style.width = "auto";
      return;
    }
    if (!statusMeasureCtx) return;
    const text = sel.options[sel.selectedIndex]?.text || sel.value || "";
    const cs = getComputedStyle(sel);
    statusMeasureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const textWidth = Math.ceil(statusMeasureCtx.measureText(text).width);
    sel.style.width = `${textWidth + 28}px`;
  }

  document.querySelectorAll(".dt-local[data-utc-dt]").forEach((el) => {
    const raw = el.dataset.utcDt;
    if (!raw) return;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return;
    const datePart = d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
    const timePart = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: true });
    el.innerHTML = `<strong style="font-size:0.84rem;">${escapeHtml(datePart)}</strong><br /><span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-muted);">${escapeHtml(timePart)}</span>`;
  });

  document.querySelectorAll(".status-pill-select").forEach(fitStatusSelect);
  document.fonts?.ready.then(() => {
    document.querySelectorAll(".status-pill-select").forEach(fitStatusSelect);
  });

  document.querySelectorAll(".quote-status-select").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const wrap = sel.closest(".status-pill-wrap");
      if (wrap) wrap.dataset.status = sel.value;
      fitStatusSelect(sel);
      const res = await fetch(`/admin/api/quotes/${sel.dataset.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: sel.value }),
      });
      if (res.ok) showToast(`Quote status updated to ${sel.value}`);
    });
  });

  function syncInquiryStatusUI(id, newStatus) {
    document.querySelectorAll(`.inquiry-status-select[data-id="${id}"]`).forEach((sel) => {
      sel.value = newStatus;
      const wrap = sel.closest(".status-pill-wrap");
      if (wrap) wrap.dataset.status = newStatus;
      fitStatusSelect(sel);
    });
    document.querySelectorAll(`[data-inq-badge="${id}"]`).forEach((badge) => {
      badge.dataset.status = newStatus;
      const txt = badge.querySelector(".status-text");
      if (txt) txt.textContent = newStatus;
    });
    document.querySelectorAll(`.view-inquiry-btn`).forEach((btn) => {
      try {
        const parsed = JSON.parse(btn.dataset.inquiry || "{}");
        if (parsed._id === id) {
          parsed.status = newStatus;
          btn.dataset.inquiry = JSON.stringify(parsed);
        }
      } catch (_) {}
    });
  }

  async function saveInquiryStatus(id, newStatus) {
    const res = await fetch(`/admin/api/inquiries/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) {
      showToast("Failed to update inquiry status.", true);
      return false;
    }
    syncInquiryStatusUI(id, newStatus);
    showToast(`Inquiry status updated to ${newStatus}`);
    return true;
  }

  document.querySelectorAll(".inquiry-status-select").forEach((sel) => {
    sel.addEventListener("change", () => saveInquiryStatus(sel.dataset.id, sel.value));
  });

  // Inquiry View Modal
  const inqModal = document.getElementById("inquiryViewModal");
  const closeInqBtn = document.getElementById("closeInqModalBtn");
  let activeInqId = null;

  if (closeInqBtn && inqModal) {
    closeInqBtn.addEventListener("click", () => inqModal.classList.remove("open"));
    inqModal.addEventListener("click", (e) => {
      if (e.target === inqModal) inqModal.classList.remove("open");
    });
  }

  function renderPillList(items, cls = "inq-tag") {
    if (!items || !items.length) return `<span style="color:var(--text-muted);">-</span>`;
    return items.map((x) => `<span class="${cls}">${escapeHtml(x)}</span>`).join("");
  }

  function extractNotesFallback(inq) {
    if (inq.notes && String(inq.notes).trim()) return String(inq.notes).trim();
    const raw = String(inq.message || "").trim();
    if (!raw) return "";
    const parts = raw.split(" | ").map((s) => s.trim());
    const notePart = parts.find((p) => p.startsWith("Notes:"));
    if (notePart) return notePart.replace(/^Notes:\s*/, "");
    if (!parts.some((p) => /^(Services|Products|Batch Tier|Packaging):/.test(p))) return raw;
    return "";
  }

  document.querySelectorAll(".view-inquiry-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!inqModal) return;
      const inq = JSON.parse(btn.dataset.inquiry || "{}");
      activeInqId = inq._id;

      document.getElementById("inqModalName").textContent = inq.name || "Client Inquiry";
      document.getElementById("inqModalCompany").textContent = inq.company || "Direct Inquiry";
      const dateStr = inq.created_at ? new Date(inq.created_at).toLocaleString() : "";
      document.getElementById("inqModalDate").textContent = dateStr;

      const stBadge = document.getElementById("inqModalStatusBadge");
      const stText = document.getElementById("inqModalStatusText");
      const status = inq.status === "Closed" ? "Completed" : (inq.status || "New");
      if (stBadge) stBadge.dataset.status = status;
      if (stText) stText.textContent = status;

      document.querySelectorAll("#inqModalStatusPills .modal-status-btn").forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.statusOption === status);
      });

      const phoneClean = String(inq.phone || "").replace(/\D/g, "");
      const waTarget = phoneClean.length === 10 ? `91${phoneClean}` : (phoneClean || "918401822019");
      document.getElementById("inqModalContact").innerHTML = `
        <div><strong>Email:</strong> <a href="mailto:${escapeAttr(inq.email || "")}" style="color:var(--brand-cyan);">${escapeHtml(inq.email || "-")}</a></div>
        <div><strong>Phone / WhatsApp:</strong> ${phoneClean ? `<a href="tel:+${escapeAttr(waTarget)}" style="color:var(--brand-cyan);">${escapeHtml(inq.phone)}</a>` : "Not provided"}</div>
      `;

      const services = (inq.services && inq.services.length)
        ? inq.services
        : (inq.interest ? [inq.interest] : []);
      document.getElementById("inqModalServices").innerHTML = renderPillList(services, "inq-tag");
      document.getElementById("inqModalProducts").innerHTML = renderPillList(inq.selected_products, "inq-tag inq-tag-product");

      const packParts = [];
      if (inq.packaging && inq.packaging.length) packParts.push(`<div><strong>Packaging:</strong> ${escapeHtml(inq.packaging.join(", "))}</div>`);
      if (inq.batch_tier) packParts.push(`<div><strong>Scale:</strong> ${escapeHtml(inq.batch_tier)}</div>`);
      document.getElementById("inqModalPackaging").innerHTML = packParts.length
        ? packParts.join("")
        : `<span style="color:var(--text-muted);">Standard specification</span>`;

      const notesText = extractNotesFallback(inq);
      document.getElementById("inqModalNotes").innerHTML = notesText
        ? escapeHtml(notesText)
        : `<span style="color:var(--text-muted);">No additional notes provided.</span>`;

      const waBtn = document.getElementById("inqModalWaBtn");
      if (waBtn) {
        const waMsg = `Hello ${inq.name || ""}, thank you for contacting TakshAyu Healthcare regarding ${(inq.selected_products || []).join(", ") || inq.interest || "your inquiry"}.`;
        waBtn.href = `https://wa.me/${waTarget}?text=${encodeURIComponent(waMsg)}`;
      }
      const mailBtn = document.getElementById("inqModalEmailBtn");
      if (mailBtn) {
        mailBtn.href = `mailto:${encodeURIComponent(inq.email || "")}?subject=${encodeURIComponent("TakshAyu Healthcare - Inquiry Response")}`;
      }

      inqModal.classList.add("open");
    });
  });

  document.querySelectorAll("#inqModalStatusPills .modal-status-btn").forEach((pill) => {
    pill.addEventListener("click", async () => {
      if (!activeInqId) return;
      const newStatus = pill.dataset.statusOption;
      const ok = await saveInquiryStatus(activeInqId, newStatus);
      if (ok) {
        const stBadge = document.getElementById("inqModalStatusBadge");
        const stText = document.getElementById("inqModalStatusText");
        if (stBadge) stBadge.dataset.status = newStatus;
        if (stText) stText.textContent = newStatus;
        document.querySelectorAll("#inqModalStatusPills .modal-status-btn").forEach((p) => {
          p.classList.toggle("active", p.dataset.statusOption === newStatus);
        });
      }
    });
  });

  async function deleteInquiryById(id) {
    if (!id || !confirm("Delete this B2B inquiry permanently?")) return;
    const res = await fetch(`/admin/api/inquiries/${id}`, { method: "DELETE" });
    if (!res.ok) return showToast("Could not delete inquiry.", true);
    document.querySelectorAll(`[data-inq-row="${id}"]`).forEach((row) => row.remove());
    const countEl = document.getElementById("inquiriesTotalCount");
    if (countEl) {
      const next = Math.max(0, Number(countEl.textContent || 0) - 1);
      countEl.textContent = String(next);
    }
    if (activeInqId === id && inqModal) {
      inqModal.classList.remove("open");
      activeInqId = null;
    }
    showToast("Inquiry deleted.");
  }

  document.querySelectorAll(".delete-inquiry-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteInquiryById(btn.dataset.id));
  });

  const delInqBtn = document.getElementById("inqModalDeleteBtn");
  if (delInqBtn) {
    delInqBtn.addEventListener("click", () => deleteInquiryById(activeInqId));
  }
}

async function checkDbHealth() {
  const badge = document.getElementById("dbStatusBadge");
  if (!badge) return;
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    if (res.ok && data.status === "online") {
      badge.textContent = `● Plant Active (${data.categories_count} Product Lines)`;
    }
  } catch (_) {
    badge.textContent = "● Offline Mode";
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}
