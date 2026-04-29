/**
 * Demo dataset — Hy-Tek–style fields, multi-club ready.
 * Times stored as seconds (float) for sorting; display formatted in core.js
 */
const DEMO_DATA = {
  clubs: [
    { id: "c1", name: "Apex Swim Academy", region: "North" },
    { id: "c2", name: "Harbor Aquatics", region: "Coast" },
  ],

  users: [
    {
      id: "u_parent_1",
      role: "parent",
      name: "Jordan Lee",
      email: "jordan.lee@demo.swim",
      swimmerIds: ["s1", "s2"],
      clubId: "c1",
    },
    {
      id: "u_fan_1",
      role: "fantasy",
      name: "Alex Kim",
      email: "alex.kim@demo.swim",
      clubId: "c1",
    },
    {
      id: "u_fan_2",
      role: "fantasy",
      name: "Sam Rivera",
      email: "sam.r@demo.swim",
      clubId: "c1",
    },
    {
      id: "u_admin_1",
      role: "admin",
      name: "Coach Rivera",
      email: "coach@apex.demo",
      clubId: "c1",
    },
  ],

  swimmers: [
    { id: "s1", clubId: "c1", firstName: "Maya", lastName: "Chen", dob: "2012-03-14", gender: "F" },
    { id: "s2", clubId: "c1", firstName: "Leo", lastName: "Patel", dob: "2011-08-22", gender: "M" },
    { id: "s3", clubId: "c1", firstName: "Nora", lastName: "Williams", dob: "2013-01-05", gender: "F" },
    { id: "s4", clubId: "c1", firstName: "Ethan", lastName: "Brooks", dob: "2010-11-30", gender: "M" },
    { id: "s5", clubId: "c2", firstName: "Ivy", lastName: "Santos", dob: "2012-07-19", gender: "F" },
  ],

  // Canonical events (distance + stroke + course)
  events: [
    { id: "e1", distance: 50, stroke: "Free", course: "SCM", label: "50 Free SCM" },
    { id: "e2", distance: 100, stroke: "Free", course: "SCM", label: "100 Free SCM" },
    { id: "e3", distance: 200, stroke: "IM", course: "SCM", label: "200 IM SCM" },
    { id: "e4", distance: 50, stroke: "Free", course: "LCM", label: "50 Free LCM" },
    { id: "e5", distance: 100, stroke: "Back", course: "SCM", label: "100 Back SCM" },
  ],

  meets: [
    { id: "m1", name: "Winter Sprint Classic", date: "2025-11-08", course: "SCM", location: "Metro Aquatic Center" },
    { id: "m2", name: "City Championship", date: "2026-01-18", course: "SCM", location: "University Pool" },
    { id: "m3", name: "Spring Open", date: "2026-03-22", course: "LCM", location: "Harbor Sportsplex" },
  ],

  /**
   * Results — timeSeconds, points (meet points), fantasyWeight optional multiplier
   */
  results: [
    { id: "r1", swimmerId: "s1", eventId: "e1", meetId: "m1", timeSeconds: 32.41, points: 72, date: "2025-11-08" },
    { id: "r2", swimmerId: "s1", eventId: "e2", meetId: "m1", timeSeconds: 72.05, points: 88, date: "2025-11-08" },
    { id: "r3", swimmerId: "s1", eventId: "e1", meetId: "m2", timeSeconds: 31.89, points: 95, date: "2026-01-18" },
    { id: "r4", swimmerId: "s1", eventId: "e3", meetId: "m2", timeSeconds: 158.2, points: 81, date: "2026-01-18" },
    { id: "r5", swimmerId: "s1", eventId: "e4", meetId: "m3", timeSeconds: 33.1, points: 77, date: "2026-03-22" },
    { id: "r6", swimmerId: "s2", eventId: "e1", meetId: "m1", timeSeconds: 30.12, points: 91, date: "2025-11-08" },
    { id: "r7", swimmerId: "s2", eventId: "e2", meetId: "m2", timeSeconds: 66.4, points: 102, date: "2026-01-18" },
    { id: "r8", swimmerId: "s2", eventId: "e3", meetId: "m1", timeSeconds: 152.8, points: 94, date: "2025-11-08" },
    { id: "r9", swimmerId: "s3", eventId: "e1", meetId: "m1", timeSeconds: 33.55, points: 68, date: "2025-11-08" },
    { id: "r10", swimmerId: "s3", eventId: "e2", meetId: "m2", timeSeconds: 74.2, points: 79, date: "2026-01-18" },
    { id: "r11", swimmerId: "s4", eventId: "e1", meetId: "m2", timeSeconds: 28.95, points: 110, date: "2026-01-18" },
    { id: "r12", swimmerId: "s4", eventId: "e2", meetId: "m2", timeSeconds: 62.1, points: 118, date: "2026-01-18" },
    { id: "r13", swimmerId: "s5", eventId: "e4", meetId: "m3", timeSeconds: 32.8, points: 85, date: "2026-03-22" },
  ],

  badgeDefinitions: [
    { id: "bd1", name: "Sprinter", description: "Break 32s in 50 Free SCM" },
    { id: "bd2", name: "Century Club", description: "100+ points in a single meet" },
    { id: "bd3", name: "Multi-Event", description: "Swim 3+ distinct events in season" },
    { id: "bd4", name: "LCM Ready", description: "Compete in long course" },
  ],

  /** Fantasy: demo teams (current user can overwrite u_fan_1 in localStorage) */
  fantasyTeams: [
    { userId: "u_fan_1", teamName: "Apex Current", swimmerIds: ["s1", "s3", "s4"] },
    { userId: "u_fan_2", teamName: "Lane Three Dream", swimmerIds: ["s2", "s5", "s1"] },
  ],

  /** Subscription placeholders (future) */
  plans: [
    { id: "p_free", name: "Starter", maxSwimmers: 20 },
    { id: "p_pro", name: "Club Pro", maxSwimmers: 200 },
  ],
};
