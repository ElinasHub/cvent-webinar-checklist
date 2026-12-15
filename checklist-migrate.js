/* Remap checks and notes when checklist ids change.
   Version 2 was the shortened checklist. Version 3 drops steps the
   meeting request already covers and the two Lisa confirm items.
   Version 7 applies the QA action-step edits. Unchanged ids pass through. */
(function (root) {
  const ITEM_MAP_V2 = {
    "s1-g1-i1": "s2-g1-i1",
    "s1-g1-i2": "s2-g1-i2",
    "s1-g1-i3": "s2-g1-i3",
    "s1-g1-i4": "s2-g1-i4",
    "s1-g1-i6": "s2-g1-i6",
    "s2-g1-i1": "s3-g1-i1",
    "s2-g1-i2": "s3-g1-i2",
    "s2-g2-i1": "s3-g2-i1",
    "s3-g1-i1": "s4-g1-i4",
    "s3-g1-i2": "s4-g1-i4",
    "s3-g1-i3": "s4-g1-i5",
    "s3-g1-i5": "s4-g1-i10",
    "s4-g1-i1": "s2-g1-i3",
    "s4-g1-i8": "s5-g1-i6",
    "s4-g1-i9": "s5-g1-i7",
    "s4-g1-i2": "s5-g1-i3",
    "s5-g1-i1": "s6-g1-i1",
    "s6-g1-i1": "s7-g1-i1",
    "s6-g1-i2": "s7-g1-i1",
    "s6-g1-i7": "s7-g1-i2",
    "s6-g2-i1": "s7-g2-i1",
    "s6-g2-i3": "s7-g2-i2",
    "s8-g2-i1": "s8-g1-i1",
    "s8-g2-i5": "s8-g1-i2",
    "s9-g1-i1": "s9-g1-i7",
    "s9-g1-i2": "s9-g1-i6",
    "s9-g1-i3": "s9-g1-i7",
    "s9-g1-i5": "s9-g1-i8",
    "s9-g1-i6": "s9-g1-i9",
    "s10-g1-i1": "s10-g1-i1",
    "s10-g1-i4": "s10-g1-i1",
    "s10-g2-i1": "s10-g1-i1",
    "s11-g1-i1": "s11-g1-i1",
    "s11-g1-i2": "s11-g1-i1",
    "s11-g1-i3": "s11-g1-i1",
    "s11-g1-i6": "s11-g1-i5",
    "s11-g1-i7": "s11-g2-i1",
    "s11-g1-i8": "s11-g2-i2",
    "s11-g2-i1": "s11-g1-i2",
    "s11-g2-i5": "s11-g2-i2",
  };
  const ITEM_MAP_V3 = {
    "s1-g2-i1": null,
    "s1-g2-i2": null,
    "s2-g1-i1": null,
    "s2-g1-i2": "s2-g1-i1",
    "s2-g1-i3": "s2-g1-i2",
    "s2-g1-i4": null,
    "s2-g1-i5": "s2-g1-i3",
    "s2-g1-i6": "s2-g1-i4",
    "s4-g2-i1": "s4-g1-i11",
    "s5-g1-i1": "s6-g1-i1",
    "s5-g1-i2": "s5-g1-i2",
    "s5-g1-i3": "s5-g1-i1",
    "s5-g1-i5": null,
    "s5-g1-i6": null,
    "s5-g1-i7": "s5-g1-i5",
    "s6-g1-i1": "s7-g1-i1",
    "s7-g1-i1": "s8-g1-i1",
    "s7-g1-i2": "s8-g1-i2",
    "s7-g2-i1": null,
    "s7-g2-i2": null,
    "s8-g1-i1": "s9-g1-i1",
    "s8-g1-i2": "s9-g1-i2",
    "s8-g1-i3": "s9-g1-i3",
    "s9-g1-i1": "s10-g1-i1",
    "s9-g1-i2": "s10-g1-i2",
    "s9-g1-i3": "s10-g1-i3",
    "s9-g1-i4": "s10-g1-i4",
    "s9-g1-i5": "s10-g1-i5",
    "s9-g1-i6": "s10-g1-i6",
    "s9-g1-i7": "s10-g1-i7",
    "s9-g1-i8": "s10-g1-i8",
    "s9-g1-i9": "s10-g1-i9",
    "s10-g1-i1": "s11-g1-i1",
    "s10-g1-i2": "s11-g1-i2",
    "s10-g1-i3": "s11-g1-i3",
    "s10-g1-i4": "s11-g1-i4",
    "s10-g1-i5": "s11-g1-i5",
    "s10-g1-i6": "s11-g1-i6",
    "s10-g1-i7": "s11-g1-i7",
    "s11-g1-i1": "s12-g1-i1",
    "s11-g1-i2": null,
    "s11-g1-i3": null,
    "s11-g1-i4": null,
    "s11-g1-i5": null,
    "s11-g1-i6": "s12-g1-i2",
    "s11-g2-i1": "s12-g2-i1",
    "s11-g2-i2": "s12-g2-i2",
  };
  const DECISION_MAP = {
    d1: "d1",
    d2: "d2",
    d3: "d3",
    d4: null,
    d5: "d4",
    d6: "d5",
    d7: "d6",
  };

  function remap(bag, map, dropUnknownIds) {
    const out = {};
    Object.keys(bag || {}).forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        const dest = map[key];
        if (!dest || out[dest] != null) return;
        out[dest] = bag[key];
        return;
      }
      if (dropUnknownIds && (/^s\d+-/.test(key) || /^d\d+$/.test(key))) return;
      out[key] = bag[key];
    });
    return out;
  }

  function copy(raw) {
    const next = {};
    Object.keys(raw).forEach(function (key) { next[key] = raw[key]; });
    return next;
  }

  const DECISION_MAP_V4 = {
    d1: null,
    d2: null,
    d3: null,
    d4: "d1",
    d5: "d2",
    d6: "d3",
  };

  function shiftAfterDescription(key) {
    const match = /^s(\d+)(.*)$/.exec(key);
    if (!match) return key;
    const number = Number(match[1]);
    if (number < 3) return key;
    if (number === 3) return null;
    return "s" + (number - 1) + match[2];
  }

  function shiftBag(bag) {
    const out = {};
    Object.keys(bag || {}).forEach(function (key) {
      const dest = shiftAfterDescription(key);
      if (!dest || out[dest] != null) return;
      out[dest] = bag[key];
    });
    return out;
  }

  function shiftOverrides(overrides) {
    if (!overrides) return overrides;
    const out = {};
    Object.keys(overrides).forEach(function (key) {
      const dest = shiftAfterDescription(key);
      if (!dest) return;
      out[dest] = overrides[key];
    });
    return Object.keys(out).length ? out : null;
  }

  const ITEM_MAP_V6 = {
    "s1-g1-i1": "s1-g1-i1",
    "s1-g1-i2": "s1-g1-i4",
    "s2-g1-i1": "s2-g1-i1",
    "s2-g1-i2": "s2-g1-i3",
    "s2-g1-i3": "s2-g1-i5",
    "s2-g1-i4": "s2-g1-i5",
    "s3-g1-i1": "s3-g1-i2",
    "s3-g1-i2": "s3-g1-i3",
    "s3-g1-i3": "s3-g1-i4",
    "s3-g1-i4": "s4-g1-i1",
    "s3-g1-i5": "s4-g1-i1",
    "s3-g1-i6": "s4-g1-i2",
    "s3-g1-i7": "s4-g1-i3",
    "s3-g1-i8": "s4-g2-i1",
    "s3-g1-i9": "s4-g2-i1",
    "s3-g1-i10": "s3-g1-i5",
    "s3-g1-i11": "s3-g1-i5",
    "s4-g1-i1": "s5-g1-i1",
    "s4-g1-i2": "s5-g1-i2",
    "s4-g1-i3": "s5-g1-i4",
    "s4-g1-i4": "s5-g1-i5",
    "s4-g1-i4-s1": "s5-g1-i5",
    "s4-g1-i4-s2": "s5-g1-i5",
    "s4-g1-i4-s3": "s5-g1-i5",
    "s4-g1-i4-s4": "s5-g1-i5",
    "s4-g1-i5": "s5-g1-i6",
    "s5-g1-i1": "s6-g1-i1",
    "s6-g1-i1": "s6-g1-i2",
    "s7-g1-i1": "s7-g1-i1",
    "s7-g1-i2": "s7-g2-i1",
    "s8-g1-i1": "s8-g1-i3",
    "s8-g1-i2": "s8-g2-i1",
    "s8-g1-i3": "s8-g1-i3",
    "s9-g1-i1": "s8-g1-i1",
    "s9-g1-i2": "s8-g1-i2",
    "s9-g1-i3": "s8-g1-i1",
    "s9-g1-i4": "s8-g1-i1",
    "s9-g1-i5": "s8-g1-i1",
    "s9-g1-i6": "s8-g1-i1",
    "s9-g1-i7": "s8-g1-i2",
    "s9-g1-i8": "s8-g1-i2",
    "s9-g1-i9": "s8-g1-i2",
    "s10-g1-i1": "s9-g1-i1",
    "s10-g1-i2": "s9-g1-i1",
    "s10-g1-i3": "s9-g1-i1",
    "s10-g1-i4": "s9-g1-i1",
    "s10-g1-i5": "s9-g1-i1",
    "s10-g1-i6": "s9-g1-i1",
    "s10-g1-i7": "s9-g1-i1",
    "s11-g1-i1": "s9-g2-i1",
    "s11-g1-i2": "s9-g2-i1",
    "s11-g2-i1": "s9-g3-i1",
    "s11-g2-i2": "s9-g3-i1",
  };
  const DECISION_MAP_V6 = {
    d1: "d1",
    d2: "d2",
    d3: null,
  };

  /* Only ids that move. A checked final-QA step and the short end-to-end
     step both land on the merged item. Reporting and the handoff shift
     down so the new Email Overview row does not inherit an old check. */
  const ITEM_MAP_V7 = {
    "s8-g1-i3": "s8-g2-i1",
    "s9-g3-i1": "s9-g3-i2",
    "s9-g3-i2": "s9-g3-i3",
  };

  const ITEM_MAP_V8 = {
    "s2-g1-i7": null,
  };

  /* Drop the calendar-invitation email. Later rows in that group move up
     so a saved check stays on the follow-up, certificate, and send steps. */
  const ITEM_MAP_V9 = {
    "s5-g1-i3": null,
    "s5-g1-i4": "s5-g1-i3",
    "s5-g1-i5": "s5-g1-i4",
    "s5-g1-i6": "s5-g1-i5",
  };

  const ITEM_MAP_V10 = {
    "s9-g3-i3": null,
  };

  /* Current checklist ids (after version 10) that are the same task in the
     13-section master. Everything else starts unchecked. Notes that do not
     map are kept on the webinar as legacyNotes. */
  const ITEM_MAP_V11 = {
    "s1-g1-i1": "s1-g1-i2",
    "s1-g1-i2": "s1-g1-i3",
    "s1-g1-i3": "s1-g1-i4",
    "s1-g1-i4": "s1-g1-i5",
    "s1-g1-i5": "s1-g1-i6",
    "s2-g1-i1": "s2-g1-i1",
    "s2-g1-i2": "s2-g1-i2",
    "s2-g1-i3": "s2-g1-i2",
    "s2-g1-i4": "s2-g1-i3",
    "s2-g1-i5": "s2-g1-i4",
    "s2-g1-i6": "s2-g1-i4",
    "s3-g1-i1": "s3-g1-i1",
    "s3-g1-i2": "s4-g1-i1",
    "s3-g1-i3": "s4-g1-i2",
    "s3-g1-i4": "s4-g1-i3",
    "s3-g1-i5": "s4-g1-i5",
    "s3-g1-i6": "s4-g1-i4",
    "s4-g1-i1": "s3-g1-i2",
    "s4-g1-i2": "s3-g1-i3",
    "s4-g1-i3": "s3-g1-i4",
    "s4-g1-i4": "s3-g1-i5",
    "s4-g2-i1": "s5-g1-i3",
    "s5-g1-i1": "s6-g1-i1",
    "s5-g1-i2": "s6-g1-i1",
    "s5-g1-i3": "s6-g1-i5",
    "s5-g1-i4": "s6-g1-i6",
    "s5-g1-i5": "s6-g1-i2",
    "s6-g1-i1": "s8-g1-i7",
    "s6-g1-i2": "s6-g1-i3",
    "s7-g1-i1": "s7-g1-i1",
    "s7-g1-i2": "s7-g1-i3",
    "s7-g2-i1": "s7-g1-i3",
    "s8-g1-i1": "s11-g1-i1",
    "s8-g1-i2": "s11-g1-i2",
    "s8-g2-i1": "s11-g1-i3",
    "s9-g1-i1": "s12-g1-i2",
    "s9-g2-i1": "s12-g1-i3",
    "s9-g2-i2": "s13-g1-i4",
    "s9-g3-i1": "s12-g1-i4",
    "s9-g3-i2": "s13-g1-i1",
    "s9-g3-i3": "s13-g1-i3",
  };

  function applyV11(next, earlierOrphans) {
    const checks = {};
    const notes = {};
    const orphans = (earlierOrphans || []).slice();
    function take(bag, destBag, isNote) {
      Object.keys(bag || {}).forEach(function (key) {
        const known = Object.prototype.hasOwnProperty.call(ITEM_MAP_V11, key);
        if (known) {
          const dest = ITEM_MAP_V11[key];
          if (!dest) return;
          const incoming = bag[key];
          if (destBag[dest] == null || destBag[dest] === "" || destBag[dest] === false) destBag[dest] = incoming;
          else if (incoming === true) destBag[dest] = true;
          else if (typeof destBag[dest] === "string" && typeof incoming === "string" && incoming && destBag[dest] !== incoming) {
            destBag[dest] = destBag[dest] + "\n" + incoming;
          }
          return;
        }
        if (/^s\d+-/.test(key) || /^d\d+$/.test(key)) {
          if (isNote && bag[key]) orphans.push(String(bag[key]));
          return;
        }
        destBag[key] = bag[key];
      });
    }
    take(next.checks, checks, false);
    take(next.notes, notes, true);
    const decisions = next.decisions || {};
    if (decisions.d1) orphans.push(String(decisions.d1));
    if (decisions.d2) {
      orphans.push(String(decisions.d2));
      if (!next.carriedBroadcast) next.carriedBroadcast = String(decisions.d2);
    }
    next.checks = checks;
    next.notes = notes;
    next.decisions = {};
    if (orphans.length) {
      const block = orphans.filter(Boolean).join("\n\n");
      next.legacyNotes = next.legacyNotes ? next.legacyNotes + "\n\n" + block : block;
    }
  }

  /* Version 12 ids. Removed rows are null so their notes are kept.
     New rows (Feature Status, dry run, resources, survey close) have no old id. */
  const ITEM_MAP_V12 = {
    "s2-g1-i4": null,
    "s2-g1-i5": null,
    "s3-g1-i1": null,
    "s3-g1-i2": "s3-g1-i1",
    "s3-g1-i3": "s3-g1-i2",
    "s3-g1-i4": "s3-g1-i3",
    "s3-g1-i5": "s3-g1-i6",
    "s7-g1-i2": "s7-g1-i3",
    "s7-g1-i3": "s7-g1-i4",
  };

  function applyV12(next) {
    const kept = [];
    next.checks = remapCarry(next.checks, ITEM_MAP_V12);
    next.notes = remapCarry(next.notes, ITEM_MAP_V12, kept);
    next.na = remapCarry(next.na, ITEM_MAP_V12, kept);
    if (!kept.length) return;
    const block = kept.filter(Boolean).join("\n\n");
    next.legacyNotes = next.legacyNotes ? next.legacyNotes + "\n\n" + block : block;
  }

  function remapCarry(bag, map, orphans) {
    const out = {};
    Object.keys(bag || {}).forEach(function (key) {
      const dest = Object.prototype.hasOwnProperty.call(map, key) ? map[key] : key;
      if (!dest) {
        if (orphans && typeof bag[key] === "string" && bag[key]) orphans.push(bag[key]);
        return;
      }
      const incoming = bag[key];
      if (out[dest] == null || out[dest] === "" || out[dest] === false) {
        out[dest] = incoming;
        return;
      }
      if (incoming === true) {
        out[dest] = true;
        return;
      }
      if (typeof out[dest] === "string" && typeof incoming === "string" && incoming && out[dest] !== incoming) {
        out[dest] = out[dest] + "\n" + incoming;
      }
    });
    return out;
  }

  function migrate(raw) {
    if (!raw || raw.checklistVersion >= 12) return raw;
    const next = copy(raw);
    if (raw.checklistVersion >= 11) {
      applyV12(next);
      next.checklistVersion = 12;
      return next;
    }
    if (!(raw.checklistVersion >= 2)) {
      next.checks = remap(raw.checks, ITEM_MAP_V2, true);
      next.notes = remap(raw.notes, ITEM_MAP_V2, true);
      next.decisions = remap(raw.decisions, DECISION_MAP, true);
    }
    if (!(raw.checklistVersion >= 3)) {
      next.checks = remap(next.checks, ITEM_MAP_V3, false);
      next.notes = remap(next.notes, ITEM_MAP_V3, false);
      if (next.scheduleOverrides && next.scheduleOverrides.s9) {
        const overrides = {};
        Object.keys(next.scheduleOverrides).forEach(function (key) {
          overrides[key === "s9" ? "s10" : key] = next.scheduleOverrides[key];
        });
        next.scheduleOverrides = overrides;
      }
    }
    if (!(raw.checklistVersion >= 4)) {
      next.decisions = remap(next.decisions, DECISION_MAP_V4, false);
    }
    if (!(raw.checklistVersion >= 5)) {
      next.checks = shiftBag(next.checks);
      next.notes = shiftBag(next.notes);
      next.scheduleOverrides = shiftOverrides(next.scheduleOverrides);
    }
    if (!(raw.checklistVersion >= 6)) {
      next.checks = remap(next.checks, ITEM_MAP_V6, true);
      next.notes = remap(next.notes, ITEM_MAP_V6, true);
      next.decisions = remap(next.decisions, DECISION_MAP_V6, true);
      if (next.scheduleOverrides && next.scheduleOverrides.s9) {
        const overrides = {};
        Object.keys(next.scheduleOverrides).forEach(function (key) {
          overrides[key === "s9" ? "s8" : key] = next.scheduleOverrides[key];
        });
        next.scheduleOverrides = overrides;
      }
    }
    const keptNotes = [];
    if (!(raw.checklistVersion >= 7)) {
      next.checks = remapCarry(next.checks, ITEM_MAP_V7);
      next.notes = remapCarry(next.notes, ITEM_MAP_V7, keptNotes);
    }
    if (!(raw.checklistVersion >= 8)) {
      next.checks = remapCarry(next.checks, ITEM_MAP_V8);
      next.notes = remapCarry(next.notes, ITEM_MAP_V8, keptNotes);
    }
    if (!(raw.checklistVersion >= 9)) {
      next.checks = remapCarry(next.checks, ITEM_MAP_V9);
      next.notes = remapCarry(next.notes, ITEM_MAP_V9, keptNotes);
    }
    if (!(raw.checklistVersion >= 10)) {
      const handoffCheck = next.checks && next.checks["s9-g3-i3"];
      const handoffNote = next.notes && next.notes["s9-g3-i3"];
      next.checks = remapCarry(next.checks, ITEM_MAP_V10);
      next.notes = remapCarry(next.notes, ITEM_MAP_V10, keptNotes);
      if (handoffCheck) next.checks["s9-g3-i3"] = handoffCheck;
      if (handoffNote) next.notes["s9-g3-i3"] = handoffNote;
    }
    applyV11(next, keptNotes);
    applyV12(next);
    next.checklistVersion = 12;
    return next;
  }

  root.ChecklistMigrate = { migrate: migrate, remap: remap };
})(typeof globalThis !== "undefined" ? globalThis : this);
