/* Turn a Cvent / Quality Webinar Request into checklist fields.
   Labels are matched by text, not table position. */
(function (root) {
  const MONTHS = {
    january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4,
    may: 5, june: 6, jun: 6, july: 7, jul: 7, august: 8, aug: 8,
    september: 9, sept: 9, sep: 9, october: 10, oct: 10, november: 11, nov: 11,
    december: 12, dec: 12,
  };

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function isoDate(year, month, day) {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    const date = new Date(y, m - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return "";
    return y + "-" + pad(m) + "-" + pad(d);
  }

  function parseEventDate(text) {
    if (!text) return "";
    const cleaned = String(text)
      .replace(/\u00a0/g, " ")
      .replace(/(\d+)(st|nd|rd|th)\b/gi, "$1")
      .trim();
    let match = cleaned.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
    if (match) return isoDate(match[1], match[2], match[3]);
    match = cleaned.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2}),?\s+(20\d{2})\b/i);
    if (match) return isoDate(match[3], MONTHS[match[1].toLowerCase().replace(/\./g, "")], match[2]);
    match = cleaned.match(/\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?,?\s+(20\d{2})\b/i);
    if (match) return isoDate(match[3], MONTHS[match[2].toLowerCase().replace(/\./g, "")], match[1]);
    match = cleaned.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2})\b/);
    if (match) return isoDate(match[3], match[1], match[2]);
    return "";
  }

  function clockToken(token) {
    const match = String(token || "").trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/i);
    if (!match) return null;
    const hour = Number(match[1]);
    const minute = match[2] == null ? 0 : Number(match[2]);
    if (minute > 59 || hour > 23) return null;
    let period = "";
    if (match[3]) {
      period = match[3].toLowerCase().replace(/\./g, "").charAt(0) === "p" ? "pm" : "am";
      if (hour < 1 || hour > 12) return null;
    } else if (hour > 12) {
      period = "24";
    }
    return { hour: hour, minute: minute, period: period };
  }

  function toMinutes(clock, inherited) {
    if (!clock) return null;
    let hour = clock.hour;
    let period = clock.period || inherited || "";
    if (period === "am" || period === "pm") {
      if (hour < 1 || hour > 12) return null;
      if (hour === 12) hour = period === "am" ? 0 : 12;
      else if (period === "pm") hour += 12;
    }
    if (hour > 23) return null;
    return hour * 60 + clock.minute;
  }

  function formatMinutes(mins) {
    let hour = Math.floor(mins / 60);
    const minute = mins % 60;
    const period = hour >= 12 ? "PM" : "AM";
    hour %= 12;
    if (hour === 0) hour = 12;
    return hour + ":" + pad(minute) + " " + period;
  }

  function parseTimeRange(text) {
    const cleaned = String(text || "")
      .replace(/\u00a0/g, " ")
      .replace(/\([^)]*\)/g, " ")
      .replace(/\b(?:e\.?t\.?|eastern(?:\s+time)?)\b/ig, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return { start: "", end: "" };
    const parts = cleaned.split(/\s*(?:\u2013|\u2014|-|\bto\b)\s*/i).filter(Boolean);
    if (parts.length === 1) {
      const clock = clockToken(parts[0]);
      const mins = clock ? toMinutes(clock, "") : null;
      if (mins == null) return { start: cleaned, end: "" };
      return { start: formatMinutes(mins), end: "" };
    }
    const startClock = clockToken(parts[0]);
    const endClock = clockToken(parts[1]);
    if (!startClock || !endClock) return { start: cleaned, end: "" };
    let inherited = "";
    if (!startClock.period && (endClock.period === "am" || endClock.period === "pm")) {
      const endMins = toMinutes(endClock, "");
      const same = toMinutes(startClock, endClock.period);
      if (same != null && endMins != null && same < endMins) inherited = endClock.period;
      else inherited = endClock.period === "pm" ? "am" : "pm";
    }
    const startMins = toMinutes(startClock, inherited);
    const endMins = toMinutes(endClock, "");
    if (startMins == null || endMins == null) return { start: cleaned, end: "" };
    return { start: formatMinutes(startMins), end: formatMinutes(endMins) };
  }

  function formatTimeRange(start, end) {
    const left = String(start || "").trim();
    const right = String(end || "").trim();
    if (!left && !right) return "";
    if (left && !right) return /\bET\b/i.test(left) ? left : left + " ET";
    if (!left && right) return /\bET\b/i.test(right) ? right : right + " ET";
    const leftPeriod = (left.match(/\b(AM|PM)\b/i) || [])[1];
    const rightPeriod = (right.match(/\b(AM|PM)\b/i) || [])[1];
    const endLabel = /\bET\b/i.test(right) ? right : right + " ET";
    if (leftPeriod && rightPeriod && leftPeriod.toUpperCase() === rightPeriod.toUpperCase()) {
      return left.replace(/\s*(AM|PM)\s*$/i, "") + "\u2013" + endLabel;
    }
    return left + "\u2013" + endLabel;
  }

  function detectCategory(parts) {
    const blob = (parts || []).filter(Boolean).join("\n");
    if (/cdi\s*innovation/i.test(blob)) return "CDI Innovation";
    if (/\bquality\b/i.test(blob)) return "Quality";
    return "";
  }

  /* Cvent's calendar count: characters with spaces, 5 per line break, 10 per blank line. */
  function cventLength(text) {
    const norm = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    let count = 0;
    norm.split("\n").forEach(function (line) {
      count += line.length;
    });
    const runs = norm.match(/\n+/g) || [];
    runs.forEach(function (run) {
      const blankLines = Math.floor(run.length / 2);
      const breaks = run.length % 2;
      count += blankLines * 10 + breaks * 5;
    });
    return count;
  }

  function norm(text) {
    return String(text || "")
      .replace(/\u00a0/g, " ")
      .replace(/\*/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function cleanValue(value) {
    let text = String(value || "").replace(/\u00a0/g, " ").replace(/[ \t]+\n/g, "\n").trim();
    const marker = /type your description here\s*>/i;
    if (marker.test(text)) text = text.split(marker).pop().trim();
    const flat = text.replace(/\s+/g, " ").trim().toLowerCase();
    const placeholders = {
      "": true,
      bio: true,
      "body copy": true,
      "type your description here >": true,
      "type your description here>": true,
      'list pdf titles and file links, or enter "none."': true,
      "list pdf titles and file links, or enter “none.”": true,
      "list pdf titles and file links, or enter “none”.": true,
      "lisa to put the requirements": true,
      "tracking links": true,
      "lisa to put the requirements tracking links": true,
      "none.": true,
      none: true,
    };
    if (placeholders[flat]) return "";
    if (/easiest option: paste your full webinar description/i.test(text) && /characters \(with spaces\)/i.test(text)) {
      return "";
    }
    if (/^write 1[–-]2 sentences/i.test(flat)) return "";
    return text.trim();
  }

  function parseYesNo(value) {
    const text = String(value || "").replace(/\u00a0/g, " ").trim();
    if (!text) return "";
    const yes = /(?:☑|☒|✓|✔|✅|\[x\])\s*yes\b/i.test(text);
    const no = /(?:☑|☒|✓|✔|✅|\[x\])\s*no\b/i.test(text);
    if (yes && !no) return "Yes";
    if (no && !yes) return "No";
    const stripped = text.replace(/[☑☒✓✔✅☐□]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    if (stripped === "yes") return "Yes";
    if (stripped === "no") return "No";
    if (stripped === "yes no" || stripped === "no yes") return "";
    return cleanValue(text);
  }

  function sectionIdFromHeading(text) {
    const t = norm(text);
    const num = t.match(/^(\d+)/);
    if (!num) {
      if (t.includes("added by elina") || t.includes("how to join")) return "descriptions";
      return "";
    }
    const n = num[1];
    if (n === "1" && t.includes("requester")) return "requester";
    if (n === "2" && t.includes("date")) return "dates";
    if (n === "3" && (t.includes("title") || t.includes("description"))) return "descriptions";
    if (n === "4" && t.includes("speaker")) return "speakers";
    if (n === "5" && t.includes("moderator")) return "moderators";
    if (n === "6" && t.includes("campaign")) return "campaigns";
    if (n === "7" && t.includes("email")) return "emails";
    if (n === "8" && (t.includes("thank") || t.includes("post"))) return "thanks";
    if (n === "9" && (t.includes("setup") || t.includes("event"))) return "setup";
    if (n === "10" && (t.includes("claravine") || t.includes("tracking") || t.includes("link"))) return "links";
    return "";
  }

  function isGrid(rows) {
    if (!rows.length) return false;
    const header = rows[0].map(function (cell) { return norm(asCell(cell).text); });
    if (header.some(function (cell) { return cell === "name"; }) && header.some(function (cell) { return cell.includes("email"); })) {
      return true;
    }
    const filled = header.filter(Boolean);
    if (filled.length >= 3 && !rows[0].join(" ").includes("*")) return true;
    return false;
  }

  function isCheckCell(text) {
    const compact = String(text || "").replace(/\s/g, "");
    return compact === "" || /^[☑☒✓✔✅☐□]+$/.test(compact);
  }

  function checkedCell(text) {
    return /[☑☒✓✔✅]/.test(String(text || ""));
  }

  function field(label, value, key) {
    const required = String(label || "").includes("*");
    const yesNo = key === "certificates" || key === "polls";
    const cleaned = yesNo ? parseYesNo(value) : cleanValue(value);
    return {
      key: key,
      label: String(label || "").replace(/\s+/g, " ").trim(),
      value: cleaned,
      required: required,
      multiline: /description|bio|blurb|body|question|resource|join/i.test(label),
    };
  }

  function matchKey(sectionId, label) {
    const t = norm(label);
    if (!t) return "";
    if (sectionId === "requester") {
      if (t === "name") return "name";
      if (t.includes("email")) return "email";
      if (t.includes("teams")) return "teamsFolder";
      if (t.includes("airtable")) return "airtable";
    }
    if (sectionId === "dates") {
      if (t === "date") return "date";
      if (t.includes("time") && !t.includes("dry")) return "time";
      if (t.includes("dry")) return "dryRun";
    }
    if (sectionId === "descriptions") {
      if (t.includes("title")) return "title";
      if (t.includes("long")) return "long";
      if (t.includes("short") || t.includes("calendar")) return "short";
      if (t.includes("join") || t.includes("add this language")) return "howToJoin";
    }
    if (sectionId === "speakers") {
      if (t.includes("full name") || t === "name") return "fullName";
      if (t.includes("job")) return "jobTitle";
      if (t.includes("company")) return "company";
      if (t.includes("email")) return "email";
      if (t === "bio" || t.startsWith("bio ")) return "bio";
    }
    if (sectionId === "campaigns") {
      if (t.includes("sfdc") && t.includes("name")) return "sfdcName";
      if (t.includes("sfdc") && t.includes("id")) return "sfdcId";
      if (t.includes("eloqua")) return "eloquaName";
    }
    if (sectionId === "thanks") {
      if (t.includes("resource name")) return "resourceName";
      if (t.includes("url") || t.includes("cid")) return "resourceUrl";
      if (t.includes("blurb")) return "blurb";
    }
    if (sectionId === "setup") {
      if (t.includes("poll question")) return "pollQuestions";
      if (t.includes("poll")) return "polls";
      if (t.includes("certificate")) return "certificates";
      if (t.includes("session")) return "sessionResources";
      if (t.includes("attendee") || t.includes("hub")) return "hubResources";
    }
    if (sectionId === "emails" && (t.includes("body") || t.includes("copy"))) return "body";
    return "";
  }

  function asCell(cell) {
    if (cell && typeof cell === "object") {
      return { text: String(cell.text || ""), highlighted: !!cell.highlighted };
    }
    return { text: String(cell || ""), highlighted: false };
  }

  const TEMPLATE_DEFAULTS = {
    "his-202701-us_en_jan2027 quality webinar": true,
    "his-quality_webinar-us-2027_01-c": true,
    "701jw00001kshw8ian": true,
    "register today i january 2027 solventum quality webinar": true,
  };

  function isTemplateDefault(text) {
    const key = String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    return !!TEMPLATE_DEFAULTS[key];
  }

  function blankIfPlaceholder(item, rawText, highlighted) {
    if (highlighted || isTemplateDefault(item.value) || isTemplateDefault(rawText)) {
      item.value = "";
      item.placeholder = true;
    }
    return item;
  }

  function rowsToFields(sectionId, rows) {
    const fields = [];
    for (let i = 0; i < rows.length; i += 1) {
      const cells = rows[i].map(asCell);
      const label = cells[0] ? cells[0].text.trim() : "";
      if (cells.length >= 2 && norm(label)) {
        const key = matchKey(sectionId, label);
        if (key || label.length < 160) {
          const raw = cells.slice(1).map(function (cell) { return cell.text.trim(); }).join("\n");
          const highlighted = cells.slice(1).some(function (cell) { return cell.highlighted; });
          fields.push(blankIfPlaceholder(field(label, raw, key || "extra"), raw, highlighted));
          continue;
        }
      }
      if (norm(label) && matchKey(sectionId, label) && rows[i + 1] && cells.length < 2) {
        const nextCells = rows[i + 1].map(asCell);
        const raw = nextCells.map(function (cell) { return cell.text.trim(); }).filter(Boolean).join("\n");
        const highlighted = nextCells.some(function (cell) { return cell.highlighted; });
        fields.push(blankIfPlaceholder(field(label, raw, matchKey(sectionId, label)), raw, highlighted));
        i += 1;
      }
    }
    const seen = {};
    return fields.filter(function (item) {
      if (!item.key || item.key === "extra") return item.value || item.label;
      if (seen[item.key]) return false;
      seen[item.key] = true;
      return true;
    });
  }

  function gridRows(rows) {
    const header = rows[0].map(function (cell) { return asCell(cell).text.replace(/\s+/g, " ").trim(); });
    let checkIndex = -1;
    if (header.length && isCheckCell(header[0]) && rows.slice(1).every(function (row) { return isCheckCell(asCell(row[0]).text); })) {
      checkIndex = 0;
    }
    const columns = [];
    const indexes = [];
    header.forEach(function (label, index) {
      if (index === checkIndex || !norm(label)) return;
      columns.push(label);
      indexes.push(index);
    });
    const data = [];
    const placeholders = [];
    rows.slice(1).forEach(function (row) {
      const cells = row.map(asCell);
      const checked = checkIndex === -1 ? true : checkedCell(cells[checkIndex] ? cells[checkIndex].text : "");
      const rowLabel = cells[0] && cells[0].text ? cells[0].text.replace(/\s+/g, " ").trim() : "row";
      const values = indexes.map(function (index, columnIndex) {
        const cell = cells[index] || { text: "", highlighted: false };
        const cleaned = cleanValue(cell.text);
        if (cell.highlighted || isTemplateDefault(cleaned)) {
          placeholders.push(columns[columnIndex] + " for " + rowLabel);
          return "";
        }
        return cleaned;
      });
      const any = values.some(Boolean) || placeholders.length;
      if (!values.some(Boolean) && !cells.some(function (cell) { return cell.highlighted; })) return;
      if (checkIndex !== -1 && !checked && !values.some(Boolean)) return;
      if (checked || checkIndex === -1 || values.some(Boolean)) data.push(values);
    });
    return { columns: columns, rows: data, placeholders: placeholders };
  }

  function emptySections() {
    return [
      { id: "requester", title: "1. Requester", fields: [] },
      { id: "dates", title: "2. Webinar dates", fields: [] },
      { id: "descriptions", title: "3. Title and descriptions", fields: [] },
      { id: "speakers", title: "4. Speakers", speakers: [] },
      { id: "moderators", title: "5. Event moderators", columns: ["Name", "Email"], rows: [] },
      { id: "campaigns", title: "6. Campaigns", fields: [] },
      { id: "emails", title: "7. Promotional emails", columns: [], rows: [], fields: [] },
      { id: "thanks", title: "8. Post-webinar thank-you", fields: [] },
      { id: "setup", title: "9. Event setup", fields: [] },
      { id: "links", title: "10. Claravine tracking links", columns: [], rows: [] },
    ];
  }

  function byId(sections, id) {
    return sections.filter(function (section) { return section.id === id; })[0];
  }

  function interpret(blocks) {
    const sections = emptySections();
    let current = "";
    blocks.forEach(function (block) {
      if (block.type === "p") {
        const next = sectionIdFromHeading(block.text);
        if (next) current = next;
        return;
      }
      if (!current || block.type !== "table") return;
      const rows = block.rows || [];
      if (!rows.length) return;
      const banner = rows.map(function (row) {
        return row.map(function (cell) { return asCell(cell).text; }).join(" ");
      }).join(" ");
      if (/webinar request/i.test(banner) && /shaded boxes/i.test(banner)) return;
      const section = byId(sections, current);
      if (current === "speakers") {
        const fields = rowsToFields(current, rows);
        if (!fields.some(function (item) { return item.key === "fullName"; })) return;
        if (fields.every(function (item) { return !item.value; })) return;
        section.speakers.push({ fields: fields });
        return;
      }
      if (current === "moderators" || current === "links" || (current === "emails" && isGrid(rows))) {
        const grid = gridRows(rows);
        if (grid.columns.length) {
          section.columns = grid.columns;
          section.rows = (section.rows || []).concat(grid.rows);
          section.placeholders = (section.placeholders || []).concat(grid.placeholders || []);
        }
        return;
      }
      const fields = rowsToFields(current, rows);
      fields.forEach(function (item) {
        if (item.key !== "extra" && section.fields.some(function (existing) { return existing.key === item.key; })) return;
        section.fields.push(item);
      });
    });
    return sections;
  }

  function valueOf(sections, sectionId, key) {
    const section = byId(sections, sectionId);
    if (!section || !section.fields) return "";
    const found = section.fields.filter(function (item) { return item.key === key; })[0];
    return found ? found.value : "";
  }

  function speakersOf(sections) {
    const section = byId(sections, "speakers");
    if (!section) return [];
    return (section.speakers || []).map(function (speaker) {
      const get = function (key) {
        const found = speaker.fields.filter(function (item) { return item.key === key; })[0];
        return found ? found.value : "";
      };
      return {
        fullName: get("fullName"),
        jobTitle: get("jobTitle"),
        company: get("company"),
        email: get("email"),
        bio: get("bio"),
      };
    }).filter(function (speaker) {
      return speaker.fullName || speaker.jobTitle || speaker.company || speaker.email || speaker.bio;
    });
  }

  function speakerText(speakers) {
    return speakers.map(function (speaker) {
      const who = [speaker.fullName, [speaker.jobTitle, speaker.company].filter(Boolean).join(", "), speaker.email]
        .filter(Boolean)
        .join(" — ");
      return speaker.bio ? who + "\n" + speaker.bio : who;
    }).join("\n\n");
  }

  function putNote(notes, id, text) {
    if (text && text.trim()) notes[id] = text.trim();
  }

  function buildFromSections(sections) {
    const title = valueOf(sections, "descriptions", "title");
    const dateText = valueOf(sections, "dates", "date");
    const time = valueOf(sections, "dates", "time");
    const dryText = valueOf(sections, "dates", "dryRun");
    const eloquaRaw = valueOf(sections, "campaigns", "eloquaName");
    const sfdcName = valueOf(sections, "campaigns", "sfdcName");
    const range = parseTimeRange(time);
    const eventDate = parseEventDate(dateText);
    const dryDate = parseEventDate(dryText);
    const longText = valueOf(sections, "descriptions", "long");
    const shortText = valueOf(sections, "descriptions", "short");
    const longCount = cventLength(longText);
    const shortCount = cventLength(shortText);
    const speakers = speakersOf(sections);
    const certificates = valueOf(sections, "setup", "certificates");
    const polls = valueOf(sections, "setup", "polls");
    const pollQuestions = valueOf(sections, "setup", "pollQuestions");
    const sessionResources = valueOf(sections, "setup", "sessionResources");
    const hubResources = valueOf(sections, "setup", "hubResources");
    const howToJoin = valueOf(sections, "descriptions", "howToJoin");
    const warnings = [];
    if (dateText && !eventDate) {
      warnings.push('Event date could not be read from "' + dateText + '". It was left blank.');
    }
    if (dryText && !dryDate) {
      warnings.push('Dry run date could not be read from "' + dryText + '". Rehearsal keeps the calculated target.');
    }
    if (shortText && shortCount > 550) {
      warnings.push("Short description is over the 550-character calendar limit (" + shortCount + ").");
    }

    const missing = [];
    function addMissing(label) {
      const clean = String(label || "").replace(/\s+/g, " ").trim();
      if (clean && missing.indexOf(clean) === -1) missing.push(clean);
    }
    sections.forEach(function (section) {
      (section.fields || []).forEach(function (item) {
        if (item.placeholder || (item.required && !item.value)) addMissing(item.label);
      });
      (section.placeholders || []).forEach(addMissing);
    });

    const filled = [];
    if (title) filled.push("Webinar title");
    if (eventDate) filled.push("Event date");
    if (range.start || range.end) filled.push("Time (ET)");
    if (dryDate) filled.push("Dry run date");
    if (longText) filled.push("Long description (" + longCount + " characters)");
    if (shortText) filled.push("Short description (" + shortCount + " characters)");
    if (speakers.length) filled.push(speakers.length === 1 ? "1 speaker" : speakers.length + " speakers");
    const moderators = byId(sections, "moderators");
    if (moderators && moderators.rows && moderators.rows.length) {
      filled.push(moderators.rows.length === 1 ? "1 moderator" : moderators.rows.length + " moderators");
    }
    if (sfdcName || valueOf(sections, "campaigns", "sfdcId")) {
      filled.push("Campaigns");
    }
    const emails = byId(sections, "emails");
    if (emails && emails.rows && emails.rows.some(function (row) { return row.join("").trim(); })) filled.push("Promotional emails");
    if (certificates) filled.push("Certificates: " + certificates);
    if (polls) filled.push("Polls: " + polls);

    const notes = {};
    const speakerBlock = speakerText(speakers);
    if (speakerBlock) putNote(notes, "s4-g1-i1", "Briefing speakers:\n" + speakerBlock);
    if (certificates === "Yes") {
      putNote(notes, "s5-g1-i5", "Briefing: Certificates of completion needed? Yes");
    }
    if (pollQuestions) putNote(notes, "s4-g2-i1", "Poll questions:\n" + pollQuestions);
    const sessionBits = [];
    if (longText) sessionBits.push("Long description:\n" + longText);
    if (shortText) sessionBits.push("Short description (" + shortCount + " characters, 550 calendar limit):\n" + shortText);
    if (howToJoin) sessionBits.push("How to Join:\n" + howToJoin);
    if (sessionResources) sessionBits.push("Session resources: " + sessionResources);
    if (hubResources) sessionBits.push("Attendee Hub resources: " + hubResources);
    if (sessionBits.length) putNote(notes, "s4-g1-i2", "Briefing:\n" + sessionBits.join("\n"));
    const confirmBits = [];
    if (title) confirmBits.push("Title: " + title);
    if (eventDate || dateText) confirmBits.push("Date: " + (eventDate || dateText));
    if (time) confirmBits.push("Time (ET): " + time);
    if (confirmBits.length) putNote(notes, "s1-g1-i1", "Briefing:\n" + confirmBits.join("\n"));
    const emailSection = byId(sections, "emails");
    if (emailSection && emailSection.rows && emailSection.rows.length) {
      const lines = emailSection.rows.map(function (row) {
        return [row[0], row[1] ? "send " + row[1] : "", row[2] ? "subject " + row[2] : ""].filter(Boolean).join(" — ");
      }).filter(Boolean);
      if (lines.length) putNote(notes, "s6-g1-i1", "Briefing promotional emails:\n" + lines.join("\n"));
    }
    const setting = function (value) {
      if (value === "Yes") return "yes";
      if (value === "No") return "no";
      return "";
    };

    const toFill = [];
    sections.forEach(function (section) {
      if (section.fields) {
        section.fields = section.fields.filter(function (item) {
          if (section.id === "dates" && (item.key === "date" || item.key === "time" || item.key === "dryRun")) return false;
          if (section.id === "descriptions" && item.key === "title") return false;
          return true;
        });
      }
    });
    function realField(sectionId, key) {
      const section = byId(sections, sectionId);
      const item = section && section.fields && section.fields.filter(function (entry) { return entry.key === key; })[0];
      const value = item && !item.placeholder ? String(item.value || "").trim() : "";
      return { value: value, real: !!value };
    }
    const promoRows = emailSection && emailSection.rows ? emailSection.rows : [];
    const campaignFacts = {
      sfdcName: realField("campaigns", "sfdcName"),
      eloquaName: realField("campaigns", "eloquaName"),
      sfdcId: realField("campaigns", "sfdcId"),
      promos: promoRows.slice(0, 3).map(function (row) {
        const sendDate = String(row[1] || "").trim();
        const subject = String(row[2] || "").trim();
        const preview = String(row[3] || "").trim();
        return {
          label: String(row[0] || "").trim(),
          sendDate: sendDate,
          subject: subject,
          preview: preview,
          sendReal: !!sendDate,
          subjectReal: !!subject,
          previewReal: !!preview,
        };
      }),
      moderators: ((byId(sections, "moderators") || {}).rows || []).map(function (row) {
        return { name: String(row[0] || "").trim(), email: String(row[1] || "").trim() };
      }).filter(function (mod) { return mod.name || mod.email; }),
    };

    return {
      fields: {
        name: title,
        eventDate: eventDate,
        timeStart: range.start,
        timeEnd: range.end,
        dryRun: dryText,
      },
      templateHeader: "",
      categorySignals: [title, sfdcName, eloquaRaw],
      category: detectCategory([title, sfdcName, eloquaRaw]),
      settings: {
        certificates: setting(certificates),
        polls: setting(polls),
        pollQuestions: pollQuestions || "",
      },
      scheduleOverrides: dryDate ? { s8: dryDate } : null,
      notes: notes,
      briefing: {
        expanded: true,
        dateWarning: dateText && !eventDate ? warnings[0] : "",
        counts: { long: longCount, short: shortCount },
        sections: sections,
      },
      summary: { filled: filled, missing: missing, warnings: warnings, toFill: toFill },
      campaignFacts: campaignFacts,
    };
  }

  function interpretBlocks(blocks) {
    let templateHeader = "";
    (blocks || []).forEach(function (block) {
      if (!templateHeader && block.type === "p" && /webinar request/i.test(block.text || "")) {
        templateHeader = String(block.text).replace(/\s+/g, " ").trim();
      }
    });
    const built = buildFromSections(interpret(blocks));
    built.templateHeader = templateHeader;
    built.category = detectCategory((built.categorySignals || []).concat([templateHeader]));
    return built;
  }

  async function encodeShare(webinar) {
    const json = JSON.stringify(webinar);
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    let binary = "";
    bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
    return "v1." + btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  async function decodeShare(payload) {
    const body = String(payload || "").replace(/^v1\./, "").replace(/-/g, "+").replace(/_/g, "/");
    const padded = body + "===".slice((body.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const json = await new Response(stream).text();
    return JSON.parse(json);
  }

  root.Briefing = {
    parseEventDate: parseEventDate,
    parseTimeRange: parseTimeRange,
    formatTimeRange: formatTimeRange,
    detectCategory: detectCategory,
    cventLength: cventLength,
    interpret: interpret,
    interpretBlocks: interpretBlocks,
    buildFromSections: buildFromSections,
    encodeShare: encodeShare,
    decodeShare: decodeShare,
    valueOf: valueOf,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
