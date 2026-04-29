/**
 * Auth, storage merge, PB/ranking/fantasy/badge helpers
 */
const SESSION_KEY = "sa_session";
const IMPORT_KEY = "sa_imported_results";
const FANTASY_KEY = "sa_fantasy_overrides";

function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSession(payload) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function redirectIfRole(pageRole) {
  const s = getSession();
  if (!s || s.role !== pageRole) {
    window.location.href = "index.html";
    return null;
  }
  return s;
}

function loadImportedResults() {
  try {
    const raw = localStorage.getItem(IMPORT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveImportedResults(rows) {
  localStorage.setItem(IMPORT_KEY, JSON.stringify(rows));
}

/** Merge demo + imported */
function getAllResults() {
  const imported = loadImportedResults();
  return [...DEMO_DATA.results, ...imported];
}

function getFantasyOverrides() {
  try {
    const raw = localStorage.getItem(FANTASY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setFantasyTeamOverride(userId, teamName, swimmerIds) {
  const o = getFantasyOverrides();
  o[userId] = { teamName, swimmerIds, updatedAt: new Date().toISOString() };
  localStorage.setItem(FANTASY_KEY, JSON.stringify(o));
}

function getMergedFantasyTeams() {
  const overrides = getFantasyOverrides();
  return DEMO_DATA.fantasyTeams.map((t) => {
    const ov = overrides[t.userId];
    if (ov) {
      return { ...t, teamName: ov.teamName, swimmerIds: ov.swimmerIds };
    }
    return { ...t };
  });
}

function swimmerName(s) {
  if (!s) return "";
  return `${s.firstName} ${s.lastName}`;
}

function formatTime(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  const whole = Math.floor(s);
  const frac = Math.round((s - whole) * 100);
  const secStr = `${whole}.${String(frac).padStart(2, "0")}`;
  return m > 0 ? `${m}:${secStr.padStart(5, "0")}` : secStr;
}

function eventById(id) {
  return DEMO_DATA.events.find((e) => e.id === id);
}

function meetById(id) {
  return DEMO_DATA.meets.find((m) => m.id === id);
}

function swimmerById(id) {
  return DEMO_DATA.swimmers.find((s) => s.id === id);
}

/** PB map: swimmerId -> eventId -> best time (lower is better for swim) */
function computePersonalBests(results) {
  const map = {};
  for (const r of results) {
    const ev = eventById(r.eventId);
    if (!ev) continue;
    const key = r.swimmerId;
    if (!map[key]) map[key] = {};
    const cur = map[key][r.eventId];
    if (cur == null || r.timeSeconds < cur) {
      map[key][r.eventId] = r.timeSeconds;
    }
  }
  return map;
}

function isPBForResult(r, pbMap) {
  const best = pbMap[r.swimmerId]?.[r.eventId];
  return best != null && r.timeSeconds === best;
}

/** Total points = sum of top N swim scores (by points field) */
function topNSumPoints(results, swimmerId, n = 10) {
  const mine = results.filter((x) => x.swimmerId === swimmerId).map((x) => x.points || 0);
  mine.sort((a, b) => b - a);
  return mine.slice(0, n).reduce((a, b) => a + b, 0);
}

function levelFromPoints(points) {
  if (points >= 400) return { level: 5, label: "Elite" };
  if (points >= 300) return { level: 4, label: "Advanced" };
  if (points >= 200) return { level: 3, label: "Developing" };
  if (points >= 100) return { level: 2, label: "Foundational" };
  return { level: 1, label: "Rookie" };
}

/** Individual ranking: by top-10 sum within club (for MVP) */
function computeIndividualRankings(results, clubId) {
  const swimmers = DEMO_DATA.swimmers.filter((s) => s.clubId === clubId);
  const ranked = swimmers.map((s) => ({
    swimmerId: s.id,
    name: swimmerName(s),
    points: topNSumPoints(results, s.id, 10),
  }));
  ranked.sort((a, b) => b.points - a.points);
  return ranked.map((r, i) => ({ ...r, rank: i + 1 }));
}

/** Per-event ranking: best time in club */
function computeEventRankings(results, clubId, eventId) {
  const pb = computePersonalBests(results);
  const swimmers = DEMO_DATA.swimmers.filter((s) => s.clubId === clubId);
  const rows = [];
  for (const s of swimmers) {
    const t = pb[s.id]?.[eventId];
    if (t != null) {
      rows.push({ swimmerId: s.id, name: swimmerName(s), timeSeconds: t });
    }
  }
  rows.sort((a, b) => a.timeSeconds - b.timeSeconds);
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

function evaluateBadges(swimmerId, results, pbMap) {
  const defs = DEMO_DATA.badgeDefinitions;
  const mine = results.filter((r) => r.swimmerId === swimmerId);
  const earnedIds = [];

  const best50FreeScm = pbMap[swimmerId]?.["e1"];
  if (best50FreeScm != null && best50FreeScm < 32) earnedIds.push("bd1");

  const byMeet = {};
  for (const r of mine) {
    byMeet[r.meetId] = (byMeet[r.meetId] || 0) + (r.points || 0);
  }
  if (Object.values(byMeet).some((p) => p >= 100)) earnedIds.push("bd2");

  const distinctEvents = new Set(mine.map((r) => r.eventId));
  if (distinctEvents.size >= 3) earnedIds.push("bd3");

  if (mine.some((r) => (eventById(r.eventId) || {}).course === "LCM")) earnedIds.push("bd4");

  return defs.map((d) => ({
    ...d,
    earned: earnedIds.includes(d.id),
  }));
}

/** Fantasy: sum of fantasy points for selected swimmers (all results) */
function fantasyPointsForTeam(swimmerIds, results) {
  let total = 0;
  const breakdown = [];
  for (const sid of swimmerIds) {
    const swims = results.filter((r) => r.swimmerId === sid);
    const sub = swims.reduce((a, r) => a + (r.points || 0), 0);
    breakdown.push({ swimmerId: sid, points: sub });
    total += sub;
  }
  return { total, breakdown };
}

function computeFantasyLeaderboard(results) {
  const teams = getMergedFantasyTeams();
  const rows = teams.map((t) => {
    const user = DEMO_DATA.users.find((u) => u.id === t.userId);
    const { total, breakdown } = fantasyPointsForTeam(t.swimmerIds, results);
    return {
      userId: t.userId,
      teamName: t.teamName,
      displayName: user ? user.name : t.userId,
      total,
      breakdown,
    };
  });
  rows.sort((a, b) => b.total - a.total);
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

function parseHyTekishLine(parts, lineIndex) {
  if (parts.length < 7) return { error: `Line ${lineIndex}: need 7 columns` };
  const [last, first, eventLabel, timeStr, meetName, date, course] = parts;
  const timeSeconds = parseSwimTime(timeStr);
  if (timeSeconds == null) return { error: `Line ${lineIndex}: bad time "${timeStr}"` };

  const swimmer = DEMO_DATA.swimmers.find(
    (s) => s.lastName.toLowerCase() === last.toLowerCase() && s.firstName.toLowerCase() === first.toLowerCase()
  );
  if (!swimmer) {
    return { error: `Line ${lineIndex}: unknown swimmer ${first} ${last} (use roster names)` };
  }

  const event = DEMO_DATA.events.find((e) => e.label.toLowerCase() === eventLabel.toLowerCase());
  if (!event) return { error: `Line ${lineIndex}: unknown event "${eventLabel}"` };

  const meet = DEMO_DATA.meets.find((m) => m.name.toLowerCase() === meetName.toLowerCase());
  if (!meet) return { error: `Line ${lineIndex}: unknown meet "${meetName}"` };

  void course;
  const points = Math.min(120, Math.round(800 / Math.max(timeSeconds, 20)));

  return {
    id: "imp_" + Math.random().toString(36).slice(2, 12),
    swimmerId: swimmer.id,
    eventId: event.id,
    meetId: meet.id,
    timeSeconds,
    points,
    date: date || meet.date,
  };
}

function parseSwimTime(str) {
  if (!str) return null;
  const t = str.trim();
  if (/^\d{1,2}:\d{2}\.\d{2}$/.test(t)) {
    const [min, rest] = t.split(":");
    return parseFloat(min) * 60 + parseFloat(rest);
  }
  if (/^\d+(\.\d+)?$/.test(t)) return parseFloat(t);
  return null;
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length);
  const out = [];
  const errs = [];
  lines.forEach((line, idx) => {
    if (idx === 0 && /swimmerlast/i.test(line)) return;
    const parts = line.split(",").map((c) => c.trim());
    const row = parseHyTekishLine(parts, idx + 1);
    if (row?.error) errs.push(row.error);
    else if (row) out.push(row);
  });
  return { rows: out, errors: errs };
}
