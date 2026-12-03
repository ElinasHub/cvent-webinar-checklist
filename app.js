/* Cvent Webinar Checklist. State stays in localStorage. No network calls. */
(function () {
  const STORAGE_KEY = "cvent-webinar-checklist.v1";
  const PREFS_KEY = "cvent-webinar-checklist.prefs";
  const checklist = window.CHECKLIST;
  const schedule = window.ChecklistSchedule;
  const app = document.getElementById("app");

  if (!checklist || !schedule || !app) {
    if (app) app.textContent = "Checklist files did not load.";
    return;
  }

  const ITEM_BY_ID = new Map();
  checklist.sections.forEach(function (section) {
    section.groups.forEach(function (group) {
      group.items.forEach(function (item) {
        ITEM_BY_ID.set(item.id, item);
      });
    });
  });

  const state = loadState();
  const prefs = loadPrefs();
  let confirmResolver = null;
  let returnFocus = null;
  let muteForm = false;

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "w-" + Date.now().toString(36) + "-" + Math.random().toString(16).slice(2);
  }

  function blankWebinar() {
    const now = new Date().toISOString();
    return {
      id: newId(),
      archived: false,
      createdAt: now,
      updatedAt: now,
      fields: {
        name: "",
        eventDate: "",
        cventEvent: "",
        marketingOwner: "",
        eventCode: "",
        landingPage: "",
      },
      checks: {},
      notes: {},
      decisions: {},
    };
  }

  function stringField(value) {
    return typeof value === "string" ? value : "";
  }

  function boolMap(value) {
    const out = {};
    if (!value || typeof value !== "object") return out;
    Object.keys(value).forEach(function (key) {
      if (value[key] === true) out[key] = true;
    });
    return out;
  }

  function stringMap(value) {
    const out = {};
    if (!value || typeof value !== "object") return out;
    Object.keys(value).forEach(function (key) {
      if (typeof value[key] === "string" && value[key]) out[key] = value[key];
    });
    return out;
  }

  function normalizeWebinar(raw) {
    if (!raw || typeof raw.id !== "string") return null;
    const fields = raw.fields && typeof raw.fields === "object" ? raw.fields : {};
    const now = new Date().toISOString();
    return {
      id: raw.id,
      archived: raw.archived === true,
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
      fields: {
        name: stringField(fields.name),
        eventDate: stringField(fields.eventDate),
        cventEvent: stringField(fields.cventEvent),
        marketingOwner: stringField(fields.marketingOwner),
        eventCode: stringField(fields.eventCode),
        landingPage: stringField(fields.landingPage),
      },
      checks: boolMap(raw.checks),
      notes: stringMap(raw.notes),
      decisions: stringMap(raw.decisions),
    };
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && Array.isArray(raw.webinars)) {
        const webinars = raw.webinars.map(normalizeWebinar).filter(Boolean);
        if (webinars.length) {
          const activeId = webinars.some(function (webinar) {
            return webinar.id === raw.activeId;
          })
            ? raw.activeId
            : webinars[0].id;
          return { activeId: activeId, webinars: webinars };
        }
      }
    } catch (error) {
      /* Ignore a damaged local copy and start fresh. */
    }
    const first = blankWebinar();
    return { activeId: first.id, webinars: [first] };
  }

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      const owner = raw && (raw.owner === "elina" || raw.owner === "lisa") ? raw.owner : "all";
      return { owner: owner, hideCompleted: !!(raw && raw.hideCompleted) };
    } catch (error) {
      return { owner: "all", hideCompleted: false };
    }
  }

  function save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, activeId: state.activeId, webinars: state.webinars })
    );
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }

  function current() {
    return (
      state.webinars.find(function (webinar) {
        return webinar.id === state.activeId;
      }) || state.webinars[0]
    );
  }

  function touch(webinar) {
    (webinar || current()).updatedAt = new Date().toISOString();
  }

  function displayName(webinar) {
    const name = webinar.fields.name.trim();
    return name || "Untitled webinar";
  }

  function h(tag, props) {
    const node = document.createElement(tag);
    const children = Array.prototype.slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (key) {
      const value = props[key];
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = String(value);
      else if (key === "htmlFor") node.htmlFor = value;
      else node.setAttribute(key, value === true ? "" : String(value));
    });
    children.flat().forEach(function (child) {
      if (child == null || child === false) return;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function sectionLeaves(section, respectFilter) {
    const leaves = [];
    section.groups.forEach(function (group) {
      if (respectFilter && !ownerMatches(group.owner)) return;
      group.items.forEach(function (item) {
        if (item.subs && item.subs.length) leaves.push.apply(leaves, item.subs);
        else leaves.push(item);
      });
    });
    return leaves;
  }

  function sectionStats(section, webinar, respectFilter) {
    const leaves = sectionLeaves(section, respectFilter);
    const done = leaves.filter(function (leaf) {
      return webinar.checks[leaf.id] === true;
    }).length;
    return { done: done, total: leaves.length };
  }

  function overallStats(webinar) {
    return checklist.sections.reduce(
      function (sum, section) {
        const stats = sectionStats(section, webinar);
        sum.done += stats.done;
        sum.total += stats.total;
        return sum;
      },
      { done: 0, total: 0 }
    );
  }

  function percent(done, total) {
    if (!total) return 0;
    return Math.round((done / total) * 100);
  }

  function ownerMatches(owner) {
    if (prefs.owner === "all") return true;
    const name = owner.toLowerCase();
    if (prefs.owner === "elina") return name.indexOf("elina") !== -1;
    if (prefs.owner === "lisa") return name.indexOf("lisa") !== -1;
    return true;
  }

  function ownerClass(owner) {
    if (owner === "Elina and Lisa") return "owner owner-both";
    if (owner === "Lisa") return "owner owner-lisa";
    return "owner owner-elina";
  }

  function shortTitle(title) {
    const colon = title.indexOf(":");
    return colon === -1 ? title : title.slice(0, colon);
  }

  function itemPlain(item) {
    if (!item.subs || !item.subs.length) return item.text;
    return item.text + " " + item.subs.map(function (sub) { return sub.text; }).join("; ");
  }

  function httpUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") return url.href;
    } catch (error) {
      return "";
    }
    return "";
  }

  function sourceLink(source) {
    return h("a", {
      class: "source-link",
      href: source.url,
      target: "_blank",
      rel: "noopener noreferrer",
      title: source.label,
      "aria-label": "Source: " + source.label + " (opens in a new tab)",
    }, "Source");
  }

  function setProgress(bar, fill, done, total, label) {
    const pct = percent(done, total);
    bar.setAttribute("aria-valuenow", String(pct));
    bar.setAttribute("aria-valuetext", done + " of " + total);
    bar.setAttribute("aria-label", label);
    fill.style.width = pct + "%";
  }

  function targetParts(section, webinar, complete) {
    const date = schedule.targetDate(section.schedule, webinar.fields.eventDate);
    const label = section.schedule.label;
    if (!date) {
      return { overdue: false, nodes: ["Add an event date · " + label] };
    }
    const iso = schedule.formatISODate(date);
    const formatted = schedule.formatLong(date);
    const when = h("time", { datetime: iso, text: formatted });
    const cmp = date.getTime() - schedule.today().getTime();
    if (complete) {
      return { overdue: false, nodes: ["Complete · due ", when, " · " + label] };
    }
    if (cmp < 0) {
      return {
        overdue: true,
        nodes: [h("strong", { class: "overdue-flag", text: "Overdue" }), " · was due ", when, " · " + label],
      };
    }
    if (cmp === 0) return { overdue: false, nodes: ["Due today · ", when, " · " + label] };
    return { overdue: false, nodes: ["Due ", when, " · " + label] };
  }

  function nextTargetText(webinar) {
    if (!schedule.parseISODate(webinar.fields.eventDate)) {
      return "Add an event date to calculate section target dates.";
    }
    const open = checklist.sections
      .map(function (section) {
        const stats = sectionStats(section, webinar);
        return {
          section: section,
          date: schedule.targetDate(section.schedule, webinar.fields.eventDate),
          complete: stats.done === stats.total,
        };
      })
      .filter(function (row) {
        return row.date && !row.complete;
      })
      .sort(function (a, b) {
        return a.date.getTime() - b.date.getTime();
      });
    if (!open.length) return "Every section is complete.";
    const overdue = open.filter(function (row) {
      return schedule.isOverdue(row.section.schedule, webinar.fields.eventDate, false);
    });
    const pick = (overdue.length ? overdue : open)[0];
    const prefix = overdue.length ? "Overdue" : "Next target";
    return prefix + ": " + pick.section.number + ". " + pick.section.title + " · " + schedule.formatLong(pick.date);
  }

  function mount() {
    app.innerHTML =
      '<a class="skip" href="#main">Skip to checklist</a>' +
      '<header class="topbar">' +
      '<div class="top-row">' +
      '<div class="brand"><span class="mark" aria-hidden="true">HIS</span><div>' +
      "<h1>Cvent Webinar Checklist</h1>" +
      "<p>Solventum HIS Marketing Ops · " + checklist.ownersLine + "</p>" +
      "</div></div>" +
      '<div class="top-tools">' +
      '<div class="switcher">' +
      '<button type="button" id="switcher-btn" aria-expanded="false" aria-controls="switcher-panel">' +
      '<span id="switcher-label">Webinars</span><span class="caret" aria-hidden="true">▾</span></button>' +
      '<div id="switcher-panel" class="switcher-panel" hidden>' +
      '<div id="switcher-lists"></div>' +
      '<button type="button" id="new-webinar" class="btn btn-primary">New webinar</button>' +
      "</div></div>" +
      '<div class="overall"><p id="overall-count" class="progress-count"></p>' +
      '<div id="overall-bar" class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Overall checklist progress"><span id="overall-fill" class="progress-fill"></span></div>' +
      "</div></div></div>" +
      '<p class="storage-note">No backend. Data stays in this browser.</p>' +
      "</header>" +
      '<div class="toolbar" role="region" aria-label="Checklist tools">' +
      '<div class="segment" role="group" aria-label="Filter by owner">' +
      '<button type="button" id="filter-all">All</button>' +
      '<button type="button" id="filter-elina">Elina</button>' +
      '<button type="button" id="filter-lisa">Lisa</button>' +
      "</div>" +
      '<label class="toggle" for="hide-completed"><input id="hide-completed" type="checkbox"> Hide completed</label>' +
      '<div class="toolbar-actions">' +
      '<button type="button" id="export-btn" class="btn">Export</button>' +
      '<button type="button" id="import-btn" class="btn">Import</button>' +
      '<button type="button" id="print-btn" class="btn">Print</button>' +
      '<button type="button" id="copy-btn" class="btn">Copy as text</button>' +
      "</div>" +
      '<p id="view-note" class="view-note"></p>' +
      '<p id="status" class="status" role="status" aria-live="polite"></p>' +
      "</div>" +
      '<main id="main" tabindex="-1">' +
      '<form id="webinar-form" class="panel" autocomplete="off">' +
      '<div class="panel-head"><h2>Webinar details</h2><div class="panel-actions">' +
      '<button type="button" id="duplicate-btn" class="btn">Duplicate</button>' +
      '<button type="button" id="archive-btn" class="btn">Archive</button>' +
      '<button type="button" id="delete-btn" class="btn danger">Delete</button>' +
      "</div></div>" +
      '<p id="archive-banner" class="banner" hidden></p>' +
      '<div class="fields">' +
      '<div class="field field-wide"><label for="webinar-name">Webinar</label><input id="webinar-name" type="text" autocomplete="off" placeholder="Name of this webinar"></div>' +
      '<div class="field"><label for="event-date">Event date</label><input id="event-date" type="date"></div>' +
      '<div class="field"><label for="cvent-event">Cvent event/template</label><input id="cvent-event" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="marketing-owner">Marketing owner</label><input id="marketing-owner" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="event-code">Cvent event code <span class="optional">(optional)</span></label><input id="event-code" type="text" autocomplete="off"></div>' +
      '<div class="field field-wide"><label for="landing-page">Landing page link <span class="optional">(optional)</span></label>' +
      '<div class="landing-row"><input id="landing-page" type="url" inputmode="url" placeholder="https://" autocomplete="off" spellcheck="false">' +
      '<a id="landing-open" class="btn" target="_blank" rel="noopener noreferrer" hidden>Open</a></div>' +
      '<p id="landing-hint" class="field-hint" hidden>Use an http or https link.</p></div>' +
      "</div>" +
      '<p id="next-target" class="next-target"></p>' +
      '<details id="schedule-help"><summary>How target dates are calculated</summary><ol id="schedule-list"></ol>' +
      '<p class="fine">A section is overdue when it still has open items after its target day. Business-day targets skip weekends. Holidays are not skipped.</p></details>' +
      "</form>" +
      '<nav id="jump" class="jump" aria-label="Sections"></nav>' +
      '<div id="sections"></div>' +
      '<section id="decisions" aria-labelledby="decisions-heading"></section>' +
      "</main>" +
      '<footer class="site-footer"><p>Solventum HIS Marketing Ops. Checklist progress is saved in this browser only. Export a JSON file before switching computers or clearing site data.</p></footer>' +
      '<input id="import-file" class="visually-hidden" type="file" accept="application/json,.json" tabindex="-1" aria-hidden="true">' +
      '<dialog id="confirm-dialog" aria-labelledby="confirm-title" aria-describedby="confirm-body">' +
      '<h2 id="confirm-title"></h2><p id="confirm-body"></p>' +
      '<div class="dialog-actions"><button type="button" id="confirm-cancel" class="btn">Cancel</button>' +
      '<button type="button" id="confirm-ok" class="btn solid-danger">Delete webinar</button></div></dialog>';

    const list = document.getElementById("schedule-list");
    checklist.sections.forEach(function (section) {
      const item = h("li", {}, h("strong", { text: section.number + ". " + shortTitle(section.title) + ". " }), h("span", { text: section.schedule.reason }));
      list.append(item);
    });

    bind();
    renderAll();
    save();
    syncHeaderOffset();
    window.addEventListener("resize", syncHeaderOffset);
  }

  function syncHeaderOffset() {
    const header = document.querySelector(".topbar");
    if (!header) return;
    document.documentElement.style.setProperty("--header-offset", header.offsetHeight + 16 + "px");
  }

  function bind() {
    document.getElementById("webinar-form").addEventListener("submit", function (event) {
      event.preventDefault();
    });

    const fields = [
      ["webinar-name", "name"],
      ["event-date", "eventDate"],
      ["cvent-event", "cventEvent"],
      ["marketing-owner", "marketingOwner"],
      ["event-code", "eventCode"],
      ["landing-page", "landingPage"],
    ];
    fields.forEach(function (pair) {
      document.getElementById(pair[0]).addEventListener("input", function (event) {
        if (muteForm) return;
        current().fields[pair[1]] = event.target.value;
        touch();
        save();
        if (pair[1] === "name") {
          renderSwitcher();
          document.title = displayName(current()) + " · Cvent Webinar Checklist";
        }
        if (pair[1] === "eventDate") renderChecklist();
        if (pair[1] === "landingPage") syncLanding();
      });
    });

    document.getElementById("switcher-btn").addEventListener("click", function () {
      const panel = document.getElementById("switcher-panel");
      if (panel.hidden) openSwitcher();
      else closeSwitcher();
    });
    document.getElementById("new-webinar").addEventListener("click", createWebinar);
    document.getElementById("switcher-lists").addEventListener("click", function (event) {
      const button = event.target.closest("[data-webinar-id]");
      if (!button) return;
      activate(button.getAttribute("data-webinar-id"));
    });
    document.addEventListener("click", function (event) {
      const panel = document.getElementById("switcher-panel");
      if (!panel || panel.hidden) return;
      if (event.target.closest(".switcher")) return;
      closeSwitcher();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !document.getElementById("switcher-panel").hidden) {
        closeSwitcher();
        document.getElementById("switcher-btn").focus();
      }
    });

    document.getElementById("filter-all").addEventListener("click", function () { setOwner("all"); });
    document.getElementById("filter-elina").addEventListener("click", function () { setOwner("elina"); });
    document.getElementById("filter-lisa").addEventListener("click", function () { setOwner("lisa"); });
    document.getElementById("hide-completed").addEventListener("change", function (event) {
      prefs.hideCompleted = event.target.checked;
      save();
      renderChecklist();
    });

    document.getElementById("duplicate-btn").addEventListener("click", duplicateCurrent);
    document.getElementById("archive-btn").addEventListener("click", archiveCurrent);
    document.getElementById("delete-btn").addEventListener("click", deleteCurrent);
    document.getElementById("export-btn").addEventListener("click", exportJson);
    document.getElementById("import-btn").addEventListener("click", function () {
      document.getElementById("import-file").click();
    });
    document.getElementById("import-file").addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (file) importJson(file);
    });
    document.getElementById("print-btn").addEventListener("click", printChecklist);
    document.getElementById("copy-btn").addEventListener("click", copyChecklist);

    document.getElementById("sections").addEventListener("change", onCheck);
    document.getElementById("sections").addEventListener("input", onNote);
    document.getElementById("decisions").addEventListener("input", onDecision);

    const dialog = document.getElementById("confirm-dialog");
    document.getElementById("confirm-cancel").addEventListener("click", function () { finishConfirm(false); });
    document.getElementById("confirm-ok").addEventListener("click", function () { finishConfirm(true); });
    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      finishConfirm(false);
    });
    dialog.addEventListener("close", function () {
      if (returnFocus && returnFocus.focus) returnFocus.focus();
      returnFocus = null;
    });
  }

  function finishConfirm(value) {
    const resolve = confirmResolver;
    confirmResolver = null;
    const dialog = document.getElementById("confirm-dialog");
    if (dialog.open) dialog.close();
    if (resolve) resolve(value);
  }

  function askConfirm(options) {
    const dialog = document.getElementById("confirm-dialog");
    document.getElementById("confirm-title").textContent = options.title;
    document.getElementById("confirm-body").textContent = options.body;
    const ok = document.getElementById("confirm-ok");
    ok.textContent = options.confirmLabel;
    ok.className = options.danger ? "btn solid-danger" : "btn btn-primary";
    returnFocus = document.activeElement;
    dialog.showModal();
    document.getElementById("confirm-cancel").focus();
    return new Promise(function (resolve) {
      confirmResolver = resolve;
    });
  }

  function setStatus(message) {
    document.getElementById("status").textContent = message;
  }

  function setOwner(owner) {
    prefs.owner = owner;
    save();
    renderChecklist();
  }

  function openSwitcher() {
    renderSwitcher();
    const panel = document.getElementById("switcher-panel");
    panel.hidden = false;
    document.getElementById("switcher-btn").setAttribute("aria-expanded", "true");
    const currentButton = panel.querySelector('[aria-current="true"]') || panel.querySelector("button");
    if (currentButton) currentButton.focus();
  }

  function closeSwitcher() {
    document.getElementById("switcher-panel").hidden = true;
    document.getElementById("switcher-btn").setAttribute("aria-expanded", "false");
  }

  function activate(id) {
    if (!state.webinars.some(function (webinar) { return webinar.id === id; })) return;
    state.activeId = id;
    save();
    closeSwitcher();
    renderAll();
    document.getElementById("main").focus();
  }

  function createWebinar() {
    const webinar = blankWebinar();
    state.webinars.push(webinar);
    state.activeId = webinar.id;
    save();
    closeSwitcher();
    renderAll();
    document.getElementById("webinar-name").focus();
    setStatus("New webinar created in this browser.");
  }

  function duplicateCurrent() {
    const source = current();
    const copy = normalizeWebinar(JSON.parse(JSON.stringify(source)));
    copy.id = newId();
    copy.archived = false;
    const now = new Date().toISOString();
    copy.createdAt = now;
    copy.updatedAt = now;
    const name = source.fields.name.trim();
    copy.fields.name = name ? name + " (copy)" : "Untitled webinar (copy)";
    state.webinars.push(copy);
    state.activeId = copy.id;
    save();
    renderAll();
    document.getElementById("webinar-name").focus();
    setStatus("Webinar duplicated.");
  }

  function archiveCurrent() {
    const webinar = current();
    webinar.archived = !webinar.archived;
    touch(webinar);
    save();
    renderAll();
    setStatus(webinar.archived ? "Webinar archived." : "Webinar unarchived.");
  }

  async function deleteCurrent() {
    const webinar = current();
    const ok = await askConfirm({
      title: "Delete this webinar?",
      body: 'Delete "' + displayName(webinar) + '"? Checks, notes, and decisions for it will be removed from this browser. This cannot be undone.',
      confirmLabel: "Delete webinar",
      danger: true,
    });
    if (!ok) return;
    state.webinars = state.webinars.filter(function (item) { return item.id !== webinar.id; });
    if (!state.webinars.length) {
      const fresh = blankWebinar();
      state.webinars = [fresh];
      state.activeId = fresh.id;
    } else if (!state.webinars.some(function (item) { return item.id === state.activeId; })) {
      const next = state.webinars.find(function (item) { return !item.archived; }) || state.webinars[0];
      state.activeId = next.id;
    }
    save();
    renderAll();
    setStatus("Webinar deleted from this browser.");
  }

  function syncLanding() {
    const input = document.getElementById("landing-page");
    const open = document.getElementById("landing-open");
    const hint = document.getElementById("landing-hint");
    const value = input.value.trim();
    const href = httpUrl(value);
    if (href) {
      open.href = href;
      open.hidden = false;
      open.setAttribute("aria-label", "Open landing page in a new tab");
      hint.hidden = true;
    } else {
      open.hidden = true;
      open.removeAttribute("href");
      hint.hidden = value.length === 0;
    }
  }

  function fillForm(webinar) {
    muteForm = true;
    document.getElementById("webinar-name").value = webinar.fields.name;
    document.getElementById("event-date").value = webinar.fields.eventDate;
    document.getElementById("cvent-event").value = webinar.fields.cventEvent;
    document.getElementById("marketing-owner").value = webinar.fields.marketingOwner;
    document.getElementById("event-code").value = webinar.fields.eventCode;
    document.getElementById("landing-page").value = webinar.fields.landingPage;
    muteForm = false;
    syncLanding();
    const banner = document.getElementById("archive-banner");
    const archiveBtn = document.getElementById("archive-btn");
    if (webinar.archived) {
      banner.hidden = false;
      banner.textContent = "This webinar is archived. It stays in this browser. Unarchive it to move it back to the active list.";
      archiveBtn.textContent = "Unarchive";
    } else {
      banner.hidden = true;
      banner.textContent = "";
      archiveBtn.textContent = "Archive";
    }
  }

  function renderSwitcher() {
    const webinar = current();
    const date = schedule.parseISODate(webinar.fields.eventDate);
    const when = date ? schedule.formatLong(date) : "No event date";
    const button = document.getElementById("switcher-btn");
    document.getElementById("switcher-label").textContent = displayName(webinar);
    button.setAttribute("aria-label", "Choose a webinar. Current: " + displayName(webinar) + ", " + when);
    const lists = document.getElementById("switcher-lists");
    lists.replaceChildren();
    const active = state.webinars.filter(function (item) { return !item.archived; });
    const archived = state.webinars.filter(function (item) { return item.archived; });
    lists.append(renderWebinarGroup("Active", active));
    if (archived.length) lists.append(renderWebinarGroup("Archived", archived));
  }

  function renderWebinarGroup(title, webinars) {
    const wrap = h("div", { class: "switcher-group" }, h("p", { class: "switcher-heading", text: title }));
    const list = h("ul");
    if (!webinars.length) {
      list.append(h("li", {}, h("p", { class: "switcher-meta", text: "None yet" })));
    }
    webinars.forEach(function (webinar) {
      const stats = overallStats(webinar);
      const date = schedule.parseISODate(webinar.fields.eventDate);
      const meta = (date ? schedule.formatLong(date) : "No event date") + " · " + percent(stats.done, stats.total) + "%";
      const button = h("button", { type: "button", class: "switcher-item", "data-webinar-id": webinar.id },
        h("span", { class: "switcher-name", text: displayName(webinar) }),
        h("span", { class: "switcher-meta", text: meta })
      );
      if (webinar.id === state.activeId) button.setAttribute("aria-current", "true");
      list.append(h("li", {}, button));
    });
    wrap.append(list);
    return wrap;
  }

  function syncFilterUi() {
    document.getElementById("filter-all").setAttribute("aria-pressed", prefs.owner === "all" ? "true" : "false");
    document.getElementById("filter-elina").setAttribute("aria-pressed", prefs.owner === "elina" ? "true" : "false");
    document.getElementById("filter-lisa").setAttribute("aria-pressed", prefs.owner === "lisa" ? "true" : "false");
    document.getElementById("hide-completed").checked = prefs.hideCompleted;
    const bits = [];
    if (prefs.owner === "elina") bits.push("Showing Elina's items, including items shared with Lisa.");
    else if (prefs.owner === "lisa") bits.push("Showing Lisa's items, including items shared with Elina.");
    else bits.push("Showing every item.");
    if (prefs.hideCompleted) bits.push("Completed items are hidden.");
    bits.push("The top progress bar counts the full checklist.");
    document.getElementById("view-note").textContent = bits.join(" ");
  }

  function renderItem(item, webinar) {
    const subs = item.subs || [];
    const leaves = subs.length ? subs : [item];
    const doneCount = leaves.filter(function (leaf) { return webinar.checks[leaf.id] === true; }).length;
    const allDone = doneCount === leaves.length;
    if (prefs.hideCompleted && allDone) return null;

    const box = h("input", {
      type: "checkbox",
      id: "check-" + item.id,
      "data-id": item.id,
      "data-parent": subs.length ? "true" : "false",
    });
    if (subs.length) {
      box.checked = allDone;
      box.indeterminate = doneCount > 0 && !allDone;
    } else if (webinar.checks[item.id]) {
      box.checked = true;
    }

    const line = h("div", { class: "item-line" },
      h("label", { class: "check" },
        box,
        h("span", { class: "item-text", text: item.text }),
        subs.length ? h("span", { class: "visually-hidden", text: " Checking this marks every part below." }) : null
      ),
      item.sources.length ? h("span", { class: "sources" }, item.sources.map(sourceLink)) : null
    );

    let subList = null;
    if (subs.length) {
      subList = h("ul", { class: "subs" });
      subs.forEach(function (sub) {
        if (prefs.hideCompleted && webinar.checks[sub.id]) return;
        const subBox = h("input", { type: "checkbox", id: "check-" + sub.id, "data-id": sub.id });
        subBox.checked = webinar.checks[sub.id] === true;
        subList.append(h("li", {}, h("label", { class: "check" }, subBox, h("span", { class: "item-text", text: sub.text }))));
      });
    }

    const noteId = "note-" + item.id;
    const note = h("div", { class: "note" },
      h("label", { htmlFor: noteId }, "Note", h("span", { class: "visually-hidden", text: " for " + itemPlain(item) })),
      Object.assign(h("textarea", { id: noteId, rows: "2", placeholder: "Add a note", "data-note": item.id, spellcheck: "true" }), { value: webinar.notes[item.id] || "" })
    );

    return h("li", { class: "item", "data-item": item.id }, line, subList, note);
  }

  function renderChecklist() {
    const webinar = current();
    syncFilterUi();
    renderSwitcher();
    document.getElementById("next-target").textContent = nextTargetText(webinar);

    const stats = overallStats(webinar);
    document.getElementById("overall-count").textContent = stats.done + " of " + stats.total + " · " + percent(stats.done, stats.total) + "%";
    setProgress(
      document.getElementById("overall-bar"),
      document.getElementById("overall-fill"),
      stats.done,
      stats.total,
      "Overall checklist progress"
    );

    const jump = document.getElementById("jump");
    jump.replaceChildren();
    const jumpList = h("ol");
    const sections = document.getElementById("sections");
    sections.replaceChildren();

    checklist.sections.forEach(function (section) {
      const matching = section.groups.filter(function (group) { return ownerMatches(group.owner); });
      if (!matching.length) return;
      const sectionCount = sectionStats(section, webinar, false);
      const visibleCount = sectionStats(section, webinar, true);
      const complete = sectionCount.done === sectionCount.total;
      const target = targetParts(section, webinar, complete);
      const link = h("a", {
        href: "#section-" + section.id,
        "aria-label": section.number + ". " + section.title,
      }, section.number + ". " + shortTitle(section.title));
      if (target.overdue) link.classList.add("is-overdue");
      jumpList.append(h("li", {}, link));

      const article = h("article", {
        class: "section" + (target.overdue ? " is-overdue" : "") + (complete ? " is-complete" : ""),
        id: "section-" + section.id,
        "aria-labelledby": "heading-" + section.id,
      });
      const heading = h("h2", { id: "heading-" + section.id, text: section.number + ". " + section.title });
      const targetLine = h("p", { class: "target" });
      target.nodes.forEach(function (node) { targetLine.append(node); });
      const bar = h("div", {
        class: "progress",
        role: "progressbar",
        "aria-valuemin": "0",
        "aria-valuemax": "100",
      });
      const fill = h("span", { class: "progress-fill" });
      bar.append(fill);
      setProgress(bar, fill, visibleCount.done, visibleCount.total, "Section " + section.number + " progress");
      article.append(h("header", { class: "section-head" },
        h("div", {}, heading, targetLine),
        h("div", { class: "section-progress" },
          h("p", { class: "progress-count", text: visibleCount.done + " of " + visibleCount.total }),
          bar
        )
      ));

      let visibleItems = 0;
      matching.forEach(function (group) {
        const items = group.items.map(function (item) { return renderItem(item, webinar); }).filter(Boolean);
        if (!items.length) return;
        visibleItems += items.length;
        article.append(h("div", { class: "group" }, h("h3", { class: ownerClass(group.owner), text: group.owner }), h("ul", { class: "items" }, items)));
      });
      if (!visibleItems) {
        article.append(h("p", { class: "empty-section", text: "All items in this view are complete." }));
      }
      section.notes.forEach(function (note) {
        article.append(h("div", { class: "callout" },
          h("p", { text: note.text }),
          note.sources.length ? h("span", { class: "sources" }, note.sources.map(sourceLink)) : null
        ));
      });
      if (section.troubleshooting) {
        const block = section.troubleshooting;
        article.append(h("div", { class: "callout callout-trouble" },
          h("h3", { text: block.title }),
          h("ul", { class: "plain" }, block.lines.map(function (line) {
            return h("li", {},
              h("span", { text: line.text }),
              line.sources.length ? h("span", { class: "sources" }, line.sources.map(sourceLink)) : null
            );
          }))
        ));
      }
      sections.append(article);
    });

    const decisionLink = h("a", { href: "#decisions" }, "Decisions");
    jumpList.append(h("li", {}, decisionLink));
    jump.append(jumpList);
    syncHeaderOffset();
  }

  function renderDecisions(webinar) {
    const root = document.getElementById("decisions");
    root.replaceChildren(
      h("h2", { id: "decisions-heading", text: checklist.decisionsTitle }),
      h("p", { class: "lede", text: checklist.decisionsHint })
    );
    const list = h("ol", { class: "decisions" });
    checklist.decisions.forEach(function (decision) {
      const id = "decision-" + decision.id;
      const area = h("textarea", { id: id, rows: "3", "data-decision": decision.id, placeholder: "Write the answer", spellcheck: "true" });
      area.value = webinar.decisions[decision.id] || "";
      list.append(h("li", {}, h("label", { htmlFor: id, text: decision.text }), area));
    });
    root.append(list);
  }

  function renderAll() {
    const webinar = current();
    document.title = displayName(webinar) + " · Cvent Webinar Checklist";
    fillForm(webinar);
    renderChecklist();
    renderDecisions(webinar);
  }

  function checkboxIds() {
    return Array.prototype.map.call(
      document.querySelectorAll("#sections input[type='checkbox']"),
      function (input) { return input.id; }
    );
  }

  function onCheck(event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "checkbox") return;
    const webinar = current();
    const id = input.getAttribute("data-id");
    const before = checkboxIds();
    const index = before.indexOf(input.id);
    if (input.getAttribute("data-parent") === "true") {
      const item = ITEM_BY_ID.get(id);
      const allOn = item.subs.every(function (sub) { return webinar.checks[sub.id] === true; });
      item.subs.forEach(function (sub) {
        if (allOn) delete webinar.checks[sub.id];
        else webinar.checks[sub.id] = true;
      });
    } else if (input.checked) {
      webinar.checks[id] = true;
    } else {
      delete webinar.checks[id];
    }
    touch(webinar);
    save();
    renderChecklist();
    const same = document.getElementById(input.id);
    if (same) same.focus();
    else {
      const after = checkboxIds();
      const fallback = after[index] || after[index - 1] || after[0];
      if (fallback) document.getElementById(fallback).focus();
    }
  }

  function onNote(event) {
    const area = event.target;
    if (!(area instanceof HTMLTextAreaElement) || !area.dataset.note) return;
    const webinar = current();
    const value = area.value;
    if (value) webinar.notes[area.dataset.note] = value;
    else delete webinar.notes[area.dataset.note];
    touch(webinar);
    save();
  }

  function onDecision(event) {
    const area = event.target;
    if (!(area instanceof HTMLTextAreaElement) || !area.dataset.decision) return;
    const webinar = current();
    if (area.value) webinar.decisions[area.dataset.decision] = area.value;
    else delete webinar.decisions[area.dataset.decision];
    touch(webinar);
    save();
  }

  function exportPayload() {
    return {
      kind: "cvent-webinar-checklist",
      version: 1,
      exportedAt: new Date().toISOString(),
      activeId: state.activeId,
      webinars: state.webinars,
    };
  }

  function exportJson() {
    const payload = exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = h("a", {
      href: url,
      download: "cvent-webinar-checklist-" + schedule.formatISODate(new Date()) + ".json",
    });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Exported a JSON backup.");
  }

  async function importJson(file) {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (error) {
      setStatus("That file is not valid JSON.");
      return;
    }
    if (!data || data.kind !== "cvent-webinar-checklist" || data.version !== 1 || !Array.isArray(data.webinars)) {
      setStatus("That file is not a Cvent webinar checklist export.");
      return;
    }
    const webinars = data.webinars.map(normalizeWebinar).filter(Boolean);
    if (!webinars.length) {
      setStatus("That file has no webinars.");
      return;
    }
    const ok = await askConfirm({
      title: "Replace saved webinars?",
      body: "Importing replaces the webinars stored in this browser with this file. Export a backup first if you want to keep the current list.",
      confirmLabel: "Replace with file",
      danger: true,
    });
    if (!ok) {
      setStatus("Import cancelled.");
      return;
    }
    state.webinars = webinars;
    state.activeId = webinars.some(function (webinar) { return webinar.id === data.activeId; })
      ? data.activeId
      : webinars[0].id;
    save();
    renderAll();
    setStatus("Imported " + webinars.length + (webinars.length === 1 ? " webinar." : " webinars."));
  }

  function sourceLines(sources, indent) {
    const lines = [];
    sources.forEach(function (source) {
      lines.push(indent + "Source: " + source.label);
      lines.push(indent + source.url);
    });
    return lines;
  }

  function toPlainText(webinar) {
    const fields = webinar.fields;
    const stats = overallStats(webinar);
    const lines = [
      "Cvent Webinar Checklist",
      checklist.ownersLine,
      "",
      "Webinar: " + fields.name,
      "Event date: " + fields.eventDate,
      "Cvent event/template: " + fields.cventEvent,
      "Marketing owner: " + fields.marketingOwner,
      "Cvent event code: " + fields.eventCode,
      "Landing page link: " + fields.landingPage,
      "",
      "Progress: " + stats.done + " of " + stats.total,
    ];
    checklist.sections.forEach(function (section) {
      const count = sectionStats(section, webinar);
      const complete = count.done === count.total;
      const date = schedule.targetDate(section.schedule, fields.eventDate);
      lines.push("");
      lines.push(section.number + ". " + section.title);
      if (date) {
        let extra = section.schedule.label;
        if (schedule.isOverdue(section.schedule, fields.eventDate, complete)) extra += ", overdue";
        else if (complete) extra += ", complete";
        lines.push("Target: " + schedule.formatLong(date) + " (" + extra + ")");
      } else {
        lines.push("Target: set an event date (" + section.schedule.label + ")");
      }
      section.groups.forEach(function (group) {
        lines.push(group.owner);
        group.items.forEach(function (item) {
          const subs = item.subs || [];
          if (subs.length) {
            const allOn = subs.every(function (sub) { return webinar.checks[sub.id] === true; });
            lines.push((allOn ? "[x] " : "[ ] ") + item.text);
            subs.forEach(function (sub) {
              lines.push("    " + (webinar.checks[sub.id] ? "[x] " : "[ ] ") + sub.text);
            });
          } else {
            lines.push((webinar.checks[item.id] ? "[x] " : "[ ] ") + item.text);
          }
          sourceLines(item.sources, "    ").forEach(function (line) { lines.push(line); });
          if (webinar.notes[item.id]) lines.push("    Note: " + webinar.notes[item.id].replace(/\s+/g, " ").trim());
        });
      });
      section.notes.forEach(function (note) {
        lines.push(note.text);
        sourceLines(note.sources, "").forEach(function (line) { lines.push(line); });
      });
      if (section.troubleshooting) {
        lines.push(section.troubleshooting.title);
        section.troubleshooting.lines.forEach(function (line) {
          lines.push("- " + line.text);
          sourceLines(line.sources, "  ").forEach(function (sourceLine) { lines.push(sourceLine); });
        });
      }
    });
    lines.push("");
    lines.push(checklist.decisionsTitle);
    lines.push(checklist.decisionsHint);
    checklist.decisions.forEach(function (decision) {
      lines.push("Q: " + decision.text);
      lines.push("A: " + (webinar.decisions[decision.id] || ""));
    });
    lines.push("");
    return lines.join("\n");
  }

  async function copyChecklist() {
    const text = toPlainText(current());
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      const area = h("textarea", { readonly: "true" });
      area.value = text;
      document.body.append(area);
      area.select();
      try {
        copied = document.execCommand("copy");
      } catch (copyError) {
        copied = false;
      }
      area.remove();
    }
    setStatus(copied ? "Copied the full checklist as text." : "Could not copy. Use Print or Export instead.");
  }

  function printChecklist() {
    const previous = { owner: prefs.owner, hideCompleted: prefs.hideCompleted };
    prefs.owner = "all";
    prefs.hideCompleted = false;
    renderChecklist();
    function restore() {
      prefs.owner = previous.owner;
      prefs.hideCompleted = previous.hideCompleted;
      save();
      renderChecklist();
      window.removeEventListener("afterprint", restore);
    }
    window.addEventListener("afterprint", restore);
    window.print();
  }

  mount();
})();
