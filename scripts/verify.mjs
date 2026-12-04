/* Checks generated checklist data and target-date rules. */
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

assert(checklist.sections.length === 9, "expected 9 sections");
assert(checklist.decisions.length === 2, "expected 2 decisions");
assert(checklist.roles.length === 6, "six roles");

const ids = new Set();
let leaves = 0;
let links = 0;
checklist.sections.forEach(function (section) {
  assert(section.schedule && section.schedule.label, "missing schedule " + section.id);
  section.groups.forEach(function (group) {
    assert(["Elina", "Lisa", "Elina and Lisa"].includes(group.owner), group.owner);
    group.items.forEach(function (item) {
      assert(!ids.has(item.id), "duplicate " + item.id);
      ids.add(item.id);
      if (item.subs) {
        const rebuilt = item.text + " " + item.subs.map(function (sub) { return sub.text; }).join("; ");
        assert(!rebuilt.endsWith(";"), item.id);
        item.subs.forEach(function (sub) {
          assert(!ids.has(sub.id), "duplicate " + sub.id);
          ids.add(sub.id);
          leaves += 1;
        });
      } else {
        leaves += 1;
      }
      links += item.sources.length;
      item.sources.forEach(function (source) {
        assert(/^https:\/\/(teams\.microsoft\.com|web\.cvent\.com|events\.app\.cvent\.com)\//.test(source.url), source.url);
      });
    });
  });
  section.notes.forEach(function (note) {
    links += note.sources.length;
  });
  if (section.troubleshooting) {
    section.troubleshooting.lines.forEach(function (line) {
      links += line.sources.length;
    });
  }
});

assert(leaves === 40, "expected 40 checkboxes, got " + leaves);
assert(!JSON.stringify(checklist).includes("SharePoint folder"), "handoff item removed");
assert(checklist.sections[8].groups[2].items.length === 2, "section 9 closeout has two Elina items");
assert(checklist.sections[1].groups[0].items.length === 6, "section 2 has six items");
assert(checklist.sections[1].groups[0].items[5].text.indexOf("Event Information") !== -1, "section 2 ends at event information");
assert(!JSON.stringify(checklist).includes("Review Integrations"), "integrations item removed");
assert(!JSON.stringify(checklist).includes("No integrations found"), "integrations note removed");
assert(!JSON.stringify(checklist).includes("Create the calendar invitation email"), "calendar invitation email removed");
assert(checklist.sections[4].groups[0].items.length === 5, "section 5 has five items");
assert(checklist.sections[4].groups[0].items[2].text.indexOf("Prepare one Cvent follow-up") === 0, "follow-up follows the confirmation test");
assert(links === 0, "expected 0 source links, got " + links);
assert(checklist.sections[0].groups[0].items[0].actions[0].label === "Open request form", "request form link");
assert(checklist.sections[4].groups[0].items[3].showWhen === "certificates-yes", "certificate only when yes");
assert(checklist.sections[5].groups[0].owner === "Elina", "calendar section owner is Elina");
assert(checklist.sections[5].groups[0].items[1].scheduleId === "calendar", "calendar target");
assert(checklist.sections[5].groups[0].items[0].scheduleId === "invitations", "invitation target");
assert(checklist.sections[7].groups[0].items[0].schedule.days === -3, "rehearsal target");
assert(checklist.sections[7].groups[0].items.length === 2, "rehearsal stays with Lisa");
assert(checklist.sections[7].groups[1].owner === "Elina and Lisa", "final QA is joint");
assert(checklist.sections[7].groups[1].items.length === 1, "one final QA item");
assert(checklist.sections[7].groups[1].items[0].schedule.days === -1, "final QA target");
assert(checklist.sections[7].groups[1].items[0].text.indexOf("not test playback") !== -1, "replay configuration, not playback");
assert(checklist.sections[7].groups[1].items[0].text.indexOf("preview the follow-up") !== -1, "preview the follow-up");
assert(checklist.sections[8].schedules[0].days === 0 && checklist.sections[8].schedules[1].days === 1, "webinar day and next business day");
assert(checklist.sections[8].schedules[2].days === 30 && checklist.sections[8].schedules[2].kind === "calendar", "replay cutoff is 30 calendar days");
assert(checklist.sections[8].groups[1].items[1].scheduleId === "replay", "turn off replay is dated");
assert(checklist.sections[8].groups[2].items[1].text.indexOf("this webinar's series") !== -1, "series is not Quality-only");
assert(checklist.sections[8].groups[2].items[1].text.indexOf("Quality") === -1, "reporting is not Quality-only");
assert(checklist.sections[2].groups[0].items[5].text.indexOf("Cvent Reference ID") !== -1, "reference id check");
assert(checklist.sections[6].groups[0].items[1].text === "Check the survey header for old dates, then publish.", "survey header action");
assert(checklist.sections[6].groups[1].items[0].text.indexOf("did not attend") !== -1, "no-show test stays");
assert(checklist.decisions.length === 2, "two decisions");
assert(checklist.decisions[0].text.indexOf("CTA destinations") !== -1, "cta decision");
assert(checklist.decisions[1].text.indexOf("go/no-go") !== -1, "go no go decision");
assert(!checklist.decisions.some(function (item) { return item.text.indexOf("template-change tracker be stored") !== -1; }), "tracker decision removed");

function iso(event, index) {
  return schedule.formatISODate(schedule.targetDate(checklist.sections[index].schedule, event));
}

assert(iso("2026-06-03", 1) === "2026-04-22", "six weeks");
assert(iso("2026-06-03", 0) === "2026-04-15", "seven weeks");
assert(iso("2026-06-03", 7) === "2026-05-29", "rehearsal before QA");
assert(iso("2026-06-03", 8) === "2026-06-03", "webinar day");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[7].schedules[1], "2026-06-03")) === "2026-06-02", "final QA");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[8].schedules[1], "2026-06-05")) === "2026-06-08", "post Friday is Monday");
assert(schedule.formatISODate(schedule.targetDate(checklist.sections[8].schedules[2], "2026-06-03")) === "2026-07-03", "replay off is event plus 30 days");

["2026-06-03", "2026-06-05", "2026-06-06", "2026-06-08"].forEach(function (event) {
  const dates = checklist.sections.map(function (section) {
    return schedule.targetDate(section.schedule, event).getTime();
  });
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = 1; i < order.length; i += 1) {
    assert(dates[order[i - 1]] <= dates[order[i]], "date order " + event + " at " + order[i]);
  }
});

const overdue = schedule.isOverdue(checklist.sections[1].schedule, "2026-06-03", false, new Date(2026, 4, 1));
assert(overdue === true, "past target is overdue");
const notYet = schedule.isOverdue(checklist.sections[1].schedule, "2026-06-03", false, new Date(2026, 3, 22));
assert(notYet === false, "due today is not overdue");
const done = schedule.isOverdue(checklist.sections[1].schedule, "2026-06-03", true, new Date(2026, 4, 1));
assert(done === false, "complete work is not overdue");

const migrate = context.globalThis.ChecklistMigrate.migrate;
const carried = migrate({
  checklistVersion: 6,
  checks: {
    "s3-g1-i5": true,
    "s7-g2-i1": true,
    "s8-g1-i3": true,
    "s8-g2-i1": true,
    "s9-g2-i1": true,
    "s9-g3-i1": true,
    "s9-g3-i2": true,
  },
  notes: {
    "s8-g1-i3": "Journey checked.",
    "s8-g2-i1": "Short QA note.",
    "s4-g1-i3": "Recording enabled.",
  },
  decisions: { d1: "Hub page" },
});
assert(carried.checklistVersion === 10, "migrates to version 10");
assert(carried.checks["s8-g2-i1"] === true && carried.checks["s8-g1-i3"] == null, "both QA checks become the joint item");
assert(carried.checks["s9-g3-i2"] === true && carried.checks["s9-g3-i1"] == null, "reporting check moves past the new email row");
assert(carried.checks["s9-g3-i3"] == null, "handoff check drops after it moves onto its row");
assert(carried.checks["s9-g2-i1"] === true, "playback test stays");
assert(carried.checks["s7-g2-i1"] === true, "no-show test stays");
assert(carried.checks["s3-g1-i5"] === true, "test registration stays");
assert(carried.notes["s8-g2-i1"].indexOf("Journey checked.") !== -1 && carried.notes["s8-g2-i1"].indexOf("Short QA note.") !== -1, "both QA notes carry over");
assert(carried.notes["s4-g1-i3"] === "Recording enabled.", "unchanged item note stays");
assert(carried.decisions.d1 === "Hub page", "decisions stay");
const from7 = migrate({
  checklistVersion: 7,
  checks: { "s9-g3-i1": true, "s2-g1-i6": true, "s2-g1-i7": true, "s1-g1-i1": true },
  notes: { "s2-g1-i7": "Sample integrations note.", "s2-g1-i6": "Metadata checked." },
  decisions: { d2: "Sample answer" },
});
assert(from7.checklistVersion === 10, "version 7 advances");
assert(from7.checks["s2-g1-i7"] == null && from7.notes["s2-g1-i7"] == null, "integrations check and note drop");
assert(from7.checks["s2-g1-i6"] === true && from7.notes["s2-g1-i6"] === "Metadata checked.", "neighboring section 2 state stays");
assert(from7.checks["s9-g3-i1"] === true && from7.checks["s1-g1-i1"] === true, "other checks stay on their ids");
assert(from7.decisions.d2 === "Sample answer", "decision text stays");
const from8 = migrate({
  checklistVersion: 8,
  checks: {
    "s5-g1-i1": true,
    "s5-g1-i2": true,
    "s5-g1-i3": true,
    "s5-g1-i5": true,
    "s5-g1-i6": true,
    "s9-g3-i1": true,
  },
  notes: {
    "s5-g1-i3": "Sample calendar note.",
    "s5-g1-i4": "Follow-up drafted.",
    "s5-g1-i6": "Sends checked.",
  },
  decisions: { d1: "Sample decision" },
});
assert(from8.checklistVersion === 10, "version 8 advances");
assert(from8.checks["s5-g1-i3"] == null && from8.notes["s5-g1-i3"] === "Follow-up drafted.", "calendar check drops and the follow-up note moves up");
assert(from8.checks["s5-g1-i4"] === true, "certificate check moves up");
assert(from8.checks["s5-g1-i5"] === true && from8.notes["s5-g1-i5"] === "Sends checked.", "send-settings check moves up");
assert(from8.checks["s5-g1-i6"] == null && JSON.stringify(from8.notes).indexOf("Sample calendar note") === -1, "calendar invitation note drops");
assert(from8.checks["s5-g1-i1"] === true && from8.checks["s5-g1-i2"] === true, "earlier email checks stay");
assert(from8.checks["s9-g3-i1"] === true && from8.decisions.d1 === "Sample decision", "unrelated state stays");
const from9 = migrate({
  checklistVersion: 9,
  checks: { "s9-g3-i1": true, "s9-g3-i2": true, "s9-g3-i3": true, "s5-g1-i3": true },
  notes: { "s9-g3-i3": "Sample handoff note.", "s9-g3-i2": "Reports reconciled." },
  decisions: { d2: "Sample decision" },
});
assert(from9.checklistVersion === 10, "version 9 advances");
assert(from9.checks["s9-g3-i3"] == null && from9.notes["s9-g3-i3"] == null, "handoff check and note drop");
assert(from9.checks["s9-g3-i1"] === true && from9.checks["s9-g3-i2"] === true && from9.notes["s9-g3-i2"] === "Reports reconciled.", "neighboring closeout state stays");
assert(from9.checks["s5-g1-i3"] === true && from9.decisions.d2 === "Sample decision", "unrelated checks and decisions stay");
const current = migrate({ checklistVersion: 10, checks: { "s9-g3-i1": true, "s5-g1-i3": true } });
assert(current.checklistVersion === 10 && current.checks["s9-g3-i1"] === true && current.checks["s5-g1-i3"] === true, "version 10 is left as saved");

console.log("verify ok");
