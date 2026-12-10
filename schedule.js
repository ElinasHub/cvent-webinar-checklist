/* Target dates worked back from the webinar event date.
   Loaded as a classic script in the browser and via vm in Node. */
(function (root) {
  function parseISODate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [year, month, day] = iso.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function formatISODate(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function formatLong(date) {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  function shiftBusinessDays(start, amount) {
    const date = startOfDay(start);
    let left = Math.abs(amount);
    const step = amount < 0 ? -1 : 1;
    while (left > 0) {
      date.setDate(date.getDate() + step);
      if (!isWeekend(date)) left -= 1;
    }
    return date;
  }

  function shiftCalendarDays(start, amount) {
    const date = startOfDay(start);
    date.setDate(date.getDate() + amount);
    return date;
  }

  function targetDate(schedule, eventDate) {
    const event = typeof eventDate === "string" ? parseISODate(eventDate) : eventDate;
    if (!event || !schedule || schedule.kind === "text") return null;
    if (schedule.kind === "business") return shiftBusinessDays(event, schedule.days);
    return shiftCalendarDays(event, schedule.days);
  }

  function today() {
    return startOfDay(new Date());
  }

  function compareDay(a, b) {
    return startOfDay(a).getTime() - startOfDay(b).getTime();
  }

  /* Incomplete work is overdue only after the target day has passed. */
  function isOverdue(schedule, eventDate, complete, now) {
    if (complete) return false;
    const target = targetDate(schedule, eventDate);
    if (!target) return false;
    const current = now ? startOfDay(now) : today();
    return compareDay(target, current) < 0;
  }

  root.ChecklistSchedule = {
    parseISODate,
    formatISODate,
    formatLong,
    shiftBusinessDays,
    shiftCalendarDays,
    targetDate,
    isOverdue,
    today,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
