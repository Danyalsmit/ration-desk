/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;
}

/** True only for the CNIC format 42101-1234567-1: 5 digits, dash, 7 digits, dash, 1 digit. */
function isValidCnic(cnic: string): boolean {
  return /^\d{5}-\d{7}-\d{1}$/.test(cnic);
}

/** True only for an 11-digit phone that starts with 03, like 03001234567. */
function isValidPhone(phone: string): boolean {
  return /^03\d{9}$/.test(phone);
}

/** True only for one of the 5 areas the desk serves. */
function isValidArea(area: string): boolean {
  return (AREAS as readonly string[]).includes(area);
}

/** True only for a whole number of members from 1 to 20. */
function isValidMembers(members: number): boolean {
  return Number.isInteger(members) && members >= 1 && members <= 20;
}

/** True only for a whole number of rupees from 0 to 40,000. */
function isValidIncome(income: number): boolean {
  return Number.isInteger(income) && income >= 0 && income <= 40000;
}

/** True only when the two CNIC strings match exactly; no trimming or reformatting. */
function sameCnic(a: string, b: string): boolean {
  return a === b;
}

/** Income per person in whole rupees; a half goes up, so 8,000.5 becomes 8,001. */
function roundPerPerson(income: number, members: number): number {
  return Math.floor(income / members + 0.5);
}

/** Status from income per person: up to 8,000 eligible, up to 12,000 review, above that not_eligible. */
function statusFor(income: number, members: number): Status {
  const perPerson = roundPerPerson(income, members);

  if (perPerson <= 8000) {
    return "eligible";
  }
  if (perPerson <= 12000) {
    return "review";
  }
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = [];

  const notBuilt = (): never => {
    throw new Error("Not built yet");
  };

  return {
    registerFamily: (input) => {
      const name = input.name.trim();

      if (name === "") {
        return { ok: false, error: "Please enter the name of the head of the family." };
      }

      if (!isValidCnic(input.cnic)) {
        return { ok: false, error: "Enter the CNIC like 42101-1234567-1." };
      }

      if (!isValidPhone(input.phone)) {
        return { ok: false, error: "Enter the phone like 03001234567." };
      }

      if (!isValidArea(input.area)) {
        return {
          ok: false,
          error: "Choose an area: Naya Nazimabad, Orangi, Korangi, Lyari or Malir.",
        };
      }

      if (!isValidMembers(input.members)) {
        return { ok: false, error: "Enter the members as a whole number from 1 to 20." };
      }

      if (!isValidIncome(input.income)) {
        return { ok: false, error: "Enter the monthly income as a whole number from 0 to 40,000." };
      }

      if (families.some((family) => sameCnic(family.cnic, input.cnic))) {
        return { ok: false, error: "A family with this CNIC is already registered." };
      }

      const status = statusFor(input.income, input.members);
      const family: Family = { ...input, name, status };
      families.push(family);
      return { ok: true, status: family.status };
    },
    getFamily: (cnic) => families.find((family) => sameCnic(family.cnic, cnic)),
    addStock: notBuilt,
    getStock: notBuilt,
    getLowStockItems: notBuilt,
    distribute: notBuilt,
    getMonthlyReport: notBuilt,
    getData: () => ({ families }),
  };
}
