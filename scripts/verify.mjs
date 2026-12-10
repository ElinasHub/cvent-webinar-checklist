/* Checks generated checklist data, target dates, and migration. */
import fs from "node:fs";
import vm from "node:vm";

const context = { globalThis: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../schedule.js", import.meta.url), "utf8"), context);
vm.runInContext(fs.readFileSync(new URL("../checklist-data.js", import.meta.url), "utf8"), context);
vm.runInContext(fs.readFileSync(new URL("../checklist-migrate.js", import.meta.url), "utf8"), context);

const schedule = context.globalThis.ChecklistSchedule;
const checklist = context.globalThis.CHECKLIST;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(checklist.sections.length === 13, "expected 13 sections");
assert(checklist.decisions.length === 0, "decisions moved to approvals");
assert(checklist.roles.length === 5, "five roles");
assert(checklist.milestones.length === 7, "seven milestones");
assert(!JSON.stringify(checklist).includes("Lisa Paulenich"), "no personal name");
assert(!JSON.stringify(checklist).includes("Companion AI"), "runbook line omitted");
assert(checklist.sections[0].groups[0].items[1].actions[0].label === "Open MRF", "MRF link");
assert(checklist.sections[0].groups[0].items[1].actions[0].url.indexOf("web.cvent.com") !== -1, "MRF url");

const ids = new Set();
let leaves = 0;
const counts = [];
checklist.sections.forEach(function (section) {
  assert(section.schedule && section.schedule.label, "missing schedule " + section.id);
  assert(section.timing, "missing timing " + section.id);
  assert(section.groups[0].owners.length > 0, "missing owners " + section.id);
  let n = 0;
  section.groups.forEach(function (group) {
    group.items.forEach(function (item) {
      assert(!ids.has(item.id), "duplicate " + item.id);
      ids.add(item.id);
      n += 1;
      leaves += 1;
    });
  });
  counts.push(n);
});
assert(leaves === 63, "expected 63 checkboxes, got " + leaves);
assert(counts.join(",") === "6,5,5,5,5,6,3,8,5,4,3,4,4", "section counts " + counts.join(","));
assert(checklist.sections[3].groups[0].items[4].text.indexOf("designated Quality test attendee") !== -1, "generic test attendee");
assert(checklist.sections[10].groups[0].items[0].scheduleId === "rehearsal", "rehearsal target");
assert(checklist.sections[10].groups[0].items[2].schedule.days === -1, "final QA target");
assert(checklist.sections[7].schedules[0].days === -21, "eloqua is 3 weeks before");
assert(checklist.sections[12].schedules[1].days === 30, "replay cutoff");
assert(schedule.targetDate(checklist.sections[0].schedule, "2026-06-03") === null, "brief arrival has no counted date");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[7].schedule, "2026-06-03")) === "2026-05-13", "three weeks before");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[6].schedule, "2026-06-03")) === "2026-05-24", "survey 10 days before");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[10].schedules[0], "2026-06-03")) === "2026-05-29", "rehearsal business days");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[10].schedules[1], "2026-06-03")) === "2026-06-02", "final QA business day");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[11].schedules[1], "2026-06-03")) === "2026-06-03", "event day");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[12].schedules[0], "2026-06-05")) === "2026-06-08", "next business day after Friday");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[12].schedules[1], "2026-06-03")) === "2026-07-03", "replay plus 30");
assert(schedule.isOverdue(checklist.sections[0].schedule, "2026-06-03", false, new Date(2026, 5, 1)) === false, "text timing is not overdue");
assert(schedule.isOverdue(checklist.sections[7].schedule, "2026-06-03", false, new Date(2026, 4, 20)) === true, "past target is overdue");
assert(schedule.isOverdue(checklist.sections[7].schedule, "2026-06-03", true, new Date(2026, 4, 20)) === false, "complete work is not overdue");

const migrate = context.globalThis.ChecklistMigrate.migrate;
const from10 = migrate({
  checklistVersion: 10,
  checks: { "s9-g3-i1": true, "s5-g1-i3": true, "s1-g1-i1": true },
  notes: { "s4-g1-i3": "Recording enabled.", "s9-g1-i1": "Studio note." },
  decisions: { d1: "Hub page", d2: "Riley Sample" },
});
assert(from10.checklistVersion === 11, "version 10 advances");
assert(from10.checks["s12-g1-i4"] === true, "email overview maps to next-morning follow-up");
assert(from10.checks["s6-g1-i5"] === true, "follow-up maps");
assert(from10.checks["s1-g1-i2"] === true && from10.checks["s1-g1-i1"] == null, "MRF open maps to the form item");
assert(from10.notes["s3-g1-i4"] === "Recording enabled.", "recording note maps");
assert(from10.notes["s12-g1-i2"] === "Studio note.", "studio note maps");
assert(from10.legacyNotes.indexOf("Hub page") !== -1, "old decision kept");
assert(from10.carriedBroadcast === "Riley Sample", "go/no-go answer kept for the milestone");
assert(!from10.checks["s2-g1-i7"], "unmapped old ids are not checked");

const from9 = migrate({
  checklistVersion: 9,
  checks: { "s9-g3-i3": true, "s9-g3-i2": true },
  notes: { "s9-g3-i3": "Sample handoff note.", "s2-g1-i7": "Sample integrations note." },
  decisions: {},
});
assert(from9.checks["s13-g1-i3"] === true, "handoff maps onto the closeout item");
assert(from9.notes["s13-g1-i3"] === "Sample handoff note.", "handoff note maps");
assert(from9.checks["s13-g1-i1"] === true, "reporting maps");
assert(from9.legacyNotes.indexOf("Sample integrations note.") !== -1, "dropped note is kept");

const current = migrate({ checklistVersion: 11, checks: { "s1-g1-i1": true }, notes: { "s1-g1-i1": "Stay" } });
assert(current.checks["s1-g1-i1"] === true && current.notes["s1-g1-i1"] === "Stay", "version 11 is left as saved");

console.log("verify ok");
