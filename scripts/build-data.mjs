/* Build checklist-data.js from checklist-source.md.
   Item wording is copied exactly. Semicolons become sub-checkboxes.
   Notes and troubleshooting stay prose. Decisions stay questions. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = process.argv[2] || path.join(root, "checklist-source.md");
const outPath = path.join(root, "checklist-data.js");

function sched(kind, days, label, reason, id) {
  const entry = { kind, days, label, reason };
  if (id) entry.id = id;
  return entry;
}

const SCHEDULES = {
  1: [sched("calendar", -49, "7 weeks before", "Stated on the section: target 7 weeks before.")],
  2: [sched("calendar", -42, "6 weeks before", "Stated on the section: target 6 weeks before.")],
  3: [sched("calendar", -28, "4 weeks before", "Stated on the section: target 4 weeks before.")],
  4: [sched("calendar", -28, "4 weeks before", "Stated on the section: target 4 weeks before.")],
  5: [sched("calendar", -21, "3 weeks before", "Stated on the section: target 3 weeks before.")],
  6: [
    sched("calendar", -21, "Invitations 3 weeks before", "Stated on the section: invitations 3 weeks before.", "invitations"),
    sched("calendar", -14, "Calendar 2 weeks before", "Stated on the section: calendar 2 weeks before.", "calendar"),
  ],
  7: [sched("calendar", -10, "10 days before", "Stated on the section: target 10 days before.")],
  8: [
    sched("business", -3, "Rehearsal 3 business days before", "Stated on the section: rehearsal 3 business days before. Weekends are skipped.", "rehearsal"),
    sched("business", -1, "Final QA 1 to 2 business days before", "Stated on the section: final QA 1 to 2 business days before. The due date is the last business day before the event. Weekends are skipped.", "qa"),
  ],
  9: [
    sched("calendar", 0, "Webinar day", "Stated on the section: webinar day.", "day"),
    sched("business", 1, "Next business day", "Stated on the section: the next business day. Weekends are skipped.", "after"),
    sched("calendar", 30, "30 days after the event", "Turn off replay access 30 calendar days after the event.", "replay"),
  ],
};

const raw = fs.readFileSync(sourcePath, "utf8");
const lines = raw.split(/\r?\n/);

const sections = [];
const decisions = [];
const roles = [];
const templateChoices = [];
let section = null;
let group = null;
let mode = "preamble";

function stripSources(input) {
  const sources = [];
  const actions = [];
  let text = input.replace(/\s*\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    if (label.startsWith("Source: ")) {
      sources.push({ label: label.slice("Source: ".length), url });
      return "";
    }
    if (label.startsWith("Action: ")) {
      actions.push({ label: label.slice("Action: ".length), url });
      return "";
    }
    throw new Error("Link is not a Source or Action link: " + label);
  });
  text = text.replace(/[,\s]+$/g, "").trim();
  return { text, sources, actions };
}

function takeMarkers(text) {
  let rest = String(text).trim();
  let showWhen = null;
  let target = null;
  for (let guard = 0; guard < 4; guard += 1) {
    const vis = rest.match(/\s\{(certificates-yes|certificates|polls)\}\s*$/);
    if (vis) {
      showWhen = vis[1];
      rest = rest.slice(0, vis.index).trim();
      continue;
    }
    const tag = rest.match(/\s\{target:([a-z0-9-]+)\}\s*$/);
    if (tag) {
      target = tag[1];
      rest = rest.slice(0, tag.index).trim();
      continue;
    }
    break;
  }
  return { text: rest, showWhen, target };
}

function takeDue(text) {
  const match = String(text).match(/\s\{due:([+-]?\d+)\}\s*$/);
  if (!match) return { text: String(text).trim(), schedule: null };
  const days = Number(match[1]);
  return {
    text: String(text).slice(0, match.index).trim(),
    schedule: {
      kind: "calendar",
      days,
      label: days === 1 ? "The day after the event" : days + " days from the event",
    },
  };
}

function splitItem(text) {
  if (!text.includes(";")) return { text, subs: null };
  const colon = text.indexOf(":");
  if (colon === -1) return { text, subs: null };
  const head = text.slice(0, colon + 1);
  const rest = text.slice(colon + 1).trim();
  const subs = rest.split(";").map((part) => part.trim()).filter(Boolean);
  if (subs.length < 2) return { text, subs: null };
  if (subs.some((part) => /^[a-z]/.test(part))) return { text, subs: null };
  const rebuilt = head + " " + subs.join("; ");
  if (rebuilt !== text) return { text, subs: null };
  return { text: head, subs };
}

for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed) continue;

  const sectionMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
  if (sectionMatch) {
    const number = Number(sectionMatch[1]);
    const schedules = SCHEDULES[number];
    section = {
      id: "s" + number,
      number,
      title: sectionMatch[2],
      schedule: schedules[0],
      schedules,
      groups: [],
      notes: [],
      troubleshooting: null,
    };
    if (!section.schedule) throw new Error("No schedule for section " + number);
    sections.push(section);
    group = null;
    mode = "section";
    continue;
  }

  if (trimmed.startsWith("Role: ")) {
    const parts = trimmed.slice(6).split(/\s+—\s+/);
    roles.push({ title: parts[0].trim(), text: parts.slice(1).join(" — ").trim() });
    continue;
  }

  if (trimmed.startsWith("Template: ")) {
    const parts = trimmed.slice(10).split(/\s+—\s+/);
    templateChoices.push({ category: parts[0].trim(), name: parts.slice(1).join(" — ").trim() });
    continue;
  }

  if (trimmed.startsWith("Decisions to finalize") || trimmed.startsWith("Decisions to confirm")) {
    mode = "decisions";
    section = null;
    group = null;
    continue;
  }

  if (trimmed.includes("troubleshooting reference")) {
    if (!section) throw new Error("Troubleshooting outside a section: " + trimmed);
    section.troubleshooting = { title: trimmed, lines: [] };
    mode = "troubleshooting";
    continue;
  }

  if (
    trimmed.startsWith("Recommended default (note, not a checkbox):") ||
    trimmed.startsWith("Tip (not a checkbox):")
  ) {
    if (!section) throw new Error("Note outside a section");
    const { text, sources } = stripSources(trimmed);
    section.notes.push({ text, sources });
    continue;
  }

  if (/^(Elina and Lisa|Elina|Lisa)$/.test(trimmed)) {
    if (!section || mode === "decisions") throw new Error("Owner outside a section: " + trimmed);
    group = { owner: trimmed, items: [] };
    section.groups.push(group);
    mode = "section";
    continue;
  }

  const bullet = trimmed.match(/^- (.+)$/);
  if (!bullet) {
    if (mode === "preamble") continue;
    throw new Error("Unrecognized line: " + trimmed);
  }

  const { text, sources, actions } = stripSources(bullet[1]);
  if (!text) throw new Error("Empty bullet: " + trimmed);

  if (mode === "decisions") {
    if (text.includes(";")) throw new Error("Decision looks like sub-items: " + text);
    decisions.push({ text, sources });
    continue;
  }

  if (mode === "troubleshooting") {
    section.troubleshooting.lines.push({ text, sources });
    continue;
  }

  if (
    text.startsWith("Recommended default (note, not a checkbox):") ||
    text.startsWith("Tip (not a checkbox):")
  ) {
    section.notes.push({ text, sources });
    continue;
  }

  if (!group) throw new Error("Bullet without an owner: " + text);
  const marked = takeMarkers(text);
  const split = splitItem(marked.text);
  const subs = split.subs
    ? split.subs.map((part) => {
        const subVisible = takeMarkers(part);
        return { text: subVisible.text, showWhen: subVisible.showWhen };
      })
    : null;
  const schedule = marked.target
    ? (section.schedules || []).find((entry) => entry.id === marked.target)
    : null;
  if (marked.target && !schedule) throw new Error("Unknown target " + marked.target + " on " + split.text);
  group.items.push({
    text: split.text,
    showWhen: marked.showWhen,
    schedule: schedule || null,
    scheduleId: marked.target,
    subs,
    sources,
    actions,
  });
}

if (sections.length !== 9) throw new Error("Expected 9 sections, got " + sections.length);
if (decisions.length !== 2) throw new Error("Expected 2 decisions, got " + decisions.length);
if (roles.length !== 6) throw new Error("Expected 6 roles, got " + roles.length);

sections.forEach((current) => {
  current.groups.forEach((ownerGroup, groupIndex) => {
    ownerGroup.items.forEach((item, itemIndex) => {
      item.id = current.id + "-g" + (groupIndex + 1) + "-i" + (itemIndex + 1);
      if (item.subs) {
        item.subs.forEach((sub, subIndex) => {
          sub.id = item.id + "-s" + (subIndex + 1);
        });
      }
    });
  });
  current.notes.forEach((note, noteIndex) => {
    note.id = current.id + "-note" + (noteIndex + 1);
  });
});
decisions.forEach((decision, index) => {
  decision.id = "d" + (index + 1);
});

const payload = {
  ownersLine: "Owners: Elina + Lisa",
  roles,
  templateChoices,
  sections,
  decisionsTitle: "Decisions to confirm",
  decisionsHint: "Each decision has a free-text answer field.",
  decisions,
};

const banner = `/* Generated from checklist-source.md by scripts/build-data.mjs.
   Re-run the script after editing the source. Do not hand-edit item wording. */
`;

const file =
  banner +
  "(function (root) {\n  root.CHECKLIST = " +
  JSON.stringify(payload, null, 2) +
  ";\n})(typeof globalThis !== \"undefined\" ? globalThis : this);\n";

fs.writeFileSync(outPath, file);

function canonicalItem(item) {
  const withFlag = (text, showWhen) => (showWhen ? text + " {" + showWhen + "}" : text);
  const withTarget = (text) => (item.scheduleId ? text + " {target:" + item.scheduleId + "}" : text);
  if (!item.subs) return withFlag(withTarget(item.text), item.showWhen);
  const body =
    item.text +
    " " +
    item.subs.map((sub) => withFlag(sub.text, sub.showWhen)).join("; ");
  return withFlag(withTarget(body), item.showWhen);
}

const sourceBullets = [];
for (const line of lines) {
  const trimmed = line.trim();
  const match = trimmed.match(/^- (.+)$/);
  if (match) sourceBullets.push(stripSources(match[1]).text);
  else if (
    trimmed.startsWith("Recommended default (note, not a checkbox):") ||
    trimmed.startsWith("Tip (not a checkbox):")
  ) {
    sourceBullets.push(stripSources(trimmed).text);
  }
}

const dataBullets = [];
for (const current of sections) {
  for (const ownerGroup of current.groups) {
    for (const item of ownerGroup.items) dataBullets.push(canonicalItem(item));
  }
  for (const note of current.notes) dataBullets.push(note.text);
  if (current.troubleshooting) {
    for (const entry of current.troubleshooting.lines) dataBullets.push(entry.text);
  }
}
for (const decision of decisions) dataBullets.push(decision.text);

if (sourceBullets.length !== dataBullets.length) {
  throw new Error("Bullet count " + dataBullets.length + " != source " + sourceBullets.length);
}
sourceBullets.forEach((bullet, index) => {
  if (bullet !== dataBullets[index]) {
    throw new Error("Wording mismatch at bullet " + (index + 1) + ":\nSRC " + bullet + "\nAPP " + dataBullets[index]);
  }
});

const sourceUrls = [...raw.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
const dataUrls = [];
function collect(sources) {
  for (const source of sources || []) dataUrls.push(source.url);
}
for (const current of sections) {
  for (const ownerGroup of current.groups) {
    for (const item of ownerGroup.items) {
      collect(item.sources);
      collect(item.actions);
    }
  }
  for (const note of current.notes) collect(note.sources);
  if (current.troubleshooting) {
    for (const entry of current.troubleshooting.lines) collect(entry.sources);
  }
}
if (sourceUrls.join("\n") !== dataUrls.join("\n")) {
  throw new Error("Source URLs do not match the checklist markdown.");
}

let leaves = 0;
for (const current of sections) {
  for (const ownerGroup of current.groups) {
    for (const item of ownerGroup.items) {
      leaves += item.subs ? item.subs.length : 1;
    }
  }
}

console.log(
  "Wrote " +
    path.basename(outPath) +
    " — " +
    sections.length +
    " sections, " +
    leaves +
    " checkboxes, " +
    dataUrls.length +
    " source links, " +
    decisions.length +
    " decisions.",
);
