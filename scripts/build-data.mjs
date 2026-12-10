/* Build checklist-data.js from checklist-source.md.
   Item wording is copied exactly. Each bullet is one checkbox. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = process.argv[2] || path.join(root, "checklist-source.md");
const outPath = path.join(root, "checklist-data.js");

function sched(kind, days, label, reason, id) {
  const entry = { kind, days: days == null ? null : days, label, reason };
  if (id) entry.id = id;
  return entry;
}

const SCHEDULES = {
  1: [sched("text", null, "Start when the approved brief arrives", "Timing is when the approved brief arrives. It is not counted from the event date.")],
  2: [sched("text", null, "Continue as soon as the MRF creates the event shell", "Timing follows the meeting request. It is not counted from the event date.")],
  3: [sched("text", null, "Continue in the same setup pass", "Timing is the same setup pass. It is not counted from the event date.")],
  4: [sched("text", null, "Continue in the same setup pass", "Timing is the same setup pass. It is not counted from the event date.")],
  5: [sched("text", null, "Complete in the same setup pass", "Timing is the same setup pass. It is not counted from the event date.")],
  6: [
    sched("text", null, "Start in the setup pass and test before registration launch", "Most of this section is done in the setup pass. That part is not a counted date.", "setup"),
    sched("calendar", -14, "Calendar invite 2 weeks before", "The section says to review the calendar invite two weeks before the webinar.", "calendar"),
  ],
  7: [sched("calendar", -10, "10 days before", "Complete survey QA before launch when required, otherwise 10 days before the webinar.")],
  8: [sched("calendar", -21, "3 weeks before", "The section says 3 weeks before, and to begin when the Cvent code is known.")],
  9: [sched("text", null, "Before the first promotional send", "The first promotional send is not a fixed offset from the event date.")],
  10: [sched("text", null, "After setup, before the first send where practical", "This handoff is not a fixed offset from the event date.")],
  11: [
    sched("business", -3, "Rehearsal 3 business days before", "The section says 3 business days before. Weekends are skipped.", "rehearsal"),
    sched("business", -1, "Final QA 1 to 2 business days before", "The section says 1–2 business days before. The due date is the last business day before the event. Weekends are skipped.", "qa"),
  ],
  12: [
    sched("calendar", -1, "Day before", "The section covers the day before the webinar.", "eve"),
    sched("calendar", 0, "Event day", "The section covers webinar day.", "day"),
    sched("calendar", 1, "Next day", "The next-morning follow-up is the calendar day after the webinar.", "next"),
  ],
  13: [
    sched("business", 1, "Next business day", "Reporting is the next business day. Weekends are skipped.", "after"),
    sched("calendar", 30, "Replay cutoff 30 days after", "The section verifies the approved 30-day replay cutoff. Survey close is one calendar month and is recorded with that check.", "replay"),
  ],
};

const raw = fs.readFileSync(sourcePath, "utf8");
const lines = raw.split(/\r?\n/);

const sections = [];
const roles = [];
const intros = [];
let section = null;
let phase = "";

function stripActions(input) {
  const actions = [];
  let text = input.replace(/\s*\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    if (!label.startsWith("Action: ")) throw new Error("Link is not an Action link: " + label);
    actions.push({ label: label.slice("Action: ".length), url });
    return "";
  });
  return { text: text.replace(/\s+$/g, "").trim(), actions };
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

for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed) continue;
  if (trimmed.startsWith("Intro: ")) {
    intros.push(trimmed.slice(7).trim());
    continue;
  }
  if (trimmed.startsWith("Role: ")) {
    const parts = trimmed.slice(6).split("|").map((part) => part.trim());
    roles.push({ id: parts[0], label: parts[1] });
    continue;
  }
  if (trimmed.startsWith("Phase: ")) {
    phase = trimmed.slice(7).trim();
    continue;
  }
  const sectionMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
  if (sectionMatch) {
    const number = Number(sectionMatch[1]);
    const schedules = SCHEDULES[number];
    if (!schedules) throw new Error("No schedule for section " + number);
    section = {
      id: "s" + number,
      number,
      title: sectionMatch[2],
      phase: phase || null,
      timing: "",
      owners: [],
      schedule: schedules[0],
      schedules,
      groups: [],
      notes: [],
      troubleshooting: null,
    };
    sections.push(section);
    continue;
  }
  if (!section) continue;
  if (trimmed.startsWith("Timing: ")) {
    section.timing = trimmed.slice(8).trim();
    continue;
  }
  if (trimmed.startsWith("Owners: ")) {
    section.owners = trimmed.slice(8).split(",").map((part) => part.trim()).filter(Boolean);
    section.groups = [{ owners: section.owners.slice(), items: [] }];
    continue;
  }
  const bullet = trimmed.match(/^- (.+)$/);
  if (!bullet) throw new Error("Unrecognized line: " + trimmed);
  const { text, actions } = stripActions(bullet[1]);
  const marked = takeMarkers(text);
  const schedule = marked.target ? (section.schedules || []).find((entry) => entry.id === marked.target) : null;
  if (marked.target && !schedule) throw new Error("Unknown target " + marked.target + " on " + marked.text);
  if (!section.groups.length) throw new Error("Bullet before owners: " + marked.text);
  section.groups[0].items.push({
    text: marked.text,
    showWhen: marked.showWhen,
    schedule: schedule || null,
    scheduleId: marked.target,
    subs: null,
    sources: [],
    actions,
  });
}

if (sections.length !== 13) throw new Error("Expected 13 sections, got " + sections.length);
if (roles.length !== 5) throw new Error("Expected 5 roles, got " + roles.length);

sections.forEach((current) => {
  if (!current.timing) throw new Error("Missing timing " + current.id);
  if (!current.owners.length) throw new Error("Missing owners " + current.id);
  current.groups.forEach((ownerGroup, groupIndex) => {
    ownerGroup.items.forEach((item, itemIndex) => {
      item.id = current.id + "-g" + (groupIndex + 1) + "-i" + (itemIndex + 1);
    });
  });
});

const payload = {
  title: "Webinar setup & delivery checklist",
  subtitle: "Reusable HIS webinar template",
  intros,
  roles,
  ownersLine: "Owners from the approved brief",
  templateChoices: [
    { category: "Quality", name: "HIS Webinar Template USA Quality" },
    { category: "CDI Innovation", name: "HIS Webinar Template USA CDI" },
    { category: "Italian", name: "HIS Webinar Template EMEA" },
    { category: "Spanish", name: "HIS Webinar Template EMEA" },
  ],
  sections,
  decisionsTitle: "",
  decisionsHint: "",
  decisions: [],
  approvalsNote: "Record actual approval dates and evidence. Unchecked items stay open unless marked N/A with a reason.",
  milestones: [
    { id: "workflow", label: "Initial workflow QA", owner: "Setup owner + live producer" },
    { id: "technical", label: "Technical QA / registration go-no-go", owner: "Technical QA reviewer" },
    { id: "promo", label: "Promotional send approval", owner: "Marketer / campaign owner" },
    { id: "broadcast", label: "Broadcast go-no-go", owner: "Designated broadcast approver" },
    { id: "recording", label: "Recording readiness / replay cutoff", owner: "Live producer" },
    { id: "followup", label: "Follow-up release", owner: "Marketer + MarCom" },
    { id: "survey", label: "Survey close / reporting", owner: "Setup owner" },
  ],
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

const sourceBullets = [];
for (const line of lines) {
  const match = line.trim().match(/^- (.+)$/);
  if (match) sourceBullets.push(stripActions(match[1]).text);
}
const dataBullets = [];
for (const current of sections) {
  for (const ownerGroup of current.groups) {
    for (const item of ownerGroup.items) {
      let text = item.text;
      if (item.scheduleId) text += " {target:" + item.scheduleId + "}";
      if (item.showWhen) text += " {" + item.showWhen + "}";
      dataBullets.push(text);
    }
  }
}
if (sourceBullets.length !== dataBullets.length) {
  throw new Error("Bullet count " + dataBullets.length + " != source " + sourceBullets.length);
}
sourceBullets.forEach((bullet, index) => {
  const marked = takeMarkers(stripActions(bullet).text ? bullet : bullet);
  const expected = takeMarkers(bullet).text + (takeMarkers(bullet).target ? " {target:" + takeMarkers(bullet).target + "}" : "") + (takeMarkers(bullet).showWhen ? " {" + takeMarkers(bullet).showWhen + "}" : "");
  if (bullet !== expected && dataBullets[index] !== expected) {
    throw new Error("Wording mismatch at bullet " + (index + 1) + ":\nSRC " + bullet + "\nAPP " + dataBullets[index]);
  }
  if (dataBullets[index] !== expected) {
    throw new Error("Wording mismatch at bullet " + (index + 1) + ":\nSRC " + expected + "\nAPP " + dataBullets[index]);
  }
});

let leaves = 0;
for (const current of sections) {
  for (const ownerGroup of current.groups) leaves += ownerGroup.items.length;
}
console.log("Wrote " + path.basename(outPath) + " — " + sections.length + " sections, " + leaves + " checkboxes.");
