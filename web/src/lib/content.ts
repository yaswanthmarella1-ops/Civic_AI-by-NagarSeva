// Everything here reflects how the platform actually works (see backend/app/departments.py and CLAUDE.md).
// Keep it in sync when categories, departments or rules change.

export const LINKS = {
  report: "/verify",
  track: "/track",
  staff: "/staff",
};

// Labels (problem types, departments, states) are in i18n.tsx, in English, Hindi and Telugu.

export const DEPARTMENT_CODES = ["ROADS", "SANITATION", "DRAINAGE", "ELECTRICAL", "WATER_SUPPLY"] as const;

export const STATES = {
  reported: { color: "#F2683A" },
  tracking: { color: "#1B4DDB" },
  resolved: { color: "#5DB33A" },
} as const;
