import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
import type { FamilyInput, Item, MonthlyReport, RationDesk, Result } from "@/lib/ration-desk";

const FULL_STOCK: Record<Item, number> = { flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 };

const ZERO_AREAS = {
  "Naya Nazimabad": 0,
  Orangi: 0,
  Korangi: 0,
  Lyari: 0,
  Malir: 0,
};

const ZERO_ITEMS: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

function makeDesk(saved?: unknown): RationDesk {
  return createRationDesk(saved);
}

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1111111-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 32000,
    ...overrides,
  };
}

function expectOk<T>(result: Result<T>): T {
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result;
}

function expectRefusal(result: Result<unknown>, reason: string): void {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.error.toLowerCase()).toContain(reason);
  }
}

function registerFamily(desk: RationDesk, overrides: Partial<FamilyInput> = {}): FamilyInput {
  const family = makeFamily(overrides);
  expectOk(desk.registerFamily(family));
  return family;
}

function makeStocked(values: Record<Item, number>): RationDesk {
  const desk = makeDesk();
  for (const item of Object.keys(values) as Item[]) {
    const quantity = values[item];
    if (quantity > 0) {
      expectOk(desk.addStock(item, quantity));
    }
  }
  return desk;
}

/** The family records the CSV needs for the not-served CNICs. */
function reportFamilies(desk: RationDesk, report: MonthlyReport): { cnic: string; name: string }[] {
  return report.notServed.map((cnic) => {
    const family = desk.getFamily(cnic);
    if (family === undefined) {
      throw new Error("A not-served CNIC has no matching family.");
    }
    return { cnic: family.cnic, name: family.name };
  });
}

/** The rows the page shows for the not-served list: family name and masked CNIC only. */
function shownNotServed(desk: RationDesk, report: MonthlyReport): { name: string; cnic: string }[] {
  return reportFamilies(desk, report).map((family) => ({
    name: family.name,
    cnic: maskCnic(family.cnic),
  }));
}

describe("Monthly Report", () => {
  it("R22-a: a month with no rations has 0 families served", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });

  it("R22-b: two families served in 2026-12 count 2", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });

    expectOk(desk.distribute(first.cnic, "2026-12-05"));
    expectOk(desk.distribute(second.cnic, "2026-12-20"));

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-c: 30 November and 1 December count only 1 in 2026-12", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });

    expectOk(desk.distribute(first.cnic, "2026-11-30"));
    expectOk(desk.distribute(second.cnic, "2026-12-01"));

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("R22-d: 31 December and 1 January count only 1 in 2026-12", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });

    expectOk(desk.distribute(first.cnic, "2026-12-31"));
    expectOk(desk.distribute(second.cnic, "2027-01-01"));

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("R22-e: after reopening saved data the 2026-12 count is still 2", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });
    expectOk(desk.distribute(first.cnic, "2026-12-05"));
    expectOk(desk.distribute(second.cnic, "2026-12-20"));

    const reopened = makeDesk(desk.getData());

    expect(reopened.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-f: a refused second attempt counts the family once", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);
    expectOk(desk.distribute(family.cnic, "2026-12-05"));

    expectRefusal(desk.distribute(family.cnic, "2026-12-20"), "already");

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("R23-a: a month with no rations shows all five areas at 0", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk, { area: "Orangi" });

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual(ZERO_AREAS);
  });

  it("R23-b: two Orangi and one Lyari show 2, 1 and three 0s", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali", area: "Orangi" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan", area: "Orangi" });
    const third = registerFamily(desk, { cnic: "42101-3333333-3", name: "Imran Shah", area: "Lyari" });

    expectOk(desk.distribute(first.cnic, "2026-12-05"));
    expectOk(desk.distribute(second.cnic, "2026-12-06"));
    expectOk(desk.distribute(third.cnic, "2026-12-07"));

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R23-c: a Malir ration in 2026-11 leaves Malir at 0 for 2026-12", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { area: "Malir" });
    expectOk(desk.distribute(family.cnic, "2026-11-20"));

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual(ZERO_AREAS);
  });

  it("R24-a: a month with no rations shows all five items at 0", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk);

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(ZERO_ITEMS);
  });

  it("R24-b: one Small and one Large use 30/15/6/6/6", () => {
    const desk = makeStocked(FULL_STOCK);
    const small = registerFamily(desk, {
      cnic: "42101-1111111-1",
      name: "Rashid Ali",
      members: 4,
      income: 32000,
    });
    const large = registerFamily(desk, {
      cnic: "42101-2222222-2",
      name: "Sana Khan",
      members: 5,
      income: 40000,
    });
    expect(desk.getFamily(large.cnic)?.status).toBe("eligible");

    expectOk(desk.distribute(small.cnic, "2026-12-05"));
    expectOk(desk.distribute(large.cnic, "2026-12-06"));

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-c: a Small ration in 2026-11 leaves all 2026-12 items at 0", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 4 });
    expectOk(desk.distribute(family.cnic, "2026-11-15"));

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(ZERO_ITEMS);
  });

  it("R24-d: a refused no-stock attempt adds nothing", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 9 });
    const family = registerFamily(desk);

    expectRefusal(desk.distribute(family.cnic, "2026-12-15"), "stock");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual(ZERO_AREAS);
    expect(report.stockUsed).toEqual(ZERO_ITEMS);
  });

  it("R25-a: three eligible, one served lists the other two with name and masked CNIC in registration order", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });
    const third = registerFamily(desk, { cnic: "42101-3333333-3", name: "Imran Shah" });
    expectOk(desk.distribute(first.cnic, "2026-12-05"));

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([second.cnic, third.cnic]);
    expect(shownNotServed(desk, report)).toEqual([
      { name: "Sana Khan", cnic: "42101-*******-2" },
      { name: "Imran Shah", cnic: "42101-*******-3" },
    ]);
  });

  it("R25-b: review and not-eligible families are never listed", () => {
    const desk = makeStocked(FULL_STOCK);
    const eligible = registerFamily(desk, {
      cnic: "42101-1111111-1",
      name: "Rashid Ali",
      members: 4,
      income: 32000,
    });
    const review = registerFamily(desk, {
      cnic: "42101-2222222-2",
      name: "Sana Khan",
      members: 4,
      income: 40000,
    });
    const notEligible = registerFamily(desk, {
      cnic: "42101-3333333-3",
      name: "Imran Shah",
      members: 1,
      income: 40000,
    });
    expect(desk.getFamily(review.cnic)?.status).toBe("review");
    expect(desk.getFamily(notEligible.cnic)?.status).toBe("not_eligible");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([eligible.cnic]);
  });

  it("R25-c: when all eligible families are served the list is empty", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });
    expectOk(desk.distribute(first.cnic, "2026-12-05"));
    expectOk(desk.distribute(second.cnic, "2026-12-06"));

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-d: with no families the list is empty", () => {
    const desk = makeDesk();

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-e: an eligible family served in 2026-11 is listed for 2026-12", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { cnic: "42101-1234567-1", name: "Rashid Ali" });
    expectOk(desk.distribute(family.cnic, "2026-11-15"));

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([family.cnic]);
  });

  it("R25-f: a listed CNIC is shown as 42101-*******-1", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk, { cnic: "42101-1234567-1", name: "Rashid Ali" });

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42101-1234567-1"]);
    expect(shownNotServed(desk, report)).toEqual([
      { name: "Rashid Ali", cnic: "42101-*******-1" },
    ]);
  });

  it("R26-a: the CSV matches the screen numbers for one Small Orangi ration", () => {
    const desk = makeStocked(FULL_STOCK);
    const served = registerFamily(desk, {
      cnic: "42101-1111111-1",
      name: "Rashid Ali",
      area: "Orangi",
      members: 4,
      income: 32000,
    });
    registerFamily(desk, {
      cnic: "42101-2222222-2",
      name: "Sana Khan",
      area: "Korangi",
      members: 4,
      income: 32000,
    });
    expectOk(desk.distribute(served.cnic, "2026-12-05"));

    const report = desk.getMonthlyReport("2026-12");
    const csv = monthlyReportCsv("2026-12", report, reportFamilies(desk, report));

    expect(csv).toBe(
      [
        "Report,Month,2026-12",
        "Summary,Families served,1",
        "Area,Naya Nazimabad,0",
        "Area,Orangi,1",
        "Area,Korangi,0",
        "Area,Lyari,0",
        "Area,Malir,0",
        "Stock used,flour kg,10",
        "Stock used,rice kg,5",
        "Stock used,sugar kg,2",
        "Stock used,oil litres,2",
        "Stock used,daal kg,2",
        "Not served,Sana Khan,42101-*******-2",
      ].join("\r\n"),
    );
  });

  it("R26-b: the first CSV row is Report, Month, 2026-12", () => {
    const desk = makeDesk();
    const report = desk.getMonthlyReport("2026-12");
    const csv = monthlyReportCsv("2026-12", report, []);

    expect(csv.split("\r\n")[0]).toBe("Report,Month,2026-12");
  });

  it("R26-c: the CSV has the masked CNIC and not the full one", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk, { cnic: "42101-1234567-1", name: "Rashid Ali" });
    const report = desk.getMonthlyReport("2026-12");
    const csv = monthlyReportCsv("2026-12", report, reportFamilies(desk, report));

    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1234567-1");
  });

  it("R26-d: an empty month's CSV has all five areas and five items at 0", () => {
    const desk = makeDesk();
    const report = desk.getMonthlyReport("2026-12");
    const csv = monthlyReportCsv("2026-12", report, []);

    expect(csv).toBe(
      [
        "Report,Month,2026-12",
        "Summary,Families served,0",
        "Area,Naya Nazimabad,0",
        "Area,Orangi,0",
        "Area,Korangi,0",
        "Area,Lyari,0",
        "Area,Malir,0",
        "Stock used,flour kg,0",
        "Stock used,rice kg,0",
        "Stock used,sugar kg,0",
        "Stock used,oil litres,0",
        "Stock used,daal kg,0",
      ].join("\r\n"),
    );
  });

  it("R26 edge: a name with a comma is quoted as one field", () => {
    const desk = makeStocked(FULL_STOCK);
    registerFamily(desk, { cnic: "42101-3333333-3", name: "Ali, Khan" });
    const report = desk.getMonthlyReport("2026-12");
    const csv = monthlyReportCsv("2026-12", report, reportFamilies(desk, report));
    const lines = csv.split("\r\n");

    expect(lines[lines.length - 1]).toBe('Not served,"Ali, Khan",42101-*******-3');
  });
});
