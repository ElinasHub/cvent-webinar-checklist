/* Cvent Webinar Checklist. State stays in localStorage. No network calls. */
(function () {
  const STORAGE_KEY = "cvent-webinar-checklist.v1";
  const PREFS_KEY = "cvent-webinar-checklist.prefs";
  const PRESETS_KEY = "cvent-webinar-checklist.presets";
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

  const presetLibrary = loadPresetLibrary();
  const state = loadState();
  const prefs = loadPrefs();
  let confirmResolver = null;
  let returnFocus = null;
  let muteForm = false;
  let muteBriefing = false;
  let holdRoute = false;
  let currentTab = "checklist";

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "w-" + Date.now().toString(36) + "-" + Math.random().toString(16).slice(2);
  }

  function blankWebinar() {
    const now = new Date().toISOString();
    const webinar = {
      id: newId(),
      archived: false,
      createdAt: now,
      updatedAt: now,
      fields: {
        name: "",
        eventDate: "",
        timeEt: "",
        cventEvent: "",
        marketingOwner: "",
        eventCode: "",
        landingPage: "",
      },
      checks: {},
      notes: {},
      decisions: {},
      scheduleOverrides: null,
      briefing: null,
      importSummary: null,
      settings: { certificates: "", polls: "", pollQuestions: "", category: "" },
      checklistVersion: 10,
      generated: null,
    };
    if (window.WebinarPresets && presetLibrary) {
      window.WebinarPresets.applyGenerated(webinar, presetLibrary, null, { refreshModerators: true });
    }
    return webinar;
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
    const source = window.ChecklistMigrate ? window.ChecklistMigrate.migrate(raw) : raw;
    const fields = source.fields && typeof source.fields === "object" ? source.fields : {};
    const settings = source.settings && typeof source.settings === "object" ? source.settings : {};
    const now = new Date().toISOString();
    const webinar = {
      id: raw.id,
      archived: raw.archived === true,
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
      fields: {
        name: stringField(fields.name),
        eventDate: stringField(fields.eventDate),
        timeEt: stringField(fields.timeEt),
        cventEvent: stringField(fields.cventEvent),
        marketingOwner: stringField(fields.marketingOwner),
        eventCode: stringField(fields.eventCode),
        landingPage: stringField(fields.landingPage),
      },
      checks: boolMap(source.checks),
      notes: stringMap(source.notes),
      decisions: stringMap(source.decisions),
      scheduleOverrides: source.scheduleOverrides && typeof source.scheduleOverrides === "object" ? source.scheduleOverrides : null,
      briefing: source.briefing && typeof source.briefing === "object" ? source.briefing : null,
      importSummary: source.importSummary && typeof source.importSummary === "object" ? source.importSummary : null,
      settings: {
        certificates: settings.certificates === "yes" || settings.certificates === "no" ? settings.certificates : "",
        polls: settings.polls === "yes" || settings.polls === "no" ? settings.polls : "",
        pollQuestions: stringField(settings.pollQuestions),
        category: ["CDI Innovation", "Quality", "Spanish", "Italian", "Other"].indexOf(settings.category) === -1 ? "" : settings.category,
      },
      checklistVersion: 10,
      generated: source.generated && typeof source.generated === "object" ? source.generated : null,
    };
    if (window.WebinarPresets && presetLibrary) {
      window.WebinarPresets.applyGenerated(webinar, presetLibrary, null, {});
    }
    return webinar;
  }

  function loadPresetLibrary() {
    if (!window.WebinarPresets) return null;
    try {
      return window.WebinarPresets.normalizeLibrary(JSON.parse(localStorage.getItem(PRESETS_KEY) || "null"));
    } catch (error) {
      return window.WebinarPresets.defaultLibrary();
    }
  }

  function savePresetLibrary() {
    if (!presetLibrary) return;
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presetLibrary));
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
    savePresetLibrary();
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

  function settingOf(webinar, showWhen) {
    const settings = (webinar && webinar.settings) || {};
    if (showWhen === "certificates") return settings.certificates || "";
    if (showWhen === "polls") return settings.polls || "";
    return "";
  }

  function isShown(showWhen, webinar) {
    if (!showWhen) return true;
    if (showWhen === "certificates-yes") return settingOf(webinar, "certificates") === "yes";
    return settingOf(webinar, showWhen) !== "no";
  }

  function needsConfirm(showWhen, webinar) {
    return !!showWhen && settingOf(webinar, showWhen) !== "yes";
  }

  function sectionLeaves(section, respectFilter, webinar) {
    const leaves = [];
    section.groups.forEach(function (group) {
      if (respectFilter && !ownerMatches(group.owner)) return;
      group.items.forEach(function (item) {
        if (!isShown(item.showWhen, webinar)) return;
        if (item.subs && item.subs.length) {
          item.subs.forEach(function (sub) {
            if (isShown(sub.showWhen || item.showWhen, webinar)) leaves.push(sub);
          });
        } else {
          leaves.push(item);
        }
      });
    });
    return leaves;
  }

  function sectionStats(section, webinar, respectFilter) {
    const leaves = sectionLeaves(section, respectFilter, webinar);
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

  function actionLink(action) {
    return h("a", {
      class: "action-link",
      href: action.url,
      target: "_blank",
      rel: "noopener noreferrer",
    }, action.label);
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

  function sectionScheduleList(section) {
    return section.schedules && section.schedules.length ? section.schedules : [section.schedule];
  }

  function itemSchedule(section, item) {
    if (item.schedule) return item.schedule;
    return section.schedule;
  }

  function scheduleDate(sched, webinar, section) {
    if (section && webinar.scheduleOverrides && webinar.scheduleOverrides[section.id] && section.schedule && sched === section.schedule) {
      const parsed = schedule.parseISODate(webinar.scheduleOverrides[section.id]);
      if (parsed) return parsed;
    }
    if (sched && sched.id === "rehearsal" && webinar.scheduleOverrides && webinar.scheduleOverrides[section.id]) {
      const parsed = schedule.parseISODate(webinar.scheduleOverrides[section.id]);
      if (parsed) return parsed;
    }
    return sched ? schedule.targetDate(sched, webinar.fields.eventDate) : null;
  }

  function sectionTargetDate(section, webinar) {
    return scheduleDate(section.schedule, webinar, section);
  }

  function itemsForSchedule(section, webinar, sched) {
    const items = [];
    section.groups.forEach(function (group) {
      group.items.forEach(function (item) {
        if (!isShown(item.showWhen, webinar)) return;
        const mine = item.schedule && item.schedule.id ? item.schedule.id === sched.id : sectionScheduleList(section).length === 1;
        if (mine) items.push(item);
      });
    });
    return items;
  }

  function sectionIsOverdue(section, webinar, complete) {
    if (complete) return false;
    return sectionScheduleList(section).some(function (sched) {
      const items = itemsForSchedule(section, webinar, sched);
      if (!items.length) return false;
      const open = items.some(function (item) { return webinar.checks[item.id] !== true; });
      if (!open) return false;
      const date = scheduleDate(sched, webinar, section);
      return date && date.getTime() < schedule.today().getTime();
    });
  }

  function sectionTargetLabel(section, webinar) {
    if (webinar.scheduleOverrides && webinar.scheduleOverrides[section.id] && section.id === "s8") return "Dry run from the briefing";
    return section.schedule.label;
  }

  function oneTargetNodes(sched, webinar, section, items) {
    const label = sched.id === "rehearsal" && webinar.scheduleOverrides && webinar.scheduleOverrides[section.id]
      ? "Dry run from the briefing"
      : sched.label;
    const date = scheduleDate(sched, webinar, section);
    if (!date) return ["Add an event date · " + label];
    const when = h("time", { datetime: schedule.formatISODate(date), text: schedule.formatLong(date) });
    const complete = items.length > 0 && items.every(function (item) { return webinar.checks[item.id] === true; });
    const cmp = date.getTime() - schedule.today().getTime();
    if (complete) return ["Complete · ", when, " · " + label];
    if (cmp < 0) return [h("strong", { class: "overdue-flag", text: "Overdue" }), " · ", when, " · " + label];
    if (cmp === 0) return ["Due today · ", when, " · " + label];
    return ["Due ", when, " · " + label];
  }

  function targetParts(section, webinar) {
    const nodes = [];
    let overdue = false;
    sectionScheduleList(section).forEach(function (sched, index) {
      if (index) nodes.push("; ");
      const items = itemsForSchedule(section, webinar, sched);
      const date = scheduleDate(sched, webinar, section);
      const open = items.some(function (item) { return webinar.checks[item.id] !== true; });
      if (open && date && date.getTime() < schedule.today().getTime()) overdue = true;
      oneTargetNodes(sched, webinar, section, items).forEach(function (node) { nodes.push(node); });
    });
    return { overdue: overdue, nodes: nodes };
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
          date: sectionTargetDate(section, webinar),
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
      return sectionIsOverdue(row.section, webinar, false);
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
      '<button type="button" id="upload-briefing-list" class="btn btn-primary btn-upload">Upload briefing</button>' +
      '<p class="upload-help">Creates a new checklist and fills in the webinar details from your brief (.docx).</p>' +
      '<button type="button" id="new-webinar" class="btn">New webinar</button>' +
      "</div></div>" +
      '<div class="overall"><p id="overall-count" class="progress-count"></p>' +
      '<div id="overall-bar" class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Overall checklist progress"><span id="overall-fill" class="progress-fill"></span></div>' +
      "</div></div></div>" +
      '<p class="storage-note">No backend. Data stays in this browser.</p>' +
      "</header>" +
      '<div class="toolbar" role="region" aria-label="Checklist tools">' +
      '<div class="upload-briefing">' +
      '<button type="button" id="briefing-btn" class="btn btn-primary btn-upload">Upload briefing</button>' +
      '<p class="upload-help">Creates a new checklist and fills in the webinar details from your brief (.docx).</p>' +
      "</div>" +
      '<div class="segment checklist-only" role="group" aria-label="Filter by owner">' +
      '<button type="button" id="filter-all">All</button>' +
      '<button type="button" id="filter-elina">Elina</button>' +
      '<button type="button" id="filter-lisa">Lisa</button>' +
      "</div>" +
      '<label class="toggle checklist-only" for="hide-completed"><input id="hide-completed" type="checkbox"> Hide completed</label>' +
      '<div class="toolbar-actions">' +
      '<button type="button" id="export-btn" class="btn">Export</button>' +
      '<button type="button" id="import-btn" class="btn">Import</button>' +
      '<button type="button" id="print-btn" class="btn">Print</button>' +
      '<button type="button" id="copy-btn" class="btn">Copy as text</button>' +
      '<button type="button" id="presets-btn" class="btn">Presets</button>' +
      "</div>" +
      '<p id="view-note" class="view-note checklist-only"></p>' +
      '<p id="status" class="status" role="status" aria-live="polite"></p>' +
      "</div>" +
      '<main id="main" tabindex="-1">' +
      '<div class="tablist" role="tablist" aria-label="Webinar sections">' +
      '<button type="button" id="tab-checklist" class="tab" role="tab" aria-selected="true" aria-controls="panel-checklist">Checklist</button>' +
      '<button type="button" id="tab-details" class="tab" role="tab" aria-selected="false" aria-controls="panel-details" tabindex="-1">Webinar details</button>' +
      "</div>" +
      '<div id="panel-checklist" role="tabpanel" aria-labelledby="tab-checklist">' +
      '<p class="compact-header"><span id="compact-summary"></span> <button type="button" id="edit-details" class="summary-edit">Edit details</button></p>' +
      '<p id="next-target" class="next-target"></p>' +
      '<details id="roles" class="roles"><summary>Roles</summary><div id="roles-body"></div></details>' +
      '<nav id="jump" class="jump" aria-label="Sections"></nav>' +
      '<div id="sections"></div>' +
      '<section id="decisions" aria-labelledby="decisions-heading"></section>' +
      "</div>" +
      '<div id="panel-details" class="panel" role="tabpanel" aria-labelledby="tab-details" hidden>' +
      '<form id="webinar-form" autocomplete="off">' +
      '<div class="panel-head"><h2>This webinar</h2><div class="panel-actions">' +
      '<button type="button" id="duplicate-btn" class="btn">Duplicate</button>' +
      '<button type="button" id="archive-btn" class="btn">Archive</button>' +
      '<button type="button" id="delete-btn" class="btn danger">Delete</button>' +
      "</div></div>" +
      '<p id="archive-banner" class="banner" hidden></p>' +
      '<div class="fields">' +
      '<div class="field field-wide"><label for="webinar-name">Webinar</label><input id="webinar-name" type="text" autocomplete="off" placeholder="Name of this webinar"></div>' +
      '<div class="field"><label for="event-date">Event date</label><input id="event-date" type="date"><p id="date-warning" class="field-hint" hidden></p></div>' +
      '<div class="field"><label for="time-et">Time (ET) <span class="optional">(optional)</span></label><input id="time-et" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="cvent-event">Cvent event/template</label><input id="cvent-event" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="marketing-owner">Marketing owner</label><input id="marketing-owner" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="event-code">Cvent code <span class="optional">(optional)</span></label><input id="event-code" type="text" autocomplete="off"></div>' +
      '<div class="field"><label for="event-category">HIS event category</label><select id="event-category">' +
      '<option value="">Not set</option><option>CDI Innovation</option><option>Quality</option><option>Spanish</option><option>Italian</option><option>Other</option>' +
      "</select></div>" +
      '<div class="field field-wide"><label for="landing-page">Landing page link <span class="optional">(optional)</span></label>' +
      '<div class="landing-row"><input id="landing-page" type="url" inputmode="url" placeholder="https://" autocomplete="off" spellcheck="false">' +
      '<a id="landing-open" class="btn" target="_blank" rel="noopener noreferrer" hidden>Open</a></div>' +
      '<p id="landing-hint" class="field-hint" hidden>Use an http or https link.</p></div>' +
      "</div>" +
      '<div class="link-row">' +
      '<button type="button" id="copy-webinar-link" class="btn">Copy link</button>' +
      '<button type="button" id="copy-share-link" class="btn">Copy share link</button>' +
      '<p class="fine">The share link contains this webinar\'s details, including names, emails, and campaign fields.</p>' +
      "</div></form>" +
      '<div id="type-presets"></div>' +
      '<h2>Webinar details</h2>' +
      '<p class="fine">Parsed from the briefing. This is not part of the checklist.</p>' +
      '<fieldset class="brief-settings"><legend>Certificates and polls</legend>' +
      '<div class="setting-row"><span id="certificates-label">Certificates of completion</span>' +
      '<div role="radiogroup" aria-labelledby="certificates-label">' +
      '<label><input type="radio" name="certificates" value="yes"> Yes</label>' +
      '<label><input type="radio" name="certificates" value="no"> No</label>' +
      '<label><input type="radio" name="certificates" value=""> Not set</label></div></div>' +
      '<div class="setting-row"><span id="polls-label">Use polls during the event</span>' +
      '<div role="radiogroup" aria-labelledby="polls-label">' +
      '<label><input type="radio" name="polls" value="yes"> Yes</label>' +
      '<label><input type="radio" name="polls" value="no"> No</label>' +
      '<label><input type="radio" name="polls" value=""> Not set</label></div></div>' +
      '<div class="field"><label for="poll-questions">Poll questions (if yes)</label>' +
      '<textarea id="poll-questions" rows="3" spellcheck="true"></textarea></div></fieldset>' +
      '<div id="import-summary" class="summary" hidden></div>' +
      '<div id="briefing-panel"><h3>Briefing details</h3><div id="briefing-body"></div></div>' +
      '<details id="schedule-help"><summary>How target dates are calculated</summary><ol id="schedule-list"></ol>' +
      '<p class="fine">A section is overdue when it still has open visible items after its target day. Items hidden because certificates or polls are set to No are not counted. Business-day targets skip weekends. Holidays are not skipped.</p></details>' +
      "</div>" +
      "</main>" +
      '<footer class="site-footer"><p>Solventum HIS Marketing Ops. Checklist progress is saved in this browser only. Export a JSON file before switching computers or clearing site data.</p></footer>' +
      '<input id="import-file" class="visually-hidden" type="file" accept="application/json,.json" tabindex="-1" aria-hidden="true">' +
      '<input id="briefing-file" class="visually-hidden" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" tabindex="-1" aria-hidden="true">' +
      '<dialog id="confirm-dialog" aria-labelledby="confirm-title" aria-describedby="confirm-body">' +
      '<h2 id="confirm-title"></h2><p id="confirm-body"></p>' +
      '<div class="dialog-actions"><button type="button" id="confirm-cancel" class="btn">Cancel</button>' +
      '<button type="button" id="confirm-ok" class="btn solid-danger">Delete webinar</button></div></dialog>' +
      '<dialog id="presets-dialog" aria-labelledby="presets-title">' +
      '<h2 id="presets-title">Presets</h2>' +
      '<p class="fine">Patterns and moderator lists stay in this browser. JSON export includes them. Share links do not.</p>' +
      '<div id="presets-editor"></div>' +
      '<div class="dialog-actions"><button type="button" id="presets-close" class="btn">Close</button></div></dialog>';

    const list = document.getElementById("schedule-list");
    checklist.sections.forEach(function (section) {
      sectionScheduleList(section).forEach(function (sched) {
        list.append(h("li", {}, h("strong", { text: section.number + ". " + shortTitle(section.title) + ". " }), h("span", { text: sched.label + ". " + sched.reason })));
      });
    });
    const rolesBody = document.getElementById("roles-body");
    (checklist.roles || []).forEach(function (role) {
      rolesBody.append(h("p", {}, h("strong", { text: role.title + ". " }), role.text));
    });

    bind();
    if (location.hash.indexOf("#/s/") === 0 || location.hash.indexOf("#/w/") === 0) applyRoute();
    else {
      renderAll();
      save();
    }
    syncHeaderOffset();
    window.addEventListener("resize", syncHeaderOffset);
    window.addEventListener("hashchange", applyRoute);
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
      ["time-et", "timeEt"],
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
          setBriefingValue(current(), "descriptions", "title", event.target.value);
          renderSwitcher();
          document.title = displayName(current()) + " · Cvent Webinar Checklist";
        }
        if (pair[1] === "timeEt") setBriefingValue(current(), "dates", "time", event.target.value);
        if (pair[1] === "eventDate") {
          setBriefingValue(current(), "dates", "date", event.target.value);
          if (current().briefing) current().briefing.dateWarning = "";
          applyTypePresets(current(), { refreshModerators: false });
          renderChecklist();
          renderDateWarning(current());
          renderTypePresets(current());
        }
        if (pair[1] === "landingPage") syncLanding();
        if (pair[1] === "name" || pair[1] === "eventDate" || pair[1] === "eventCode") renderCompact(current());
      });
    });
    document.getElementById("event-category").addEventListener("change", function (event) {
      const webinar = current();
      if (!webinar.settings) webinar.settings = { certificates: "", polls: "", pollQuestions: "", category: "" };
      webinar.settings.category = event.target.value;
      applyTypePresets(webinar, { refreshModerators: true });
      touch();
      save();
      renderChecklist();
      renderTypePresets(webinar);
    });
    document.getElementById("edit-details").addEventListener("click", function () {
      setTab("details");
      document.getElementById("webinar-name").focus();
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
    function openBriefingPicker() {
      document.getElementById("briefing-file").click();
    }
    document.getElementById("briefing-btn").addEventListener("click", openBriefingPicker);
    document.getElementById("upload-briefing-list").addEventListener("click", function () {
      closeSwitcher();
      openBriefingPicker();
    });
    document.getElementById("briefing-file").addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (file) importBriefing(file);
    });
    document.getElementById("copy-webinar-link").addEventListener("click", copyWebinarLink);
    document.getElementById("copy-share-link").addEventListener("click", copyShareLink);
    document.getElementById("import-summary").addEventListener("click", function (event) {
      if (event.target.id !== "dismiss-summary") return;
      if (current().importSummary) current().importSummary.dismissed = true;
      save();
      renderSummary(current());
    });
    document.getElementById("briefing-body").addEventListener("input", onBriefingEdit);
    document.getElementById("tab-checklist").addEventListener("click", function () { setTab("checklist"); });
    document.getElementById("tab-details").addEventListener("click", function () { setTab("details"); });
    document.querySelector(".tablist").addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const next = event.key === "End" || event.key === "ArrowRight" ? "details" : "checklist";
      if (event.key === "ArrowRight" && currentTab === "details") return;
      if (event.key === "ArrowLeft" && currentTab === "checklist") return;
      const target = event.key === "Home" || event.key === "ArrowLeft" ? "checklist" : "details";
      setTab(target);
      document.getElementById(target === "details" ? "tab-details" : "tab-checklist").focus();
    });
    document.getElementById("panel-details").addEventListener("change", function (event) {
      if (event.target.name !== "certificates" && event.target.name !== "polls") return;
      const webinar = current();
      if (!webinar.settings) webinar.settings = { certificates: "", polls: "", pollQuestions: "" };
      webinar.settings[event.target.name] = event.target.value;
      touch(webinar);
      save();
      renderChecklist();
    });
    document.getElementById("poll-questions").addEventListener("input", function (event) {
      const webinar = current();
      if (!webinar.settings) webinar.settings = { certificates: "", polls: "", pollQuestions: "" };
      webinar.settings.pollQuestions = event.target.value;
      const existing = webinar.notes["s4-g2-i1"] || "";
      if (!existing || existing.indexOf("Poll questions:") === 0) {
        if (event.target.value) webinar.notes["s4-g2-i1"] = "Poll questions:\n" + event.target.value;
        else delete webinar.notes["s4-g2-i1"];
      }
      touch(webinar);
      save();
      renderChecklist();
    });
    document.getElementById("print-btn").addEventListener("click", printChecklist);
    document.getElementById("presets-btn").addEventListener("click", function () {
      renderPresetsEditor();
      document.getElementById("presets-dialog").showModal();
    });
    document.getElementById("presets-close").addEventListener("click", function () {
      document.getElementById("presets-dialog").close();
    });
    document.getElementById("presets-editor").addEventListener("input", onPresetLibraryInput);
    document.getElementById("presets-editor").addEventListener("click", onPresetLibraryClick);
    document.getElementById("type-presets").addEventListener("input", onWebinarPresetInput);
    document.getElementById("type-presets").addEventListener("change", function (event) {
      onWebinarPresetInput(event);
      if (event.target.dataset && (event.target.dataset.presetField || event.target.dataset.promo)) renderTypePresets(current());
    });
    document.getElementById("type-presets").addEventListener("click", onWebinarPresetClick);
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

  function noteField(id, labelText, webinar) {
    const noteId = "note-" + id;
    const area = h("textarea", { id: noteId, rows: "2", placeholder: "Add a note", "data-note": id, spellcheck: "true" });
    area.value = (webinar.notes && webinar.notes[id]) || "";
    return h("div", { class: "note" },
      h("label", { htmlFor: noteId }, "Note", h("span", { class: "visually-hidden", text: " for " + labelText })),
      area
    );
  }

  function briefingField(sections, sectionId, key) {
    const section = (sections || []).filter(function (item) { return item.id === sectionId; })[0];
    if (!section || !section.fields) return null;
    return section.fields.filter(function (item) { return item.key === key; })[0] || null;
  }

  function setBriefingValue(webinar, sectionId, key, value) {
    if (!webinar.briefing) return;
    const item = briefingField(webinar.briefing.sections, sectionId, key);
    if (item) item.value = value;
    const selector = '[data-briefing-section="' + sectionId + '"][data-briefing-key="' + key + '"]';
    const input = document.querySelector(selector);
    if (input && document.activeElement !== input) input.value = value;
  }

  function syncLinkedFields(webinar) {
    if (!webinar.briefing) return;
    const sections = webinar.briefing.sections;
    const titleItem = briefingField(sections, "descriptions", "title");
    const timeItem = briefingField(sections, "dates", "time");
    const dateItem = briefingField(sections, "dates", "date");
    const dryItem = briefingField(sections, "dates", "dryRun");
    if (titleItem) webinar.fields.name = titleItem.value;
    if (timeItem) webinar.fields.timeEt = timeItem.value;
    const dateText = dateItem ? dateItem.value : "";
    const dryText = dryItem ? dryItem.value : "";
    if (!dateItem && !dryItem) return;
    if (dateItem) {
      const parsed = window.Briefing.parseEventDate(dateText);
      if (dateText && !parsed) {
        webinar.fields.eventDate = "";
        webinar.briefing.dateWarning = 'Could not read the event date from "' + dateText + '". It was left blank.';
      } else {
        webinar.fields.eventDate = parsed;
        webinar.briefing.dateWarning = "";
      }
    }
    const dry = window.Briefing.parseEventDate(dryText);
    if (dry) {
      webinar.scheduleOverrides = Object.assign({}, webinar.scheduleOverrides, { s8: dry });
    } else if (webinar.scheduleOverrides) {
      delete webinar.scheduleOverrides.s8;
      if (!Object.keys(webinar.scheduleOverrides).length) webinar.scheduleOverrides = null;
    }
  }

  function refreshCounts(webinar) {
    if (!webinar.briefing) return;
    ["long", "short"].forEach(function (key) {
      const node = document.querySelector('[data-count-for="' + key + '"]');
      const item = briefingField(webinar.briefing.sections, "descriptions", key);
      if (!node || !item) return;
      const count = window.Briefing.cventLength(item.value);
      const over = key === "short" && item.value && count > 550;
      node.className = "char-count" + (over ? " is-over" : "");
      node.textContent = over
        ? count + " characters. Over the 550-character calendar limit."
        : count + (key === "short" ? " characters of 550 for the calendar invite." : " characters.");
    });
  }

  function renderDateWarning(webinar) {
    const node = document.getElementById("date-warning");
    const warning = webinar.briefing && webinar.briefing.dateWarning;
    node.hidden = !warning;
    node.textContent = warning || "";
  }

  function renderSummary(webinar) {
    const node = document.getElementById("import-summary");
    const summary = webinar.importSummary;
    if (!summary || summary.dismissed) {
      node.hidden = true;
      node.replaceChildren();
      return;
    }
    node.hidden = false;
    const kids = [h("h3", { text: "From the briefing" })];
    if (summary.filled && summary.filled.length) {
      kids.push(h("p", {}, h("strong", { text: "Filled: " }), summary.filled.join(", ") + "."));
    }
    if (summary.toFill && summary.toFill.length) {
      kids.push(h("p", {}, h("strong", { text: "To fill in: " }), summary.toFill.join(", ") + "."));
    }
    if (summary.missing && summary.missing.length) {
      kids.push(h("p", {}, h("strong", { text: "Missing: " }), summary.missing.join(", ") + "."));
    } else {
      kids.push(h("p", {}, h("strong", { text: "Missing: " }), "none."));
    }
    (summary.warnings || []).forEach(function (warning) {
      kids.push(h("p", { class: "summary-warn", text: warning }));
    });
    kids.push(h("button", { type: "button", id: "dismiss-summary", class: "btn" }, "Dismiss"));
    node.replaceChildren.apply(node, kids);
  }

  function briefingControl(sectionId, item, speakerIndex) {
    const multiline = item.multiline || (item.value && item.value.length > 80);
    const slug = String(item.label || item.key || "field").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "field";
    const controlId = "bf-" + sectionId + "-" + (speakerIndex != null ? speakerIndex + "-" : "") + slug;
    const attrs = {
      id: controlId,
      "data-briefing-section": sectionId,
      "data-briefing-key": item.key,
      spellcheck: "true",
    };
    if (speakerIndex != null) attrs["data-speaker-index"] = String(speakerIndex);
    const control = multiline
      ? h("textarea", Object.assign({ rows: "4" }, attrs))
      : h("input", Object.assign({ type: "text", autocomplete: "off" }, attrs));
    control.value = item.value || "";
    const count = sectionId === "descriptions" && (item.key === "long" || item.key === "short")
      ? (function () {
        const n = window.Briefing.cventLength(item.value || "");
        const over = item.key === "short" && item.value && n > 550;
        return h("p", {
          class: "char-count" + (over ? " is-over" : ""),
          "data-count-for": item.key,
          text: over
            ? n + " characters. Over the 550-character calendar limit."
            : n + (item.key === "short" ? " characters of 550 for the calendar invite." : " characters."),
        });
      })()
      : null;
    return h("div", { class: "field" + (item.placeholder ? " is-placeholder" : "") },
      h("label", { htmlFor: controlId, text: item.label || item.key }),
      control,
      item.placeholder ? h("p", { class: "char-count is-over", text: "Not yet filled. The briefing still had the template placeholder." }) : null,
      count
    );
  }

  function renderBriefing(webinar) {
    const body = document.getElementById("briefing-body");
    muteBriefing = true;
    if (!webinar.briefing) {
      body.replaceChildren(h("p", { class: "fine", text: "No briefing has been uploaded for this webinar." }));
      muteBriefing = false;
      return;
    }
    const root = h("div", { class: "briefing-sections" });
    (webinar.briefing.sections || []).forEach(function (section) {
      const block = h("section", { class: "briefing-section" }, h("h3", { text: section.title }));
      if (section.speakers) {
        if (!section.speakers.length) block.append(h("p", { class: "fine", text: "No speakers in the briefing." }));
        section.speakers.forEach(function (speaker, index) {
          const group = h("fieldset", { class: "speaker-fields" }, h("legend", { text: "Speaker " + (index + 1) }));
          speaker.fields.forEach(function (item) { group.append(briefingControl(section.id, item, index)); });
          block.append(group);
        });
      }
      (section.fields || []).forEach(function (item) { block.append(briefingControl(section.id, item, null)); });
      if (section.columns && section.columns.length) {
        const table = h("table", { class: "briefing-grid" });
        table.append(h("thead", {}, h("tr", {}, section.columns.map(function (column) {
          return h("th", { scope: "col", text: column });
        }))));
        const tbody = h("tbody");
        (section.rows || []).forEach(function (row, rowIndex) {
          tbody.append(h("tr", {}, row.map(function (value, colIndex) {
            const controlId = "bf-" + section.id + "-" + rowIndex + "-" + colIndex;
            const input = h("input", {
              type: "text",
              id: controlId,
              autocomplete: "off",
              "aria-label": section.columns[colIndex] + ", row " + (rowIndex + 1),
              "data-briefing-section": section.id,
              "data-briefing-row": String(rowIndex),
              "data-briefing-col": String(colIndex),
            });
            input.value = value || "";
            return h("td", {}, input);
          })));
        });
        table.append(tbody);
        block.append(table);
      }
      root.append(block);
    });
    body.replaceChildren(root);
    muteBriefing = false;
  }

  function applyTabUi() {
    const details = currentTab === "details";
    document.body.dataset.tab = details ? "details" : "checklist";
    const checklistTab = document.getElementById("tab-checklist");
    const detailsTab = document.getElementById("tab-details");
    checklistTab.setAttribute("aria-selected", details ? "false" : "true");
    detailsTab.setAttribute("aria-selected", details ? "true" : "false");
    checklistTab.tabIndex = details ? -1 : 0;
    detailsTab.tabIndex = details ? 0 : -1;
    document.getElementById("panel-checklist").hidden = details;
    document.getElementById("panel-details").hidden = !details;
  }

  function setTab(tab) {
    currentTab = tab === "details" ? "details" : "checklist";
    applyTabUi();
    syncRoute();
  }

  function renderSettings(webinar) {
    const settings = webinar.settings || { certificates: "", polls: "", pollQuestions: "" };
    document.querySelectorAll('input[name="certificates"]').forEach(function (input) {
      input.checked = input.value === (settings.certificates || "");
    });
    document.querySelectorAll('input[name="polls"]').forEach(function (input) {
      input.checked = input.value === (settings.polls || "");
    });
    setIfIdle("poll-questions", settings.pollQuestions || "");
  }

  function onBriefingEdit(event) {
    const input = event.target;
    if (!input.dataset || !input.dataset.briefingSection) return;
    const webinar = current();
    if (!webinar.briefing) return;
    const section = webinar.briefing.sections.filter(function (item) { return item.id === input.dataset.briefingSection; })[0];
    if (!section) return;
    if (input.dataset.briefingKey) {
      const list = input.dataset.speakerIndex != null
        ? section.speakers[Number(input.dataset.speakerIndex)].fields
        : section.fields;
      const item = list.filter(function (entry) { return entry.key === input.dataset.briefingKey; })[0];
      if (item) item.value = input.value;
    } else if (input.dataset.briefingCol != null) {
      section.rows[Number(input.dataset.briefingRow)][Number(input.dataset.briefingCol)] = input.value;
    }
    syncLinkedFields(webinar);
    refreshCounts(webinar);
    touch(webinar);
    save();
    muteForm = true;
    setIfIdle("webinar-name", webinar.fields.name);
    setIfIdle("event-date", webinar.fields.eventDate);
    setIfIdle("time-et", webinar.fields.timeEt);
    muteForm = false;
    renderDateWarning(webinar);
    if (input.dataset.briefingKey === "date" || input.dataset.briefingKey === "dryRun" || input.dataset.briefingKey === "title" || input.dataset.briefingKey === "time") {
      renderSwitcher();
      document.title = displayName(webinar) + " · Cvent Webinar Checklist";
      renderChecklist();
    }
  }

  function setIfIdle(id, value) {
    const node = document.getElementById(id);
    if (node && document.activeElement !== node) node.value = value || "";
  }

  function pageLink(hash) {
    return location.origin + location.pathname + location.search + hash;
  }

  function syncRoute() {
    if (holdRoute) return;
    const suffix = currentTab === "details" ? "/details" : "";
    const next = "#/w/" + current().id + suffix;
    if (location.hash !== next) history.replaceState(null, "", next);
  }

  async function applyRoute() {
    const hash = location.hash || "";
    if (hash.indexOf("#/s/") === 0) {
      const payload = hash.slice(4);
      holdRoute = true;
      renderAll();
      save();
      holdRoute = false;
      await offerShare(decodeURIComponent(payload));
      return;
    }
    const match = hash.match(/^#\/w\/([^/]+)(\/details)?$/);
    if (match) {
      currentTab = match[2] ? "details" : "checklist";
      const id = decodeURIComponent(match[1]);
      if (state.webinars.some(function (webinar) { return webinar.id === id; })) state.activeId = id;
      else setStatus("That checklist link isn't in this browser. Use a share link to import it here.");
    }
    renderAll();
    save();
  }

  async function offerShare(payload) {
    let data;
    try {
      data = await window.Briefing.decodeShare(payload);
    } catch (error) {
      setStatus("That share link could not be read.");
      syncRoute();
      return;
    }
    const imported = normalizeWebinar(data);
    if (!imported) {
      setStatus("That share link did not contain a checklist.");
      syncRoute();
      return;
    }
    const name = imported.fields.name.trim() || "Untitled webinar";
    const ok = await askConfirm({
      title: "Import this shared checklist?",
      body: 'Import "' + name + '" as a new checklist in this browser? This share link contains the webinar\'s details.',
      confirmLabel: "Import checklist",
      danger: false,
    });
    if (!ok) {
      syncRoute();
      return;
    }
    dropUntouchedWebinar();
    imported.id = newId();
    imported.archived = false;
    imported.createdAt = new Date().toISOString();
    imported.updatedAt = imported.createdAt;
    state.webinars.push(imported);
    state.activeId = imported.id;
    save();
    renderAll();
    setStatus("Imported the shared checklist into this browser.");
  }

  async function copyWebinarLink() {
    const suffix = currentTab === "details" ? "/details" : "";
    const link = pageLink("#/w/" + current().id + suffix);
    await copyText(link);
    setStatus("Copied the link to this checklist.");
  }

  async function copyShareLink() {
    try {
      const shared = JSON.parse(JSON.stringify(current()));
      delete shared.presetLibrary;
      const payload = await window.Briefing.encodeShare(shared);
      const link = pageLink("#/s/" + payload);
      await copyText(link);
      setStatus("Copied a share link. It contains this webinar's details.");
    } catch (error) {
      setStatus("Could not build a share link in this browser.");
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      const area = h("textarea", { readonly: "true" });
      area.value = text;
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
  }

  function dropUntouchedWebinar() {
    if (state.webinars.length !== 1) return;
    const only = state.webinars[0];
    const empty = !only.fields.name && !only.fields.eventDate && !only.fields.timeEt && !only.briefing && !only.importSummary;
    const noWork = !Object.keys(only.notes).length && !Object.keys(only.checks).length && !Object.keys(only.decisions).length;
    if (empty && noWork) state.webinars = [];
  }

  async function importBriefing(file) {
    if (!window.DocxRead || !window.Briefing) {
      setStatus("The briefing reader did not load.");
      return;
    }
    let built;
    try {
      const blocks = await window.DocxRead.readDocx(await file.arrayBuffer());
      built = window.Briefing.interpretBlocks(blocks);
    } catch (error) {
      setStatus(error && error.message ? error.message : "Could not read that Word file.");
      return;
    }
    if (!built.summary.filled.length && !built.summary.missing.length) {
      setStatus("That Word file does not look like a Cvent webinar briefing.");
      return;
    }
    dropUntouchedWebinar();
    const webinar = blankWebinar();
    webinar.fields.name = built.fields.name;
    webinar.fields.eventDate = built.fields.eventDate;
    webinar.fields.timeEt = window.Briefing.formatTimeRange(built.fields.timeStart, built.fields.timeEnd).replace(/\s*ET$/, "");
    webinar.notes = built.notes;
    webinar.scheduleOverrides = built.scheduleOverrides;
    webinar.briefing = built.briefing;
    webinar.importSummary = built.summary;
    webinar.settings = built.settings || webinar.settings;
    if (built.category) webinar.settings.category = built.category;
    applyTypePresets(webinar, { refreshModerators: true, facts: built.campaignFacts || null });
    currentTab = "details";
    state.webinars.push(webinar);
    state.activeId = webinar.id;
    touch(webinar);
    save();
    renderAll();
    const summary = document.getElementById("import-summary");
    if (summary) summary.scrollIntoView({ block: "nearest" });
    setStatus("Uploaded the briefing. Created a new checklist and filled in the webinar details. No boxes were checked.");
  }

  function fillForm(webinar) {
    muteForm = true;
    document.getElementById("webinar-name").value = webinar.fields.name;
    document.getElementById("event-date").value = webinar.fields.eventDate;
    document.getElementById("time-et").value = webinar.fields.timeEt || "";
    document.getElementById("cvent-event").value = webinar.fields.cventEvent;
    document.getElementById("marketing-owner").value = webinar.fields.marketingOwner;
    document.getElementById("event-code").value = webinar.fields.eventCode;
    const category = document.getElementById("event-category");
    if (category) category.value = (webinar.settings && webinar.settings.category) || "";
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
    if (!isShown(item.showWhen, webinar)) return null;
    const subs = (item.subs || []).filter(function (sub) {
      return isShown(sub.showWhen || item.showWhen, webinar);
    });
    if (item.subs && item.subs.length && !subs.length) return null;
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
        needsConfirm(item.showWhen, webinar) ? h("span", { class: "confirm-tag", text: "Confirm in brief" }) : null,
        subs.length ? h("span", { class: "visually-hidden", text: " Checking this marks every part below." }) : null
      ),
      (item.sources || []).length ? h("span", { class: "sources" }, item.sources.map(sourceLink)) : null,
      (item.actions || []).length ? h("span", { class: "item-actions" }, item.actions.map(actionLink)) : null
    );
    if (item.schedule && item.schedule.label) {
      line.append(h("span", { class: "due-chip", text: item.schedule.label }));
    }

    let subList = null;
    if (subs.length) {
      subList = h("ul", { class: "subs" });
      subs.forEach(function (sub) {
        if (prefs.hideCompleted && webinar.checks[sub.id]) return;
        const subBox = h("input", { type: "checkbox", id: "check-" + sub.id, "data-id": sub.id });
        subBox.checked = webinar.checks[sub.id] === true;
        const subChildren = [h("label", { class: "check" }, subBox, h("span", { class: "item-text", text: sub.text }), needsConfirm(sub.showWhen, webinar) ? h("span", { class: "confirm-tag", text: "Confirm in brief" }) : null)];
        if (webinar.notes[sub.id]) subChildren.push(noteField(sub.id, sub.text, webinar));
        subList.append(h("li", {}, subChildren));
      });
    }

    const note = noteField(item.id, itemPlain(item), webinar);

    return h("li", { class: "item", "data-item": item.id }, line, subList, note);
  }

  function renderCompact(webinar) {
    const node = document.getElementById("compact-summary");
    if (!node) return;
    const date = schedule.parseISODate(webinar.fields.eventDate);
    const when = date ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "No event date";
    const code = (webinar.fields.eventCode || "").trim() || "No Cvent code";
    node.textContent = displayName(webinar) + " · " + when + " · " + code;
  }

  function renderTemplateLine(webinar) {
    const category = (webinar.settings && webinar.settings.category) || "";
    const view = window.WebinarPresets
      ? window.WebinarPresets.templateLines(presetLibrary, category)
      : { mode: "all", lines: [] };
    const line = h("p", { class: "template-line" + (view.mode === "one" ? " is-set" : "") });
    if (view.mode === "planner") {
      line.textContent = view.text;
      return line;
    }
    if (view.mode === "one") {
      const stored = webinar.generated && webinar.generated.templateName;
      const name = stored && stored.value ? stored.value : view.name;
      line.append(h("span", { class: "template-label", text: "Template" }));
      line.append(h("strong", { class: "template-name", text: name }));
      return line;
    }
    line.append(h("span", { class: "template-label", text: "Choose the template: " }));
    view.lines.forEach(function (choice, index) {
      if (index) line.append(h("span", { text: " · " }));
      line.append(h("span", { text: choice.label + " — " + choice.name }));
    });
    return line;
  }

  function renderChecklist() {
    const webinar = current();
    syncFilterUi();
    renderSwitcher();
    renderCompact(webinar);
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
      if (!sectionCount.total && !(section.notes && section.notes.length)) return;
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

      if (section.number === 2) article.append(renderTemplateLine(webinar));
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

  function onWebinarPresetInput(event) {
    const webinar = current();
    const gen = webinar.generated;
    if (!gen) return;
    const target = event.target;
    if (target.dataset.presetField && gen[target.dataset.presetField]) {
      gen[target.dataset.presetField].value = target.value;
      gen[target.dataset.presetField].origin = "edited";
    }
    if (target.dataset.promo) {
      const row = gen.promos.filter(function (item) { return item.key === target.dataset.promo; })[0];
      if (row && target.dataset.part) {
        row[target.dataset.part] = target.value;
        const originKey = target.dataset.part === "sendDate" ? "sendOrigin" : target.dataset.part + "Origin";
        row[originKey] = "edited";
      }
    }
    if (target.dataset.modName || target.dataset.modEmail) {
      const id = target.dataset.modName || target.dataset.modEmail;
      const row = gen.moderators.filter(function (item) { return item.id === id; })[0];
      if (row) {
        if (target.dataset.modName) row.name = target.value;
        if (target.dataset.modEmail) row.email = target.value;
        row.origin = "edited";
        gen.moderatorsTouched = true;
      }
    }
    if (target.dataset.modInclude) {
      const row = gen.moderators.filter(function (item) { return item.id === target.dataset.modInclude; })[0];
      if (row) row.included = target.checked;
      gen.moderatorsTouched = true;
    }
    touch(webinar);
    save();
  }

  function onWebinarPresetClick(event) {
    const webinar = current();
    const button = event.target.closest("button");
    if (!button || !webinar.generated) return;
    if (button.dataset.presetReset) {
      window.WebinarPresets.resetField(webinar, presetLibrary, button.dataset.presetReset);
      renderTypePresets(webinar);
      save();
      return;
    }
    if (button.dataset.promoReset) {
      window.WebinarPresets.resetPromo(webinar, presetLibrary, button.dataset.promoReset, button.dataset.part);
      renderTypePresets(webinar);
      save();
      return;
    }
    if (button.id === "add-moderator") {
      webinar.generated.moderators.push({
        id: "mod-" + Date.now().toString(36),
        name: "",
        email: "",
        included: true,
        origin: "edited",
      });
      webinar.generated.moderatorsTouched = true;
      renderTypePresets(webinar);
      save();
    }
  }

  function onPresetLibraryInput(event) {
    const target = event.target;
    const type = target.dataset.patternType || target.dataset.libModType;
    if (!type || !presetLibrary.patterns[type]) return;
    if (target.dataset.patternField) {
      presetLibrary.patterns[type][target.dataset.patternField] = target.value;
    }
    if (target.dataset.patternEmail != null && target.dataset.patternPart) {
      const email = presetLibrary.patterns[type].emails[Number(target.dataset.patternEmail)];
      if (email) email[target.dataset.patternPart] = target.value;
    }
    if (target.dataset.libModIndex != null && target.dataset.libModPart) {
      const mod = presetLibrary.moderators[type][Number(target.dataset.libModIndex)];
      if (mod) mod[target.dataset.libModPart] = target.value;
    }
    savePresetLibrary();
    const webinar = current();
    applyTypePresets(webinar, { refreshModerators: !webinar.generated || !webinar.generated.moderatorsTouched });
    renderTypePresets(webinar);
  }

  function onPresetLibraryClick(event) {
    const button = event.target.closest("button");
    if (!button) return;
    const type = button.dataset.resetPatterns || button.dataset.libModAdd || button.dataset.libModRemove;
    if (!type) return;
    if (button.dataset.resetPatterns) {
      const fresh = window.WebinarPresets.defaultLibrary().patterns[type];
      presetLibrary.patterns[type] = JSON.parse(JSON.stringify(fresh));
    }
    if (button.dataset.libModAdd) {
      presetLibrary.moderators[type].push({ name: "", email: "" });
    }
    if (button.dataset.libModRemove) {
      presetLibrary.moderators[type].splice(Number(button.dataset.libModIndex), 1);
    }
    savePresetLibrary();
    renderPresetsEditor();
    const webinar = current();
    applyTypePresets(webinar, { refreshModerators: !(webinar.generated && webinar.generated.moderatorsTouched) });
    renderTypePresets(webinar);
    save();
  }

  function applyTypePresets(webinar, options) {
    if (!window.WebinarPresets || !presetLibrary || !webinar) return;
    window.WebinarPresets.applyGenerated(webinar, presetLibrary, options && options.facts, {
      refreshModerators: !!(options && options.refreshModerators),
    });
  }

  function presetTag(origin, value) {
    if (origin !== "preset" || !value) return null;
    return h("span", { class: "preset-tag", text: "from preset" });
  }

  function renderTypePresets(webinar) {
    const root = document.getElementById("type-presets");
    if (!root) return;
    const gen = webinar && webinar.generated;
    if (!gen || !window.WebinarPresets) {
      root.replaceChildren();
      return;
    }
    const category = (webinar.settings && webinar.settings.category) || "";
    const pattern = category && presetLibrary.patterns[category] ? presetLibrary.patterns[category] : null;
    const block = h("section", { class: "type-presets", "aria-label": "Type presets" });
    block.append(renderTemplateLine(webinar));
    if (gen.templateName && category && category !== "Other") {
      const templateInput = h("input", { id: "preset-templateName", type: "text", "data-preset-field": "templateName", autocomplete: "off" });
      templateInput.value = gen.templateName.value || "";
      const templateRow = h("div", { class: "preset-field" },
        h("label", { htmlFor: "preset-templateName", text: "Cvent template" }),
        templateInput,
        presetTag(gen.templateName.origin, gen.templateName.value)
      );
      if (pattern && pattern.templateName) {
        templateRow.append(h("button", { type: "button", class: "summary-edit", "data-preset-reset": "templateName" }, "Reset"));
      }
      block.append(templateRow);
    }
    block.append(h("h3", { text: "Campaign values" }));
    block.append(h("p", { class: "fine", text: category
      ? "Filled from the " + category + " preset and the event date, unless you edited them or the brief had a real value."
      : "Choose an HIS event category and an event date to fill campaign values from a preset." }));
    [
      ["sfdcName", "SFDC campaign name", !!(pattern && pattern.sfdcName)],
      ["eloquaName", "Eloqua campaign name", !!(pattern && pattern.eloquaName)],
      ["sfdcId", "SFDC campaign ID", false],
    ].forEach(function (spec) {
      const slot = gen[spec[0]];
      const input = h("input", { id: "preset-" + spec[0], type: "text", "data-preset-field": spec[0], autocomplete: "off" });
      input.value = slot.value || "";
      const row = h("div", { class: "preset-field" },
        h("label", { htmlFor: "preset-" + spec[0], text: spec[1] }),
        input,
        presetTag(slot.origin, slot.value)
      );
      if (spec[2]) row.append(h("button", { type: "button", class: "summary-edit", "data-preset-reset": spec[0] }, "Reset"));
      if (spec[0] === "sfdcId") row.append(h("span", { class: "fine", text: "Not generated." }));
      block.append(row);
    });
    block.append(h("h3", { text: "Promotional invites (Eloqua)" }));
    const table = h("table", { class: "promo-table" });
    table.append(h("thead", {}, h("tr", {}, ["Email", "Send date", "Subject", "Preview"].map(function (label) {
      return h("th", { scope: "col", text: label });
    }))));
    const tbody = h("tbody");
    gen.promos.forEach(function (promo) {
      const send = h("input", { type: "text", "data-promo": promo.key, "data-part": "sendDate", "aria-label": promo.label + " send date", autocomplete: "off" });
      const subject = h("input", { type: "text", "data-promo": promo.key, "data-part": "subject", "aria-label": promo.label + " subject", autocomplete: "off" });
      const preview = h("input", { type: "text", "data-promo": promo.key, "data-part": "preview", "aria-label": promo.label + " preview", autocomplete: "off" });
      send.value = promo.sendDate || "";
      subject.value = promo.subject || "";
      preview.value = promo.preview || "";
      tbody.append(h("tr", {},
        h("th", { scope: "row", text: promo.label }),
        h("td", {}, send),
        h("td", {}, subject, presetTag(promo.subjectOrigin, promo.subject), pattern && pattern.emails ? h("button", { type: "button", class: "summary-edit", "data-promo-reset": promo.key, "data-part": "subject" }, "Reset") : null),
        h("td", {}, preview, presetTag(promo.previewOrigin, promo.preview), pattern && pattern.emails ? h("button", { type: "button", class: "summary-edit", "data-promo-reset": promo.key, "data-part": "preview" }, "Reset") : null)
      ));
    });
    table.append(tbody);
    block.append(table);
    block.append(h("h3", { text: "Moderators" }));
    block.append(h("p", { class: "fine", text: "Checked rows are included for this webinar. The standard list for each type is edited in Presets and stays in this browser." }));
    const list = h("ul", { class: "mod-list" });
    if (!gen.moderators.length) list.append(h("li", { class: "fine", text: "No moderators yet." }));
    gen.moderators.forEach(function (mod) {
      const box = h("input", { type: "checkbox", "data-mod-include": mod.id, "aria-label": "Include " + (mod.name || mod.email || "moderator") });
      box.checked = mod.included !== false;
      const name = h("input", { type: "text", "data-mod-name": mod.id, "aria-label": "Moderator name", autocomplete: "off" });
      const email = h("input", { type: "text", "data-mod-email": mod.id, "aria-label": "Moderator email", autocomplete: "off" });
      name.value = mod.name || "";
      email.value = mod.email || "";
      list.append(h("li", {}, box, name, email, presetTag(mod.origin, mod.name || mod.email)));
    });
    block.append(list);
    block.append(h("button", { type: "button", class: "btn", id: "add-moderator" }, "Add moderator"));
    root.replaceChildren(block);
  }

  function renderPresetsEditor() {
    const root = document.getElementById("presets-editor");
    if (!root || !window.WebinarPresets) return;
    root.replaceChildren();
    window.WebinarPresets.PRESET_TYPES.forEach(function (type) {
      const pattern = presetLibrary.patterns[type];
      const section = h("section", { class: "preset-editor-type" }, h("h3", { text: type }));
      [
        ["templateName", "Cvent template name"],
        ["sfdcName", "SFDC campaign name pattern"],
        ["eloquaName", "Eloqua campaign name pattern"],
      ].forEach(function (spec) {
        const input = h("input", { type: "text", "data-pattern-type": type, "data-pattern-field": spec[0], "aria-label": type + " " + spec[1] });
        input.value = pattern[spec[0]] || "";
        section.append(h("label", { class: "preset-field", text: spec[1] }, input));
      });
      pattern.emails.forEach(function (email, index) {
        const subject = h("input", { type: "text", "data-pattern-type": type, "data-pattern-email": String(index), "data-pattern-part": "subject", "aria-label": type + " " + email.label + " subject" });
        const preview = h("input", { type: "text", "data-pattern-type": type, "data-pattern-email": String(index), "data-pattern-part": "preview", "aria-label": type + " " + email.label + " preview" });
        subject.value = email.subject || "";
        preview.value = email.preview || "";
        section.append(h("p", { class: "fine", text: email.label }));
        section.append(h("label", { class: "preset-field", text: "Subject" }, subject));
        section.append(h("label", { class: "preset-field", text: "Preview" }, preview));
      });
      section.append(h("button", { type: "button", class: "btn", "data-reset-patterns": type }, "Reset patterns"));
      section.append(h("h4", { text: "Moderators" }));
      const mods = presetLibrary.moderators[type] || [];
      mods.forEach(function (mod, index) {
        const name = h("input", { type: "text", "data-lib-mod-type": type, "data-lib-mod-index": String(index), "data-lib-mod-part": "name", "aria-label": type + " moderator name" });
        const email = h("input", { type: "text", "data-lib-mod-type": type, "data-lib-mod-index": String(index), "data-lib-mod-part": "email", "aria-label": type + " moderator email" });
        name.value = mod.name || "";
        email.value = mod.email || "";
        section.append(h("div", { class: "mod-edit" }, name, email, h("button", { type: "button", class: "btn", "data-lib-mod-remove": type, "data-lib-mod-index": String(index) }, "Remove")));
      });
      section.append(h("button", { type: "button", class: "btn", "data-lib-mod-add": type }, "Add moderator"));
      root.append(section);
    });
  }

  function renderAll() {
    const webinar = current();
    document.title = displayName(webinar) + " · Cvent Webinar Checklist";
    fillForm(webinar);
    renderTypePresets(webinar);
    renderDateWarning(webinar);
    renderSettings(webinar);
    renderSummary(webinar);
    renderBriefing(webinar);
    applyTabUi();
    renderChecklist();
    renderDecisions(webinar);
    syncRoute();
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
      const visibleSubs = item.subs.filter(function (sub) {
        return isShown(sub.showWhen || item.showWhen, webinar);
      });
      const allOn = visibleSubs.every(function (sub) { return webinar.checks[sub.id] === true; });
      visibleSubs.forEach(function (sub) {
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
      presets: presetLibrary,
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
    if (data.presets && window.WebinarPresets) {
      const loaded = window.WebinarPresets.normalizeLibrary(data.presets);
      presetLibrary.patterns = loaded.patterns;
      presetLibrary.moderators = loaded.moderators;
      webinars.forEach(function (webinar) {
        window.WebinarPresets.applyGenerated(webinar, presetLibrary, null, {});
      });
    }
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
      "Time (ET): " + (fields.timeEt || ""),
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
      const date = sectionTargetDate(section, webinar);
      lines.push("");
      lines.push(section.number + ". " + section.title);
      if (date) {
        let extra = sectionTargetLabel(section, webinar);
        if (sectionIsOverdue(section, webinar, complete)) extra += ", overdue";
        else if (complete) extra += ", complete";
        lines.push("Target: " + schedule.formatLong(date) + " (" + extra + ")");
      } else {
        lines.push("Target: set an event date (" + section.schedule.label + ")");
      }
      section.groups.forEach(function (group) {
        lines.push(group.owner);
        group.items.forEach(function (item) {
          if (!isShown(item.showWhen, webinar)) return;
          const subs = (item.subs || []).filter(function (sub) {
            return isShown(sub.showWhen || item.showWhen, webinar);
          });
          if (item.subs && item.subs.length && !subs.length) return;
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
    lines.push("Webinar details");
    const settings = webinar.settings || {};
    lines.push("Certificates of completion: " + (settings.certificates || "not set"));
    lines.push("Use polls during the event: " + (settings.polls || "not set"));
    if (settings.pollQuestions) lines.push("Poll questions: " + settings.pollQuestions);
    if (webinar.briefing && webinar.briefing.sections) {
      webinar.briefing.sections.forEach(function (section) {
        lines.push("");
        lines.push(section.title);
        (section.fields || []).forEach(function (item) {
          lines.push(item.label + ": " + (item.value || ""));
        });
        (section.speakers || []).forEach(function (speaker, index) {
          lines.push("Speaker " + (index + 1));
          speaker.fields.forEach(function (item) { lines.push(item.label + ": " + (item.value || "")); });
        });
        if (section.columns && section.rows) {
          section.rows.forEach(function (row) { lines.push(row.join(" | ")); });
        }
      });
    }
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
