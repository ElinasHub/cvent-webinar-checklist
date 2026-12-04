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

assert(checklist.sections.length === 11, "expected 11 sections");
assert(checklist.decisions.length === 3, "expected 3 decisions");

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

assert(leaves === 52, "expected 52 checkboxes, got " + leaves);
assert(links === 5, "expected 5 source links, got " + links);
assert(checklist.sections[0].groups[0].owner === "Elina", "section 1 owner");
assert(!checklist.sections.some(function (section) { return section.title.indexOf("Webinar description") === 0; }), "description section removed");
assert(checklist.sections[7].groups[0].owner === "Lisa", "final QA is Lisa");
assert(checklist.sections[8].groups[0].owner === "Lisa", "rehearsal is Lisa");
assert(checklist.sections[6].notes.length === 0, "survey note removed");
assert(checklist.sections[9].troubleshooting.lines.length === 7, "troubleshooting lines");
assert(!checklist.sections.some(function (section) {
  return section.groups.some(function (group) {
    return group.items.some(function (item) {
      return item.text.indexOf("Validate attendance classifications") !== -1
        || item.text.indexOf("Validate certificate eligibility") !== -1
        || item.text.indexOf("Lead flow:") === 0
        || item.text.indexOf("Follow-up: Send approved") === 0
        || item.text.indexOf("Decide whether the survey") === 0
        || item.text.indexOf("Approve the survey questions") === 0;
    });
  });
}), "removed survey and post-webinar items");
const dayAfter = checklist.sections[3].groups[0].items.filter(function (item) {
  return item.text.indexOf("day after the webinar") !== -1;
})[0];
assert(dayAfter && dayAfter.schedule && dayAfter.schedule.days === 1, "day-after email target");
assert(checklist.sections[3].groups[0].items.some(function (item) {
  return item.text === "Build thank you for signing up email in Cvent and get it approved.";
}), "signing-up email kept");
assert(checklist.sections[4].title.indexOf("Eloqua") === 0, "eloqua section");
assert(checklist.sections[5].groups.length === 1 && checklist.sections[5].groups[0].owner === "Lisa", "calendar invite is Lisa");
assert(checklist.sections[5].groups[0].items[0].text === "Send the calendar invite when the brief calls for one, and include people who register later.", "calendar invite wording");
assert(checklist.sections[2].groups.length === 1 && checklist.sections[2].groups[0].items.some(function (item) {
  return item.text === "Get the registration page approved by stakeholders." && checklist.sections[2].groups[0].owner === "Elina";
}), "stakeholder approval is Elina");
assert(!checklist.decisions.some(function (item) { return item.text.indexOf("certificates always") !== -1; }), "certificate decision removed");
assert(!checklist.decisions.some(function (item) { return /Eloqua|registrants or attendees|separate follow-up/i.test(item.text); }), "decided questions removed");
assert(checklist.decisions.map(function (item) { return item.id; }).join(",") === "d1,d2,d3", "decision ids");
assert(checklist.decisions[0].text.indexOf("standard destination") !== -1, "destination question kept");
assert(checklist.sections[6].groups[0].items[0].text.indexOf("attendees only") !== -1, "survey is attendees only");
assert(!JSON.stringify(checklist).includes("separate attendee and no-show"), "no separate follow-up wording");
assert(!JSON.stringify(checklist).includes("all registrants"), "no all-registrants survey wording");

function iso(event, index) {
  return schedule.formatISODate(schedule.targetDate(checklist.sections[index].schedule, event));
}

assert(iso("2026-06-03", 1) === "2026-04-22", "six weeks");
assert(iso("2026-06-03", 7) === "2026-06-02", "final QA Wednesday event");
assert(iso("2026-06-03", 8) === "2026-05-29", "rehearsal before QA");
assert(iso("2026-06-03", 9) === "2026-06-03", "webinar day");
assert(iso("2026-06-03", 10) === "2026-06-04", "post webinar");
assert(iso("2026-06-05", 7) === "2026-06-04", "QA before Friday");
assert(iso("2026-06-05", 8) === "2026-06-02", "rehearsal before Friday QA");
assert(iso("2026-06-05", 10) === "2026-06-08", "post Friday is Monday");
assert(iso("2026-06-08", 7) === "2026-06-05", "QA before Monday");
assert(iso("2026-06-08", 10) === "2026-06-09", "post Monday");

["2026-06-03", "2026-06-05", "2026-06-06", "2026-06-08", "2026-12-25", "2027-01-28"].forEach(function (event) {
  const dates = checklist.sections.map(function (section) {
    return schedule.targetDate(section.schedule, event).getTime();
  });
  const order = [0, 1, 2, 3, 4, 5, 6, 8, 7, 9, 10];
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
