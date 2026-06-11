export const APP_NAME = import.meta.env.VITE_APP_NAME || "CFメモ";

export const SCHEMA_VERSION = Number(import.meta.env.VITE_SCHEMA_VERSION || 1);

export const RULESET_VERSION = import.meta.env.VITE_RULESET_VERSION || "standard-v1";

export const STORAGE_KEY = import.meta.env.VITE_STORAGE_KEY || "cf-memo:v1";

export const ENABLE_FAST_TRACK = import.meta.env.VITE_ENABLE_FAST_TRACK !== "false";

export const RULES = {
  bankLoanIncrement: 1000,
  bankLoanMonthlyRate: 0.1,
  maxChildren: 3,
  charityTotalIncomeRate: 0.1,
  charityTurns: 3,
  downsizedTurns: 2,
  bankruptcyTurns: 3,
  escapeRequiresStrictGreaterThan: true,
  fastTrackMultiplier: 100,
  fastTrackGoalIncrease: 50000
} as const;

