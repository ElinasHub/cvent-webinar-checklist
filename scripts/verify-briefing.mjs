/* Parser checks for the synthetic briefing fixture. No real briefings. */
import fs from "node:fs";
import vm from "node:vm";

const context = {
  globalThis: {},
  TextDecoder,
  DecompressionStream,
  CompressionStream,
  Blob,
  Response,
  Uint8Array,
  btoa,
  atob,
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../docx-read.js", import.meta.url), "utf8"), context);
vm.runInContext(fs.readFileSync(new URL("../briefing.js", import.meta.url), "utf8"), context);
const Briefing = context.globalThis.Briefing;
const DocxRead = context.globalThis.DocxRead;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(Briefing.cventLength("Hello\nWorld") === 15, "line break counts as 5");
assert(Briefing.cventLength("Hello\n\nWorld") === 20, "blank line counts as 10");
assert(Briefing.parseEventDate("March 18, 2027") === "2027-03-18", "month name");
assert(Briefing.parseEventDate("3/18/2027") === "2027-03-18", "us numeric");
assert(Briefing.parseEventDate("18 March 2027") === "2027-03-18", "day month");
assert(Briefing.parseEventDate("2027-03-18") === "2027-03-18", "iso");
assert(Briefing.parseEventDate("not a date") === "", "unparseable");

const buf = fs.readFileSync(new URL("../fixtures/sample-briefing.docx", import.meta.url));
const blocks = await DocxRead.readDocx(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const built = Briefing.interpretBlocks(blocks);
assert(built.fields.name === "Sample Quality Webinar", "title");
assert(built.fields.eventDate === "2027-03-18", "date");
assert(built.fields.timeEt === "1:00-2:00 p.m. ET", "time");
assert(built.scheduleOverrides.s9 === "2027-03-16", "dry run");
assert(built.briefing.counts.short > 550, "short description over limit");
assert(!built.briefing.sections[2].fields.find((item) => item.key === "short").value.includes("Copilot"), "instructions stripped");
assert(built.briefing.sections[3].speakers.length === 2, "two speakers, empty and Bio placeholder dropped");
assert(built.briefing.sections[3].speakers[1].fields.find((item) => item.key === "bio").value === "", "Bio placeholder");
assert(built.summary.missing.indexOf("Email address *") !== -1, "missing required email");
assert(built.summary.missing.indexOf("Eloqua campaign name") !== -1, "highlighted eloqua missing");
assert(built.summary.missing.indexOf("SFDC campaign ID") !== -1, "template id missing");
assert(built.summary.missing.some((label) => label.indexOf("Subject line") === 0), "highlighted subject missing");
assert(built.settings.certificates === "yes" && built.settings.polls === "no", "settings");
assert(built.notes["s5-g1-i4"].includes("Certificates of completion needed? Yes"), "certificate note");
assert(built.notes["s4-g1-i4"].includes("speaker@example.com"), "speaker note");
assert(built.notes["s5-g1-i1"].includes("March 1, 2027"), "promo email note");
assert(!built.notes["s5-g1-i1"].includes("Register today I January"), "placeholder subject not in note");
assert(!Object.values(built.notes).some((note) => note.includes("solventum.com")), "no real emails");

const round = await Briefing.decodeShare(await Briefing.encodeShare({ id: "sample", fields: built.fields }));
assert(round.fields.name === "Sample Quality Webinar", "share round trip");

console.log("briefing verify ok");
