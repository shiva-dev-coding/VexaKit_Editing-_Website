import { describe, expect, it } from "vitest";
import { calculate } from "./calculators";

describe("calculators", () => {
  it("calculates percentages and percentage changes", () => {
    expect(calculate("percentage-calculator", { first: "15", second: "250" })).toBe("37.5");
    expect(calculate("percentage-calculator", { mode: "change", first: "100", second: "125" })).toBe("25.00% increase");
    expect(() => calculate("percentage-calculator", { mode: "change", first: "0", second: "2" })).toThrow(/cannot be zero/i);
  });

  it("calculates adult BMI and identifies the result as an estimate", () => {
    expect(calculate("bmi-calculator", { height: "175", weight: "70" })).toContain("BMI: 22.9");
    expect(calculate("bmi-calculator", { height: "175", weight: "70" })).toContain("not a diagnosis");
    expect(() => calculate("bmi-calculator", { height: "0", weight: "70" })).toThrow(/greater than zero/i);
  });

  it("handles zero-interest loans and rejects durations under one month", () => {
    expect(calculate("emi-calculator", { principal: "1200", rate: "0", years: "1" })).toContain("Estimated EMI: 100 / month");
    expect(() => calculate("emi-calculator", { principal: "1200", rate: "0", years: "0.001" })).toThrow(/at least one month/i);
  });

  it("calculates simple interest, compound interest, and time arithmetic", () => {
    expect(calculate("simple-interest-calculator", { principal: "10000", rate: "5", years: "2" })).toContain("Simple interest: 1,000");
    expect(calculate("compound-interest-calculator", { principal: "1000", rate: "10", years: "1", frequency: "1" })).toContain("Total amount: 1,100");
    expect(calculate("time-calculator", { firstHours: "1", firstMinutes: "50", firstSeconds: "30", secondHours: "0", secondMinutes: "20", secondSeconds: "45", operation: "add" })).toContain("2 hours, 11 minutes, 15 seconds");
    expect(() => calculate("time-calculator", { firstHours: "0", firstMinutes: "1", firstSeconds: "0", secondHours: "0", secondMinutes: "2", secondSeconds: "0", operation: "subtract" })).toThrow(/cannot be negative/i);
  });

  it("calculates GST, discounts, scientific operations, and date differences", () => {
    expect(calculate("gst-calculator", { amount: "100", rate: "18" })).toContain("Total with GST: 118");
    expect(calculate("discount-calculator", { amount: "200", discount: "25" })).toContain("Price after discount: 150");
    expect(calculate("scientific-calculator", { value: "90", operation: "sin" })).toContain("1");
    expect(calculate("date-calculator", { startDate: "2024-01-01", endDate: "2024-01-31" })).toContain("30 days");
  });

  it("rejects invalid calendar dates and calculates age using local calendar dates", () => {
    expect(calculate("age-calculator", { birthDate: "2000-02-29" }, new Date(2024, 2, 1))).toBe("24 years, 0 months and 1 days");
    expect(() => calculate("age-calculator", { birthDate: "2023-02-29" }, new Date(2024, 2, 1))).toThrow(/valid date/i);
    expect(() => calculate("age-calculator", { birthDate: "2025-01-01" }, new Date(2024, 2, 1))).toThrow(/past/i);
  });

  it("validates temperature units and the absolute-zero boundary", () => {
    expect(calculate("unit-converter", { type: "temperature", value: "0", from: "Celsius", to: "Fahrenheit" })).toBe("32 Fahrenheit");
    expect(() => calculate("unit-converter", { type: "temperature", value: "-274", from: "Celsius", to: "Kelvin" })).toThrow(/absolute zero/i);
    expect(() => calculate("unit-converter", { type: "temperature", value: "12", from: "Unknown", to: "Kelvin" })).toThrow(/valid temperature units/i);
  });

  it("converts length, mass, and volume and rejects unsupported conversion types", () => {
    expect(calculate("unit-converter", { type: "length", value: "1", from: "Kilometer", to: "Meter" })).toBe("1,000 Meter");
    expect(calculate("unit-converter", { type: "mass", value: "1", from: "Kilogram", to: "Gram" })).toBe("1,000 Gram");
    expect(calculate("unit-converter", { type: "volume", value: "1", from: "Liter", to: "Milliliter" })).toBe("1,000 Milliliter");
    expect(() => calculate("unit-converter", { type: "unknown", value: "1", from: "Liter", to: "Milliliter" })).toThrow(/supported conversion/i);
  });
});
