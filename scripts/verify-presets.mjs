/* Synthetic preset checks. No real moderator names. */
import fs from "node:fs";
import vm from "node:vm";

const context = { globalThis: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../presets.js", import.meta.url), "utf8"), context);
const Presets = context.globalThis.WebinarPresets;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const library = Presets.defaultLibrary();
assert(library.moderators["CDI Innovation"].length === 0, "moderator presets ship empty");
assert(library.moderators.Quality.length === 0, "quality moderators ship empty");
assert(!JSON.stringify(library).includes("@solventum"), "no work emails in presets");
assert(!JSON.stringify(Presets.DEFAULT_PATTERNS).match(/[A-Z][a-z]+ [A-Z][a-z]+@/), "no personal names");

const parts = Presets.dateParts("2027-03-18");
assert(parts.YYYY === "2027" && parts.MM === "03" && parts.Mon === "Mar" && parts.Month === "March", "date parts");
assert(Presets.dateParts("2027-02-31") === null, "invalid date");

function webinar(category, date) {
  return {
    fields: { eventDate: date },
    settings: { category: category },
    generated: null,
  };
}

const cdi = webinar("CDI Innovation", "2027-03-18");
Presets.applyGenerated(cdi, library, null, { refreshModerators: true });
assert(cdi.generated.sfdcName.value === "HIS-CDI_Innovation_Webinar-US-2027_03-C", "cdi sfdc");
assert(cdi.generated.sfdcName.origin === "preset", "cdi sfdc origin");
assert(cdi.generated.eloquaName.value === "HIS-202703-us_en_Mar2027 CDI Innovation Webinar", "cdi eloqua");
assert(cdi.generated.sfdcId.value === "" && cdi.generated.sfdcId.origin === "empty", "sfdc id never generated");
assert(cdi.generated.promos[0].subject === "Register today | March 2027 Solventum CDI Innovation webinar", "cdi email 1");
assert(cdi.generated.promos[1].subject.indexOf("forget to register for our upcoming Solventum CDI Innovation webinar") !== -1, "cdi email 2");
assert(cdi.generated.promos[0].preview === "Reserve your spot for our upcoming Solventum CDI Innovation webinar in March 2027.", "cdi preview");
assert(cdi.generated.promos[0].sendDate === "", "send date stays blank");
assert(cdi.generated.promos[0].subjectOrigin === "preset", "subject from preset");
assert(cdi.generated.promos.length === 3, "three promo emails");
assert(cdi.generated.promos[2].subject === "" && cdi.generated.promos[2].preview === "", "email 3 pattern ships empty");
assert(cdi.generated.templateName.value === "HIS Webinar Template USA CDI", "cdi template");

const quality = webinar("Quality", "2027-01-21");
Presets.applyGenerated(quality, library, null, {});
assert(quality.generated.templateName.value === "HIS Webinar Template USA Quality", "quality template");
assert(quality.generated.sfdcName.value === "", "quality sfdc blank");
assert(quality.generated.eloquaName.value === "HIS-202701-us_en_Jan2027 Quality Webinar", "quality eloqua");
assert(quality.generated.promos[0].subject === "Register today | January 2027 Solventum Quality webinar", "quality subject");
assert(quality.generated.sfdcId.value === "", "quality sfdc id blank");

quality.generated.eloquaName.value = "Kept by hand";
quality.generated.eloquaName.origin = "edited";
quality.fields.eventDate = "2027-06-02";
Presets.applyGenerated(quality, library, null, {});
assert(quality.generated.eloquaName.value === "Kept by hand", "edited eloqua kept");
assert(quality.generated.promos[0].subject === "Register today | June 2027 Solventum Quality webinar", "unedited subject follows the new date");

const fromBrief = webinar("CDI Innovation", "2027-03-18");
Presets.applyGenerated(fromBrief, library, {
  eloquaName: { value: "HIS-REAL-CAMPAIGN", real: true },
  sfdcName: { value: "", real: false },
  sfdcId: { value: "701000000000000", real: true },
  promos: [
    { sendDate: "March 1, 2027", sendReal: true, subject: "", subjectReal: false, preview: "", previewReal: false },
    { sendDate: "", sendReal: false, subject: "A real second subject", subjectReal: true, preview: "", previewReal: false },
  ],
  moderators: [{ name: "Riley Sample", email: "riley.sample@example.com" }],
}, { refreshModerators: true });
assert(fromBrief.generated.eloquaName.value === "HIS-REAL-CAMPAIGN" && fromBrief.generated.eloquaName.origin === "brief", "real brief eloqua kept");
assert(fromBrief.generated.sfdcName.origin === "preset", "empty brief sfdc still generated");
assert(fromBrief.generated.sfdcId.value === "701000000000000" && fromBrief.generated.sfdcId.origin === "brief", "brief sfdc id kept");
assert(fromBrief.generated.promos[0].sendDate === "March 1, 2027", "brief send date kept");
assert(fromBrief.generated.promos[0].subjectOrigin === "preset", "placeholder subject still generated");
assert(fromBrief.generated.promos[1].subject === "A real second subject", "real subject kept");
assert(fromBrief.generated.moderators.length === 1 && fromBrief.generated.moderators[0].name === "Riley Sample", "brief moderator kept");

library.moderators["CDI Innovation"].push({ name: "Alex Example", email: "alex.example@example.com" });
fromBrief.generated.moderatorsTouched = false;
Presets.applyGenerated(fromBrief, library, null, { refreshModerators: true });
assert(fromBrief.generated.moderators.length === 2, "preset moderator added beside the brief");
assert(fromBrief.generated.eloquaName.value === "HIS-REAL-CAMPAIGN", "refresh does not replace a brief value");

fromBrief.fields.eventDate = "2027-08-04";
Presets.applyGenerated(fromBrief, library, null, {});
assert(fromBrief.generated.eloquaName.value === "HIS-REAL-CAMPAIGN", "date change keeps the brief value");
assert(fromBrief.generated.sfdcName.value === "HIS-CDI_Innovation_Webinar-US-2027_08-C", "date change regenerates the preset");

Presets.resetField(fromBrief, library, "eloquaName");
assert(fromBrief.generated.eloquaName.value === "HIS-202708-us_en_Aug2027 CDI Innovation Webinar", "reset returns the preset");
assert(fromBrief.generated.eloquaName.origin === "preset", "reset origin");

library.patterns.Quality.eloquaName = "QW-{Month}-{YYYY}";
const custom = webinar("Quality", "2027-01-21");
Presets.applyGenerated(custom, library, null, {});
assert(custom.generated.eloquaName.value === "QW-January-2027", "edited pattern is used");

const spanish = webinar("Spanish", "2027-03-18");
Presets.applyGenerated(spanish, library, null, {});
assert(spanish.generated.eloquaName.value === "" && spanish.generated.sfdcName.value === "", "spanish campaign patterns ship empty");
assert(spanish.generated.templateName.value === "HIS Webinar Template EMEA", "spanish template");
assert(library.patterns.Italian.templateName === "HIS Webinar Template EMEA", "italian template");
assert(library.patterns.Italian.sfdcName === "" && library.patterns.Italian.eloquaName === "", "italian campaign patterns ship empty");
assert(library.patterns.Italian.emails[2].subject === "" && library.patterns.Quality.emails[2].subject === "", "email 3 empty for known types");
assert(!library.patterns.Other, "other has no preset");
const unset = Presets.templateLines(library, "");
assert(unset.mode === "all" && unset.lines.length === 3, "unset shows three templates");
assert(unset.lines[2].label === "Italian and Spanish", "shared emea label");
assert(Presets.templateLines(library, "Italian").name === "HIS Webinar Template EMEA", "italian line");
assert(Presets.templateLines(library, "Other").text === "Choose the template with the planner", "other planner note");

console.log("presets verify ok");
