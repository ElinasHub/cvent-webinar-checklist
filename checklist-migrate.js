/* One-time remap of checks and notes saved against the previous checklist ids. */
(function (root) {
  const ITEM_MAP = {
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
  const DECISION_MAP = {
    d1: "d1",
    d2: "d2",
    d3: "d3",
    d4: null,
    d5: "d4",
    d6: "d5",
    d7: "d6",
  };

  function remap(bag, map) {
    const out = {};
    Object.keys(bag || {}).forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        const dest = map[key];
        if (!dest || out[dest] != null) return;
        out[dest] = bag[key];
        return;
      }
      if (/^s\d+-/.test(key) || /^d\d+$/.test(key)) return;
      out[key] = bag[key];
    });
    return out;
  }

  function migrate(raw) {
    if (!raw || raw.checklistVersion >= 2) return raw;
    const next = {};
    Object.keys(raw).forEach(function (key) { next[key] = raw[key]; });
    next.checks = remap(raw.checks, ITEM_MAP);
    next.notes = remap(raw.notes, ITEM_MAP);
    next.decisions = remap(raw.decisions, DECISION_MAP);
    next.checklistVersion = 2;
    return next;
  }

  root.ChecklistMigrate = { migrate: migrate, remap: remap };
})(typeof globalThis !== "undefined" ? globalThis : this);
