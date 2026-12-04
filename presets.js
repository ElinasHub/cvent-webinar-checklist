/* Per-webinar-type campaign, promo, and moderator presets.
   Moderator lists are never shipped with a value. Defaults below are patterns only. */
(function (root) {
  const TYPES = ["CDI Innovation", "Quality", "Spanish", "Italian", "Other"];
  const PRESET_TYPES = ["CDI Innovation", "Quality", "Spanish", "Italian"];
  const PROMO_ROWS = [
    { key: "email1", label: "Email 1" },
    { key: "email2", label: "Email 2" },
    { key: "email3", label: "Email 3" },
  ];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MONS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const APOSTROPHE = "\u2019";

  function emailPatterns(kind) {
    return [
      {
        key: "email1",
        label: "Email 1",
        subject: "Register today | {Month} {YYYY} Solventum " + kind + " webinar",
        preview: "Reserve your spot for our upcoming Solventum " + kind + " webinar in {Month} {YYYY}.",
      },
      {
        key: "email2",
        label: "Email 2",
        subject: "Don" + APOSTROPHE + "t forget to register for our upcoming Solventum " + kind + " webinar",
        preview: "Reserve your spot for our upcoming Solventum " + kind + " webinar in {Month} {YYYY}.",
      },
      { key: "email3", label: "Email 3", subject: "", preview: "" },
    ];
  }

  function emptyEmails() {
    return PROMO_ROWS.map(function (row) {
      return { key: row.key, label: row.label, subject: "", preview: "" };
    });
  }

  const DEFAULT_PATTERNS = {
    "CDI Innovation": {
      templateName: "HIS Webinar Template USA CDI",
      sfdcName: "HIS-CDI_Innovation_Webinar-US-{YYYY}_{MM}-C",
      eloquaName: "HIS-{YYYY}{MM}-us_en_{Mon}{YYYY} CDI Innovation Webinar",
      emails: emailPatterns("CDI Innovation"),
    },
    Quality: {
      templateName: "HIS Webinar Template USA Quality",
      sfdcName: "",
      eloquaName: "HIS-{YYYY}{MM}-us_en_{Mon}{YYYY} Quality Webinar",
      emails: emailPatterns("Quality"),
    },
    Spanish: {
      templateName: "HIS Webinar Template EMEA",
      sfdcName: "",
      eloquaName: "",
      emails: emptyEmails(),
    },
    Italian: {
      templateName: "HIS Webinar Template EMEA",
      sfdcName: "",
      eloquaName: "",
      emails: emptyEmails(),
    },
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function defaultLibrary() {
    const patterns = {};
    const moderators = {};
    PRESET_TYPES.forEach(function (type) {
      patterns[type] = clone(DEFAULT_PATTERNS[type]);
      moderators[type] = [];
    });
    return { version: 1, patterns: patterns, moderators: moderators };
  }

  function cleanModerator(raw) {
    if (!raw || typeof raw !== "object") return null;
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    const email = typeof raw.email === "string" ? raw.email.trim() : "";
    if (!name && !email) return null;
    return { name: name, email: email };
  }

  function normalizeLibrary(raw) {
    const library = defaultLibrary();
    if (!raw || typeof raw !== "object") return library;
    PRESET_TYPES.forEach(function (type) {
      const src = raw.patterns && raw.patterns[type];
      if (src && typeof src === "object") {
        if (typeof src.templateName === "string") library.patterns[type].templateName = src.templateName;
        if (typeof src.sfdcName === "string") library.patterns[type].sfdcName = src.sfdcName;
        if (typeof src.eloquaName === "string") library.patterns[type].eloquaName = src.eloquaName;
        if (Array.isArray(src.emails)) {
          src.emails.forEach(function (email, index) {
            const dest = library.patterns[type].emails[index];
            if (!dest || !email || typeof email !== "object") return;
            if (typeof email.subject === "string") dest.subject = email.subject;
            if (typeof email.preview === "string") dest.preview = email.preview;
          });
        }
      }
      const mods = raw.moderators && raw.moderators[type];
      if (Array.isArray(mods)) {
        library.moderators[type] = mods.map(cleanModerator).filter(Boolean);
      }
    });
    return library;
  }

  function dateParts(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const year = Number(iso.slice(0, 4));
    const month = Number(iso.slice(5, 7));
    const day = Number(iso.slice(8, 10));
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    if (month < 1 || month > 12) return null;
    return {
      YYYY: String(year),
      MM: String(month).padStart(2, "0"),
      Mon: MONS[month - 1],
      Month: MONTHS[month - 1],
    };
  }

  function fillTokens(pattern, parts) {
    if (!pattern || !parts) return "";
    return String(pattern)
      .replace(/\{Month\}/g, parts.Month)
      .replace(/\{YYYY\}/g, parts.YYYY)
      .replace(/\{MM\}/g, parts.MM)
      .replace(/\{Mon\}/g, parts.Mon);
  }

  function slot(value, origin) {
    return { value: value || "", origin: origin || "empty" };
  }

  function emptyPromo(key, label) {
    return {
      key: key,
      label: label,
      sendDate: "",
      subject: "",
      preview: "",
      sendOrigin: "empty",
      subjectOrigin: "empty",
      previewOrigin: "empty",
    };
  }

  function emptyGenerated() {
    return {
      sfdcName: slot("", "empty"),
      eloquaName: slot("", "empty"),
      sfdcId: slot("", "empty"),
      templateName: slot("", "empty"),
      promos: PROMO_ROWS.map(function (row) { return emptyPromo(row.key, row.label); }),
      moderators: [],
      moderatorsTouched: false,
      briefModerators: [],
    };
  }

  function locked(origin) {
    return origin === "edited" || origin === "brief";
  }

  function resolveText(current, pattern, parts, briefValue, briefReal) {
    const slot = current || { value: "", origin: "empty" };
    if (locked(slot.origin)) return slot;
    if (briefReal) return { value: briefValue, origin: "brief" };
    if (pattern && parts) return { value: fillTokens(pattern, parts), origin: "preset" };
    return { value: "", origin: "empty" };
  }

  function resolveTemplate(current, pattern, parts) {
    const slot = current || { value: "", origin: "empty" };
    if (locked(slot.origin)) return slot;
    if (!pattern) return { value: "", origin: "empty" };
    if (/\{(?:YYYY|MM|Month|Mon)\}/.test(pattern) && !parts) return { value: "", origin: "empty" };
    return { value: fillTokens(pattern, parts || { YYYY: "", MM: "", Mon: "", Month: "" }), origin: "preset" };
  }

  function templateLines(library, category) {
    const patterns = library.patterns;
    const italian = patterns.Italian.templateName;
    const spanish = patterns.Spanish.templateName;
    const shared = italian === spanish;
    const all = [
      { label: "Quality", name: patterns.Quality.templateName },
      { label: "CDI Innovation", name: patterns["CDI Innovation"].templateName },
    ];
    if (shared) all.push({ label: "Italian and Spanish", name: italian });
    else {
      all.push({ label: "Italian", name: italian });
      all.push({ label: "Spanish", name: spanish });
    }
    if (!category) return { mode: "all", lines: all };
    if (category === "Other" || !patterns[category]) {
      return { mode: "planner", text: "Choose the template with the planner" };
    }
    return { mode: "one", label: category, name: patterns[category].templateName };
  }

  function resolvePlain(current, briefValue, briefReal) {
    const slot = current || { value: "", origin: "empty" };
    if (locked(slot.origin)) return slot;
    if (briefReal) return { value: briefValue, origin: "brief" };
    return { value: "", origin: "empty" };
  }

  function moderatorId(mod) {
    return "mod-" + String(mod.email || mod.name || "").trim().toLowerCase();
  }

  function applyGenerated(webinar, library, facts, options) {
    const opts = options || {};
    const generated = webinar.generated || emptyGenerated();
    webinar.generated = generated;
    const category = webinar.settings && webinar.settings.category;
    const pattern = category && library.patterns[category] ? library.patterns[category] : null;
    const parts = dateParts(webinar.fields && webinar.fields.eventDate);
    const brief = facts || {};
    const sfdc = brief.sfdcName || {};
    const eloqua = brief.eloquaName || {};
    const sfdcId = brief.sfdcId || {};
    generated.sfdcName = resolveText(generated.sfdcName, pattern && pattern.sfdcName, parts, sfdc.value || "", !!sfdc.real);
    generated.eloquaName = resolveText(generated.eloquaName, pattern && pattern.eloquaName, parts, eloqua.value || "", !!eloqua.real);
    generated.sfdcId = resolvePlain(generated.sfdcId, sfdcId.value || "", !!sfdcId.real);
    generated.templateName = resolveTemplate(
      generated.templateName,
      pattern && pattern.templateName,
      parts
    );

    const promoFacts = Array.isArray(brief.promos) ? brief.promos : [];
    generated.promos = PROMO_ROWS.map(function (row, index) {
      const key = row.key;
      const label = row.label;
      const current = (generated.promos || []).filter(function (row) { return row.key === key; })[0] || emptyPromo(key, label);
      const fact = promoFacts[index] || {};
      const emailPattern = pattern && pattern.emails && pattern.emails[index] ? pattern.emails[index] : null;
      const send = resolvePlain(
        { value: current.sendDate, origin: current.sendOrigin },
        fact.sendDate || "",
        !!fact.sendReal
      );
      const subject = resolveText(
        { value: current.subject, origin: current.subjectOrigin },
        emailPattern && emailPattern.subject,
        parts,
        fact.subject || "",
        !!fact.subjectReal
      );
      const preview = resolveText(
        { value: current.preview, origin: current.previewOrigin },
        emailPattern && emailPattern.preview,
        parts,
        fact.preview || "",
        !!fact.previewReal
      );
      return {
        key: key,
        label: label,
        sendDate: send.value,
        subject: subject.value,
        preview: preview.value,
        sendOrigin: send.origin,
        subjectOrigin: subject.origin,
        previewOrigin: preview.origin,
      };
    });

    if (Array.isArray(brief.moderators)) generated.briefModerators = brief.moderators;
    if (opts.refreshModerators && !generated.moderatorsTouched) {
      const rows = [];
      (generated.briefModerators || []).forEach(function (mod) {
        const clean = cleanModerator(mod);
        if (!clean) return;
        rows.push({
          id: moderatorId(clean),
          name: clean.name,
          email: clean.email,
          included: true,
          origin: "brief",
        });
      });
      const preset = category && library.moderators[category] ? library.moderators[category] : [];
      preset.forEach(function (mod) {
        const clean = cleanModerator(mod);
        if (!clean) return;
        const id = moderatorId(clean);
        if (rows.some(function (row) { return row.id === id; })) return;
        rows.push({ id: id, name: clean.name, email: clean.email, included: true, origin: "preset" });
      });
      generated.moderators = rows;
    }
    return generated;
  }

  function resetField(webinar, library, key) {
    const generated = webinar.generated || emptyGenerated();
    webinar.generated = generated;
    if (!generated[key]) return generated;
    generated[key].origin = "empty";
    applyGenerated(webinar, library, null, {});
    return generated;
  }

  function resetPromo(webinar, library, key, part) {
    const generated = webinar.generated || emptyGenerated();
    webinar.generated = generated;
    const row = (generated.promos || []).filter(function (item) { return item.key === key; })[0];
    if (!row) return generated;
    if (part === "subject") row.subjectOrigin = "empty";
    if (part === "preview") row.previewOrigin = "empty";
    if (part === "sendDate") row.sendOrigin = "empty";
    applyGenerated(webinar, library, null, {});
    return generated;
  }

  root.WebinarPresets = {
    TYPES: TYPES,
    PRESET_TYPES: PRESET_TYPES,
    templateLines: templateLines,
    DEFAULT_PATTERNS: DEFAULT_PATTERNS,
    defaultLibrary: defaultLibrary,
    normalizeLibrary: normalizeLibrary,
    dateParts: dateParts,
    fillTokens: fillTokens,
    emptyGenerated: emptyGenerated,
    applyGenerated: applyGenerated,
    resetField: resetField,
    resetPromo: resetPromo,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
