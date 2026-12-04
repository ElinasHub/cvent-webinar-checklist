/* Checks generated checklist data and target-date rules. */
import fs from "node:fs";
import vm from "node:vm";

const context = { globalThis: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../schedule.js", import.meta.url), "utf8"), context);
vm.runInContext(fs.readFileSync(new URL("../checklist-data.js", import.meta.url), "utf8"), context);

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

assert(leaves === 39, "expected 39 checkboxes, got " + leaves);
assert(links === 0, "expected 0 source links, got " + links);
assert(checklist.sections[0].groups[0].items[0].actions[0].label === "Open request form", "request form link");
assert(checklist.sections[4].groups[0].items[4].showWhen === "certificates-yes", "certificate only when yes");
assert(checklist.sections[5].groups[0].owner === "Elina", "calendar section owner is Elina");
assert(checklist.sections[5].groups[0].items[1].scheduleId === "calendar", "calendar target");
assert(checklist.sections[5].groups[0].items[0].scheduleId === "invitations", "invitation target");
assert(checklist.sections[7].groups[0].items[0].schedule.days === -3, "rehearsal target");
assert(checklist.sections[7].groups[0].items[2].schedule.days === -1, "final QA target");
assert(checklist.sections[8].schedules[0].days === 0 && checklist.sections[8].schedules[1].days === 1, "webinar day and next business day");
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

console.log("verify ok");
