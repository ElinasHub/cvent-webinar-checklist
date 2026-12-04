/* Build checklist-data.js from checklist-source.md.
   Item wording is copied exactly. Semicolons become sub-checkboxes.
   Notes and troubleshooting stay prose. Decisions stay questions. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = process.argv[2] || path.join(root, "checklist-source.md");
const outPath = path.join(root, "checklist-data.js");

const SCHEDULES = {
  1: {
    kind: "calendar",
    days: -49,
    label: "7 weeks before",
    reason: "The meeting request starts the setup, about a week before the event is built.",
  },
  2: {
    kind: "calendar",
    days: -42,
    label: "6 weeks before",
    reason: "Stated on the section: approximately six weeks before the event.",
  },
  3: {
    kind: "calendar",
    days: -35,
    label: "5 weeks before",
    reason: "Inferred from checklist order: description and content follow event creation and come before the registration page is built.",
  },
  4: {
    kind: "calendar",
    days: -28,
    label: "4 weeks before",
    reason: "Inferred from checklist order: registration, website, speakers, and the session follow the description and come before emails.",
  },
  5: {
    kind: "calendar",
    days: -21,
    label: "3 weeks before",
    reason: "Cvent event emails are built about three weeks before the event.",
  },
  6: {
    kind: "calendar",
    days: -21,
    label: "3 weeks before",
    reason: "Eloqua invitation emails are built about three weeks before the event.",
  },
  7: {
    kind: "calendar",
    days: -14,
    label: "2 weeks before",
    reason: "Inferred from checklist order: the calendar invitation check follows email setup.",
  },
  8: {
    kind: "calendar",
    days: -10,
    label: "10 days before",
    reason: "Inferred from checklist order: survey setup follows the calendar check and comes before final QA.",
  },
  9: {
    kind: "business",
    days: -1,
    label: "1 to 2 business days before",
    reason: "Stated on the section: one to two business days before. The due date is the last business day before the event. Weekends are skipped.",
  },
  10: {
    kind: "business",
    days: -3,
    label: "Before final QA (3 business days before)",
    reason: "Targeted before the final quality check. Three business days before the event. Weekends are skipped.",
  },
  11: {
    kind: "calendar",
    days: 0,
    label: "Webinar day",
    reason: "The event date.",
  },
  12: {
    kind: "business",
    days: 1,
    label: "Next business day",
    reason: "Post-webinar work. The due date is the next business day. Weekends are skipped.",
  },
};

const raw = fs.readFileSync(sourcePath, "utf8");
const lines = raw.split(/\r?\n/);

const sections = [];
const decisions = [];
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

function takeVisibility(text) {
  const match = String(text).match(/\s\{(certificates|polls)\}\s*$/);
  if (!match) return { text: String(text).trim(), showWhen: null };
  return { text: String(text).slice(0, match.index).trim(), showWhen: match[1] };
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
    section = {
      id: "s" + number,
      number,
      title: sectionMatch[2],
      schedule: SCHEDULES[number],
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

  if (trimmed.startsWith("Decisions to finalize")) {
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
  const due = takeDue(text);
  const visible = takeVisibility(due.text);
  const split = splitItem(visible.text);
  const subs = split.subs
    ? split.subs.map((part) => {
        const subVisible = takeVisibility(part);
        return { text: subVisible.text, showWhen: subVisible.showWhen };
      })
    : null;
  group.items.push({
    text: split.text,
    showWhen: visible.showWhen,
    schedule: due.schedule,
    subs,
    sources,
    actions,
  });
}

if (sections.length !== 12) throw new Error("Expected 12 sections, got " + sections.length);
if (decisions.length !== 3) throw new Error("Expected 3 decisions, got " + decisions.length);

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
  sections,
  decisionsTitle: "Decisions to finalize as your standard",
  decisionsHint: "Open questions, each with a free-text answer field.",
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
  const withDue = (text) =>
    item.schedule ? text + " {due:" + (item.schedule.days > 0 ? "+" : "") + item.schedule.days + "}" : text;
  if (!item.subs) return withDue(withFlag(item.text, item.showWhen));
  const body =
    item.text +
    " " +
    item.subs.map((sub) => withFlag(sub.text, sub.showWhen)).join("; ");
  return withDue(withFlag(body, item.showWhen));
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
