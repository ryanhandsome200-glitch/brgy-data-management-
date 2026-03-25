/* Standalone Brgy Data Management - Profile Editor + PDF Export */

(function () {
  const STORAGE_KEY = "brgy_profile_v1";
  const AUTOSAVE_DEBOUNCE_MS = 400;

  const FEATURES = [
    "Barangay Profile editor with grouped sections",
    "Autosave to your browser (localStorage)",
    "Live preview of the barangay profile",
    "Export Barangay Profile as PDF",
    "Export/Import your data as JSON (backup/restore)",
    "Export a PDF listing the app features & how to use it",
  ];

  const SECTIONS = [
    {
      id: "basic",
      title: "Barangay Basic Information",
      fields: [
        { key: "barangayName", label: "Barangay Name", type: "text" },
        { key: "cityMunicipality", label: "City/Municipality", type: "text" },
        { key: "province", label: "Province", type: "text" },
        { key: "region", label: "Region", type: "text" },
        { key: "barangayCode", label: "Barangay Code (optional)", type: "text" },
        { key: "address", label: "Barangay Address / Notes", type: "textarea" },
      ],
    },
    {
      id: "demographics",
      title: "Demographics & Population",
      fields: [
        { key: "populationTotal", label: "Total Population", type: "number" },
        { key: "householdsTotal", label: "Total Households", type: "number" },
        { key: "malePopulation", label: "Male Population", type: "number" },
        { key: "femalePopulation", label: "Female Population", type: "number" },
        { key: "votersRegistered", label: "Registered Voters", type: "number" },
        { key: "populationBrief", label: "Population Notes", type: "textarea" },
      ],
    },
    {
      id: "economy",
      title: "Economy & Livelihood",
      fields: [
        { key: "landAreaSqKm", label: "Land Area (sq km)", type: "number" },
        { key: "majorLivelihood", label: "Major Livelihood / Industries", type: "textarea" },
        { key: "topAgriculturalCrops", label: "Top Agricultural Crops", type: "textarea" },
        { key: "employmentNotes", label: "Employment/Income Notes", type: "textarea" },
      ],
    },
    {
      id: "infrastructure",
      title: "Infrastructure & Utilities",
      fields: [
        { key: "waterSource", label: "Water Source", type: "textarea" },
        { key: "powerSupply", label: "Power Supply", type: "textarea" },
        { key: "telecomConnectivity", label: "Telecommunications Connectivity", type: "textarea" },
        { key: "roadAccess", label: "Road Access / Transport", type: "textarea" },
        { key: "publicFacilities", label: "Public Facilities (list/notes)", type: "textarea" },
      ],
    },
    {
      id: "social",
      title: "Social Services",
      fields: [
        { key: "healthServices", label: "Health Services", type: "textarea" },
        { key: "educationFacilities", label: "Education Facilities", type: "textarea" },
        { key: "socialWelfarePrograms", label: "Social Welfare Programs", type: "textarea" },
        { key: "safetyDisasterPreparedness", label: "Safety/Disaster Preparedness", type: "textarea" },
      ],
    },
    {
      id: "governance",
      title: "Governance & Contacts",
      fields: [
        { key: "punongBarangay", label: "Punong Barangay (optional)", type: "text" },
        { key: "contactNumber", label: "Contact Number (optional)", type: "text" },
        { key: "email", label: "Email (optional)", type: "text" },
        { key: "facebookPage", label: "Facebook Page/Link (optional)", type: "text" },
        { key: "additionalNotes", label: "Additional Notes", type: "textarea" },
      ],
    },
  ];

  const DEFAULT_DATA = {
    updatedAt: new Date().toISOString(),
    barangayName: "Sample Barangay",
    cityMunicipality: "Sample City/Municipality",
    province: "Sample Province",
    region: "Sample Region",
    barangayCode: "",
    address: "Sitio/Area notes, contact address, and other relevant info.",
    populationTotal: 0,
    householdsTotal: 0,
    malePopulation: 0,
    femalePopulation: 0,
    votersRegistered: 0,
    populationBrief: "",
    landAreaSqKm: 0,
    majorLivelihood: "",
    topAgriculturalCrops: "",
    employmentNotes: "",
    waterSource: "",
    powerSupply: "",
    telecomConnectivity: "",
    roadAccess: "",
    publicFacilities: "",
    healthServices: "",
    educationFacilities: "",
    socialWelfarePrograms: "",
    safetyDisasterPreparedness: "",
    punongBarangay: "",
    contactNumber: "",
    email: "",
    facebookPage: "",
    additionalNotes: "",
  };

  const state = {
    data: loadData(),
    autosaveTimer: null,
  };

  const $ = (id) => document.getElementById(id);

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_DATA };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_DATA, ...parsed };
    } catch {
      return { ...DEFAULT_DATA };
    }
  }

  function saveDataDebounced() {
    if (state.autosaveTimer) clearTimeout(state.autosaveTimer);
    state.autosaveTimer = setTimeout(() => {
      saveDataNow();
    }, AUTOSAVE_DEBOUNCE_MS);
  }

  function saveDataNow() {
    state.data.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    setSaveStatus("Saved (local).");
    // Avoid re-rendering the form while the user is typing.
    // Only update the summary/preview areas.
    renderSummary();
    renderPreview();
  }

  function setSaveStatus(text) {
    const el = $("save-status");
    if (el) el.textContent = text;
  }

  function renderAll() {
    renderForm();
    renderSummary();
    renderPreview();
    renderFeatures();
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function getFieldValue(key) {
    const v = state.data[key];
    if (v === null || v === undefined) return "";
    return v;
  }

  function renderForm() {
    const form = $("form");
    if (!form) return;
    form.innerHTML = "";

    for (const section of SECTIONS) {
      const sectionEl = document.createElement("div");
      sectionEl.className = "section";

      const title = document.createElement("h3");
      title.className = "section__title";
      title.textContent = section.title;
      sectionEl.appendChild(title);

      const fieldGrid = document.createElement("div");
      fieldGrid.className = "field-grid";

      for (const field of section.fields) {
        const wrap = document.createElement("div");
        wrap.className = "field";

        const label = document.createElement("div");
        label.className = "label";
        label.textContent = field.label;
        wrap.appendChild(label);

        const id = `field-${section.id}-${field.key}`;

        let inputEl;
        if (field.type === "textarea") {
          inputEl = document.createElement("textarea");
          inputEl.rows = 5;
        } else if (field.type === "number") {
          inputEl = document.createElement("input");
          inputEl.type = "number";
          inputEl.step = "any";
        } else {
          inputEl = document.createElement("input");
          inputEl.type = "text";
        }

        inputEl.id = id;
        inputEl.value = getFieldValue(field.key);
        inputEl.addEventListener("input", () => {
          const nextValue =
            field.type === "number"
              ? parseNumberOrEmpty(inputEl.value)
              : inputEl.value;
          state.data[field.key] = nextValue;
          setSaveStatus("Editing…");
          saveDataDebounced();
        });

        wrap.appendChild(inputEl);
        fieldGrid.appendChild(wrap);
      }

      // Full-width textarea fields will still behave nicely; we keep it simple here.
      sectionEl.appendChild(fieldGrid);
      form.appendChild(sectionEl);
    }
  }

  function parseNumberOrEmpty(v) {
    const trimmed = String(v).trim();
    if (!trimmed) return "";
    const n = Number(trimmed);
    if (Number.isNaN(n)) return "";
    return n;
  }

  function renderSummary() {
    const summary = $("summary");
    if (!summary) return;

    const items = [
      { k: "Barangay", v: state.data.barangayName },
      { k: "Location", v: [state.data.cityMunicipality, state.data.province].filter(Boolean).join(", ") },
      { k: "Population", v: state.data.populationTotal !== "" ? String(state.data.populationTotal) : "—" },
      { k: "Households", v: state.data.householdsTotal !== "" ? String(state.data.householdsTotal) : "—" },
      { k: "Land Area", v: state.data.landAreaSqKm !== "" ? `${state.data.landAreaSqKm} sq km` : "—" },
      { k: "Last Updated", v: formatDate(state.data.updatedAt) },
    ];

    summary.innerHTML = items
      .map(
        (it) => `
          <div class="summary__item">
            <div class="summary__k">${escapeHtml(it.k)}</div>
            <div class="summary__v">${escapeHtml(it.v || "—")}</div>
          </div>
        `
      )
      .join("");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "—";
      return d.toLocaleString();
    } catch {
      return "—";
    }
  }

  function renderPreview() {
    const preview = $("preview");
    if (!preview) return;

    const blocks = [];
    blocks.push(`
      <div class="preview__block">
        <h3>Barangay Profile</h3>
        <div class="preview__line">
          <div class="k">Barangay</div>
          <div class="v">${escapeHtml(state.data.barangayName || "—")}</div>
        </div>
        <div class="preview__line">
          <div class="k">Location</div>
          <div class="v">${escapeHtml(
            [state.data.cityMunicipality, state.data.province].filter(Boolean).join(", ") || "—"
          )}</div>
        </div>
        <div class="preview__line">
          <div class="k">Region</div>
          <div class="v">${escapeHtml(state.data.region || "—")}</div>
        </div>
      </div>
    `);

    for (const section of SECTIONS) {
      const lines = section.fields
        .map((field) => {
          const val = getFieldValue(field.key);
          const text = typeof val === "string" ? val.trim() : val;
          const display =
            text === "" || text === null || text === undefined ? "—" : String(text);
          return `
            <div class="preview__line">
              <div class="k">${escapeHtml(field.label)}</div>
              <div class="v">${escapeHtml(display)}</div>
            </div>
          `;
        })
        .join("");

      blocks.push(`
        <div class="preview__block">
          <h3>${escapeHtml(section.title)}</h3>
          ${lines}
        </div>
      `);
    }

    preview.innerHTML = blocks.join("");
  }

  function renderFeatures() {
    const el = $("features");
    if (!el) return;
    el.innerHTML = `<ul>${FEATURES.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`;
  }

  function downloadBlob(filename, mimeType, content) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function exportJson() {
    const filename = `${sanitizeFilename(
      state.data.barangayName || "brgy"
    )}_profile_${new Date().toISOString().slice(0, 10)}.json`;
    downloadBlob(filename, "application/json", JSON.stringify(state.data, null, 2));
  }

  function sanitizeFilename(name) {
    return String(name)
      .trim()
      .replace(/[<>:"/\\|?*]+/g, "-")
      .replaceAll(/\s+/g, "_");
  }

  function importJsonFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state.data = { ...DEFAULT_DATA, ...parsed };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
          setSaveStatus("Imported JSON successfully.");
          renderAll();
          resolve(true);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  function drawTextBlock(doc, textLines, x, y, maxWidth, lineHeight) {
    let yy = y;
    for (const line of textLines) {
      if (yy > doc.internal.pageSize.getHeight() - 18) {
        doc.addPage();
        yy = 14;
      }
      doc.text(line, x, yy, { maxWidth });
      yy += lineHeight;
    }
    return yy;
  }

  function wrapForPdf(doc, text, maxWidthPt) {
    if (!text) return [""];
    return doc.splitTextToSize(String(text), maxWidthPt);
  }

  function exportProfilePdf() {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      alert("PDF library not loaded. Please try again.");
      return;
    }

    const doc = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();

    const title = "Barangay Profile Report";
    const barangay = state.data.barangayName || "";
    const subtitle = [state.data.cityMunicipality, state.data.province]
      .filter(Boolean)
      .join(", ");
    const preparedAt = formatDate(state.data.updatedAt);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, 28);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    if (barangay) doc.text(`Barangay: ${barangay}`, 14, 42);
    if (subtitle) doc.text(`Location: ${subtitle}`, 14, 56);
    if (preparedAt && preparedAt !== "—") doc.text(`Last updated: ${preparedAt}`, 14, 70);

    let y = 88;
    const x = 14;
    const maxWidth = pageWidth - 28;
    const lineHeight = 14;

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Profile Details", x, y);
    y += 18;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    for (const section of SECTIONS) {
      if (y > doc.internal.pageSize.getHeight() - 70) {
        doc.addPage();
        y = 14;
      }

      doc.setFont("helvetica", "bold");
      doc.text(section.title, x, y);
      y += 14;
      doc.setFont("helvetica", "normal");

      for (const field of section.fields) {
        const rawVal = getFieldValue(field.key);
        const valText =
          rawVal === "" || rawVal === null || rawVal === undefined ? "—" : String(rawVal).trim();
        if (valText === "—") continue;

        const labelLine = `${field.label}: `;
        const labelWidth = doc.getTextWidth(labelLine);
        const indent = labelWidth + 4;

        const wrapped = wrapForPdf(doc, valText, maxWidth - 0);
        // First line includes label
        const first = wrapped.shift() || "";
        doc.text(`${labelLine}${first}`, x, y, { maxWidth });
        y += lineHeight;
        // Remaining lines align to label start
        for (const line of wrapped) {
          if (y > doc.internal.pageSize.getHeight() - 18) {
            doc.addPage();
            y = 14;
          }
          doc.text(line, x + 0 + indent, y, { maxWidth: maxWidth - indent });
          y += lineHeight;
        }

        // Extra spacing between fields
        y += 2;
        if (y > doc.internal.pageSize.getHeight() - 50) {
          doc.addPage();
          y = 14;
          doc.setFont("helvetica", "normal");
        }
      }
    }

    const filename = `${sanitizeFilename(barangay || "brgy")}_profile_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
  }

  function exportFeaturesPdf() {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      alert("PDF library not loaded. Please try again.");
      return;
    }

    const doc = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const x = 14;
    const maxWidth = pageWidth - 28;
    const lineHeight = 14;

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("App Features & Functionalities", x, 28);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `This standalone web app stores your barangay profile data in your browser and can export it to PDF.`,
      x,
      44,
      { maxWidth }
    );

    let y = 66;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Features", x, y);
    y += 18;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const lines = FEATURES.flatMap((f) => {
      // Split each feature into wrapped lines
      const wrapped = wrapForPdf(doc, `• ${f}`, maxWidth);
      return wrapped.length ? wrapped : ["•"];
    });
    // Draw with manual paging
    drawTextBlock(doc, lines, x, y, maxWidth, lineHeight);

    y = y + lines.length * lineHeight;
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      y = 14;
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("How to Use", x, y);
    y += 18;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const howTo = [
      "1) Fill in the barangay profile fields in “Profile Editor”.",
      "2) Changes are autosaved to your browser.",
      "3) Click “Export Profile PDF” to generate a barangay profile report.",
      "4) Use “Import/Export” to back up your data as JSON.",
    ];
    const howToLines = howTo.flatMap((line) => wrapForPdf(doc, line, maxWidth));
    drawTextBlock(doc, howToLines, x, y, maxWidth, lineHeight);

    const filename = `brgy_app_features_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
  }

  function setup() {
    // Nav buttons
    const navButtons = Array.from(document.querySelectorAll(".nav-btn"));
    const panes = Array.from(document.querySelectorAll("[data-view-pane]"));

    for (const btn of navButtons) {
      btn.addEventListener("click", () => {
        navButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        const view = btn.getAttribute("data-view");
        for (const pane of panes) {
          const isActive = pane.getAttribute("data-view-pane") === view;
          pane.classList.toggle("is-active", isActive);
        }
      });
    }

    // Buttons
    $("btn-generate-profile-pdf")?.addEventListener("click", exportProfilePdf);
    $("btn-generate-profile-pdf-2")?.addEventListener("click", exportProfilePdf);
    $("btn-generate-features-pdf")?.addEventListener("click", exportFeaturesPdf);
    $("btn-export-json")?.addEventListener("click", exportJson);

    $("btn-import-json")?.addEventListener("click", async () => {
      const fileInput = $("file-import-json");
      const file = fileInput?.files?.[0];
      if (!file) {
        alert("Please select a JSON file first.");
        return;
      }
      try {
        await importJsonFromFile(file);
      } catch {
        alert("Import failed. Please ensure the JSON file matches the expected format.");
      }
    });

    $("btn-reset-sample")?.addEventListener("click", () => {
      if (!confirm("Reset to sample data? This overwrites your current saved profile.")) return;
      state.data = { ...DEFAULT_DATA, updatedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      setSaveStatus("Sample data restored.");
      renderAll();
    });
  }

  // Initial render
  setup();
  renderAll();
  setSaveStatus("Ready. Autosaving in your browser.");
})();

