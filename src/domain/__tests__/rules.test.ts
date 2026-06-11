import { describe, expect, it } from "vitest";
import { clampMoney, isBankLoanIncrement, normalizeBankLoanAmount, roundMoney } from "../rules";

describe("rules", () => {
  it("normalizes money values", () => {
    expect(clampMoney(-10)).toBe(0);
    expect(clampMoney(10.4)).toBe(10);
    expect(roundMoney(-10.6)).toBe(-11);
  });

  it("keeps bank loans in 1000 increments", () => {
    expect(normalizeBankLoanAmount(0)).toBe(0);
    expect(normalizeBankLoanAmount(1)).toBe(1000);
    expect(normalizeBankLoanAmount(2500)).toBe(3000);
    expect(isBankLoanIncrement(3000)).toBe(true);
    expect(isBankLoanIncrement(3500)).toBe(false);
  });
});

