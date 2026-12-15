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

/** The unit each stock item is measured in. */
export const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type PackageSize = "small" | "large";
type Package = { size: PackageSize; items: Record<Item, number> };

/** The Small and Large package sizes from the client brief. */
const PACKAGES: Record<PackageSize, Record<Item, number>> = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
};

/** The package for a family size: 1 to 4 members get Small, 5 or more get Large. */
export function getPackage(members: number): Package {
  const size: PackageSize = members <= 4 ? "small" : "large";
  return { size, items: { ...PACKAGES[size] } };
}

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

type Ration = {
  cnic: string;
  date: string;
  slip: string;
  size: PackageSize;
  package: Record<Item, number>;
};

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
  getFamilyList(): { name: string; cnic: string; area: string; status: Status }[]; // cnic is masked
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

/** One CSV field, quoted in the standard way when it has a comma, quote or line break. */
function csvField(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * The monthly report as CSV text, with no header row.
 * `families` supplies the name for each not-served CNIC; the CNIC is masked here.
 */
export function monthlyReportCsv(
  month: string,
  report: MonthlyReport,
  families: { cnic: string; name: string }[],
): string {
  const nameByCnic = new Map<string, string>();
  for (const family of families) {
    nameByCnic.set(family.cnic, family.name);
  }

  const rows: (string | number)[][] = [
    ["Report", "Month", month],
    ["Summary", "Families served", report.familiesServed],
    ...AREAS.map((area) => ["Area", area, report.byArea[area]]),
    ...ITEMS.map((item) => ["Stock used", `${item} ${ITEM_UNITS[item]}`, report.stockUsed[item]]),
    ...report.notServed.map((cnic) => ["Not served", nameByCnic.get(cnic) ?? "", maskCnic(cnic)]),
  ];

  return rows.map((row) => row.map(csvField).join(",")).join("\r\n");
}

/** Checks the six input fields. Returns one error message, or nothing when all are valid. */
function validateInput(input: FamilyInput): string | undefined {
  if (input.name.trim() === "") {
    return "Please enter the name of the head of the family.";
  }

  if (!/^\d{5}-\d{7}-\d{1}$/.test(input.cnic)) {
    return "Enter the CNIC like 42101-1234567-1.";
  }

  if (!/^03\d{9}$/.test(input.phone)) {
    return "Enter the phone like 03001234567.";
  }

  if (!(AREAS as readonly string[]).includes(input.area)) {
    return "Choose an area: Naya Nazimabad, Orangi, Korangi, Lyari or Malir.";
  }

  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Enter the members as a whole number from 1 to 20.";
  }

  if (!Number.isInteger(input.income) || input.income < 0 || input.income > 40000) {
    return "Enter the monthly income as a whole number from 0 to 40,000.";
  }

  return undefined;
}

/** True only when the two CNIC strings match exactly; no trimming or reformatting. */
function sameCnic(a: string, b: string): boolean {
  return a === b;
}

/** The year and month of a date like "2026-12-15". */
function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** True only when that CNIC already has a ration in the same year and month. */
function hasRationThisMonth(rations: Ration[], cnic: string, date: string): boolean {
  const month = monthOf(date);
  return rations.some(
    (ration) => sameCnic(ration.cnic, cnic) && monthOf(ration.date) === month,
  );
}

/** The slip number shown to the family: 1 becomes "R-0001". */
function formatSlip(slip: number): string {
  return `R-${String(slip).padStart(4, "0")}`;
}

/** True only when a stock quantity is a whole number above 0. */
function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

/** True only when all five saved stock values are whole numbers of 0 or more. */
function isValidStock(saved: unknown): saved is Record<Item, number> {
  if (typeof saved !== "object" || saved === null) {
    return false;
  }

  const record = saved as Record<string, unknown>;
  return ITEMS.every((item) => {
    const value = record[item];
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
  });
}

/** True only when every saved ration has the fields and package quantities we expect. */
function isValidRations(saved: unknown): saved is Ration[] {
  if (!Array.isArray(saved)) {
    return false;
  }

  return saved.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const row = item as Record<string, unknown>;
    if (
      typeof row.cnic !== "string" ||
      typeof row.date !== "string" ||
      typeof row.slip !== "string" ||
      !/^R-\d{4,}$/.test(row.slip) ||
      Number(row.slip.slice(2)) < 1 ||
      (row.size !== "small" && row.size !== "large") ||
      typeof row.package !== "object" ||
      row.package === null
    ) {
      return false;
    }

    const rationPackage = row.package as Record<string, unknown>;
    return ITEMS.every((rationItem) => {
      const value = rationPackage[rationItem];
      return typeof value === "number" && Number.isInteger(value) && value > 0;
    });
  });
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
  const stock: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  const rations: Ration[] = [];
  let lastSlip = 0;
  const savedRecord =
    typeof saved === "object" && saved !== null
      ? (saved as { families?: unknown; stock?: unknown; rations?: unknown; lastSlip?: unknown })
      : undefined;
  const savedList =
    savedRecord !== undefined && Array.isArray(savedRecord.families)
      ? savedRecord.families
      : undefined;

  if (savedList !== undefined) {
    const restored: Family[] = [];
    let allValid = true;

    for (const item of savedList) {
      if (typeof item !== "object" || item === null) {
        allValid = false;
        break;
      }

      const row = item as Record<string, unknown>;
      if (
        typeof row.name !== "string" ||
        typeof row.cnic !== "string" ||
        typeof row.phone !== "string" ||
        typeof row.area !== "string" ||
        typeof row.members !== "number" ||
        typeof row.income !== "number"
      ) {
        allValid = false;
        break;
      }

      const input: FamilyInput = {
        name: row.name,
        cnic: row.cnic,
        phone: row.phone,
        area: row.area,
        members: row.members,
        income: row.income,
      };
      const status = statusFor(input.income, input.members);
      const savedStatus = row.status as Status;

      if (
        validateInput(input) !== undefined ||
        status !== savedStatus ||
        restored.some((family) => sameCnic(family.cnic, input.cnic))
      ) {
        allValid = false;
        break;
      }

      restored.push({ ...input, name: input.name.trim(), status });
    }

    if (allValid) {
      families.push(...restored);
    }
  }

  const savedStock = savedRecord?.stock;
  if (isValidStock(savedStock)) {
    for (const item of ITEMS) {
      stock[item] = savedStock[item];
    }
  }

  const savedRations = savedRecord?.rations;
  const savedLastSlip = savedRecord?.lastSlip;
  if (
    isValidRations(savedRations) &&
    typeof savedLastSlip === "number" &&
    Number.isInteger(savedLastSlip) &&
    savedLastSlip >= 0
  ) {
    rations.push(
      ...savedRations.map((ration) => ({
        ...ration,
        package: { ...ration.package },
      })),
    );

    const highestSlip = savedRations.reduce(
      (highest, ration) => Math.max(highest, Number(ration.slip.slice(2))),
      0,
    );
    lastSlip = Math.max(savedLastSlip, highestSlip);
  }

  return {
    registerFamily: (input) => {
      const error = validateInput(input);
      if (error !== undefined) {
        return { ok: false, error };
      }

      if (families.some((family) => sameCnic(family.cnic, input.cnic))) {
        return { ok: false, error: "A family with this CNIC is already registered." };
      }

      const name = input.name.trim();
      const status = statusFor(input.income, input.members);
      const family: Family = { ...input, name, status };
      families.push(family);
      return { ok: true, status: family.status };
    },
    getFamily: (cnic) => families.find((family) => sameCnic(family.cnic, cnic)),
    getFamilyList: () =>
      families.map((family) => ({
        name: family.name,
        cnic: maskCnic(family.cnic),
        area: family.area,
        status: family.status,
      })),
    addStock: (item, quantity) => {
      const stockItem = ITEMS.find((known) => known === item);
      if (stockItem === undefined) {
        return { ok: false, error: "Choose a stock item: flour, rice, sugar, oil or daal." };
      }

      if (!isValidQuantity(quantity)) {
        return { ok: false, error: "Enter the stock quantity as a whole number above 0." };
      }

      stock[stockItem] += quantity;
      return { ok: true };
    },
    getStock: () => ({ ...stock }),
    getLowStockItems: () => ITEMS.filter((item) => stock[item] < 10),
    distribute: (cnic, date) => {
      const family = families.find((known) => sameCnic(known.cnic, cnic));
      if (family === undefined) {
        return { ok: false, error: "This CNIC is not registered." };
      }

      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }

      if (hasRationThisMonth(rations, cnic, date)) {
        return { ok: false, error: "This family already received ration this month." };
      }

      const rationPackage = getPackage(family.members);
      if (ITEMS.some((item) => stock[item] < rationPackage.items[item])) {
        return { ok: false, error: "There is not enough stock for this package." };
      }

      lastSlip += 1;
      const slip = formatSlip(lastSlip);

      for (const item of ITEMS) {
        stock[item] -= rationPackage.items[item];
      }

      rations.push({
        cnic: family.cnic,
        date,
        slip,
        size: rationPackage.size,
        package: { ...rationPackage.items },
      });

      return { ok: true, slip, package: { ...rationPackage.items } };
    },
    getMonthlyReport: (month) => {
      const byArea: Record<Area, number> = {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      };
      const stockUsed: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
      const monthRations = rations.filter((ration) => monthOf(ration.date) === month);

      for (const ration of monthRations) {
        const family = families.find((known) => sameCnic(known.cnic, ration.cnic));
        const area = family === undefined ? undefined : AREAS.find((known) => known === family.area);
        if (area !== undefined) {
          byArea[area] += 1;
        }

        for (const item of ITEMS) {
          stockUsed[item] += ration.package[item];
        }
      }

      const servedCnic = new Set(monthRations.map((ration) => ration.cnic));
      const notServed = families
        .filter((family) => family.status === "eligible" && !servedCnic.has(family.cnic))
        .map((family) => family.cnic);

      return {
        familiesServed: monthRations.length,
        byArea,
        stockUsed,
        notServed,
      };
    },
    getData: () => ({
      families,
      stock: { ...stock },
      rations: rations.map((ration) => ({
        ...ration,
        package: { ...ration.package },
      })),
      lastSlip,
    }),
  };
}
