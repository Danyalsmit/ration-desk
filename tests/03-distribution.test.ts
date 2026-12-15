import { describe, expect, it } from "vitest";
import { createRationDesk, getPackage, ITEMS, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput, Item, RationDesk, Result } from "@/lib/ration-desk";

const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
const FULL_STOCK: Record<Item, number> = { flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 };
const NO_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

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
  for (const item of ITEMS) {
    const quantity = values[item];
    if (quantity > 0) {
      expectOk(desk.addStock(item, quantity));
    }
  }
  return desk;
}

describe("Distribution Day", () => {
  it("R16-a: an eligible family with enough stock gets ration", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
  });

  it("R16-b: a Review family is refused as not eligible and stock is unchanged", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 4, income: 40000 });
    expect(desk.getFamily(family.cnic)?.status).toBe("review");
    const before = desk.getStock();

    expectRefusal(desk.distribute(family.cnic, "2026-12-15"), "eligible");
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-c: a Not Eligible family is refused and stock is unchanged", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 1, income: 40000 });
    expect(desk.getFamily(family.cnic)?.status).toBe("not_eligible");
    const before = desk.getStock();

    expectRefusal(desk.distribute(family.cnic, "2026-12-15"), "eligible");
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-d: a Review family with zero stock is refused as not eligible first", () => {
    const desk = makeDesk();
    const family = registerFamily(desk, { members: 4, income: 40000 });
    expect(desk.getFamily(family.cnic)?.status).toBe("review");

    expectRefusal(desk.distribute(family.cnic, "2026-12-15"), "eligible");
    expect(desk.getStock()).toEqual(NO_STOCK);
  });

  it("R17-a: an unregistered CNIC is refused as not registered and stock is unchanged", () => {
    const desk = makeStocked(FULL_STOCK);
    const before = desk.getStock();

    expectRefusal(desk.distribute("42101-9999999-9", "2026-12-15"), "registered");
    expect(desk.getStock()).toEqual(before);
  });

  it("R17-b: an unregistered CNIC with zero stock is refused as not registered first", () => {
    const desk = makeDesk();

    expectRefusal(desk.distribute("42101-9999999-9", "2026-12-15"), "registered");
    expect(desk.getStock()).toEqual(NO_STOCK);
  });

  it("R18-a: a second ration in the same month is refused and stock is unchanged", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);
    expectOk(desk.distribute(family.cnic, "2026-01-15"));
    const before = desk.getStock();

    expectRefusal(desk.distribute(family.cnic, "2026-01-20"), "already");
    expect(desk.getStock()).toEqual(before);
  });

  it("R18-b: 31 January then 1 February succeeds", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);

    expectOk(desk.distribute(family.cnic, "2026-01-31"));
    expectOk(desk.distribute(family.cnic, "2026-02-01"));
  });

  it("R18-c: 31 December then 1 January succeeds", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);

    expectOk(desk.distribute(family.cnic, "2026-12-31"));
    expectOk(desk.distribute(family.cnic, "2027-01-01"));
  });

  it("R18-d: 15 January 2026 then 15 January 2027 succeeds", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);

    expectOk(desk.distribute(family.cnic, "2026-01-15"));
    expectOk(desk.distribute(family.cnic, "2027-01-15"));
  });

  it("R18-e: an already-received family with zero stock is refused as already received first", () => {
    const desk = makeStocked(SMALL_PACKAGE);
    const family = registerFamily(desk);
    expectOk(desk.distribute(family.cnic, "2026-01-15"));
    expect(desk.getStock()).toEqual(NO_STOCK);

    expectRefusal(desk.distribute(family.cnic, "2026-01-20"), "already");
    expect(desk.getStock()).toEqual(NO_STOCK);
  });

  it("R19-a: 4 members get the Small package", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 4 });
    const result = expectOk(desk.distribute(family.cnic, "2026-12-15"));

    expect(getPackage(family.members).size).toBe("small");
    expect(result.package).toEqual(SMALL_PACKAGE);
  });

  it("R19-b: 5 members get the Large package", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 5, income: 40000 });
    const result = expectOk(desk.distribute(family.cnic, "2026-12-15"));

    expect(getPackage(family.members).size).toBe("large");
    expect(result.package).toEqual(LARGE_PACKAGE);
  });

  it("R19-c: exact Small stock is enough and becomes 0", () => {
    const desk = makeStocked(SMALL_PACKAGE);
    const family = registerFamily(desk, { members: 4 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock()).toEqual(NO_STOCK);
  });

  it("R19-d: exact Large stock is enough and becomes 0", () => {
    const desk = makeStocked(LARGE_PACKAGE);
    const family = registerFamily(desk, { members: 5, income: 40000 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock()).toEqual(NO_STOCK);
  });

  it("R19-e: one item short refuses and changes nothing", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 9 });
    const family = registerFamily(desk);
    const before = desk.getStock();

    expectRefusal(desk.distribute(family.cnic, "2026-12-15"), "stock");
    expect(desk.getStock()).toEqual(before);
  });

  it("R20-a: Small package leaves 40/45/48/48/48", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 4 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock()).toEqual({ flour: 40, rice: 45, sugar: 48, oil: 48, daal: 48 });
  });

  it("R20-b: Large package leaves 30/40/46/46/46", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk, { members: 5, income: 40000 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock()).toEqual({ flour: 30, rice: 40, sugar: 46, oil: 46, daal: 46 });
  });

  it("R20-c: flour 19 becomes 9 and warns", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 19 });
    const family = registerFamily(desk, { members: 4 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock().flour).toBe(9);
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R20-d: flour 20 becomes 10 and does not warn", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 20 });
    const family = registerFamily(desk, { members: 4 });

    expectOk(desk.distribute(family.cnic, "2026-12-15"));
    expect(desk.getStock().flour).toBe(10);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R21-a: the first success gets R-0001", () => {
    const desk = makeStocked(FULL_STOCK);
    const family = registerFamily(desk);
    const result = expectOk(desk.distribute(family.cnic, "2026-12-15"));

    expect(result.slip).toBe("R-0001");
  });

  it("R21-b: the second success gets R-0002", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });

    expect(expectOk(desk.distribute(first.cnic, "2026-12-15")).slip).toBe("R-0001");
    expect(expectOk(desk.distribute(second.cnic, "2026-12-15")).slip).toBe("R-0002");
  });

  it("R21-c: a refused first attempt does not use a slip; the next success is R-0001", () => {
    const desk = makeStocked(FULL_STOCK);
    expectRefusal(desk.distribute("42101-9999999-9", "2026-12-15"), "registered");
    const family = registerFamily(desk);

    expect(expectOk(desk.distribute(family.cnic, "2026-12-15")).slip).toBe("R-0001");
  });

  it("R21-d: the slip data has number, name, masked CNIC, area, date, size and five quantities", () => {
    const desk = makeStocked(FULL_STOCK);
    const familyInput = registerFamily(desk);
    const date = "2026-12-15";
    const result = expectOk(desk.distribute(familyInput.cnic, date));
    const family = desk.getFamily(familyInput.cnic);
    expect(family).toBeDefined();
    if (family === undefined) {
      throw new Error("Family not found");
    }

    const slip = {
      number: result.slip,
      name: family.name,
      cnic: maskCnic(family.cnic),
      area: family.area,
      date,
      size: getPackage(family.members).size,
      package: result.package,
    };

    expect(slip).toEqual({
      number: "R-0001",
      name: "Rashid Ali",
      cnic: "42101-*******-1",
      area: "Orangi",
      date: "2026-12-15",
      size: "small",
      package: SMALL_PACKAGE,
    });
  });

  it("R21-e: after refresh the same family is refused, stock stays reduced and the next slip is R-0002", () => {
    const desk = makeStocked(FULL_STOCK);
    const first = registerFamily(desk, { cnic: "42101-1111111-1", name: "Rashid Ali" });
    const second = registerFamily(desk, { cnic: "42101-2222222-2", name: "Sana Khan" });
    expect(expectOk(desk.distribute(first.cnic, "2026-12-15")).slip).toBe("R-0001");
    const stockAfterFirst = desk.getStock();

    const reopened = makeDesk(desk.getData());
    expect(reopened.getStock()).toEqual(stockAfterFirst);
    expectRefusal(reopened.distribute(first.cnic, "2026-12-15"), "already");
    expect(reopened.getStock()).toEqual(stockAfterFirst);
    expect(expectOk(reopened.distribute(second.cnic, "2026-12-15")).slip).toBe("R-0002");
  });
});
