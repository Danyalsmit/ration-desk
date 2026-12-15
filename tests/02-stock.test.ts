import { describe, expect, it } from "vitest";
import * as rationDesk from "@/lib/ration-desk";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { FamilyInput, Item, RationDesk, Result } from "@/lib/ration-desk";

type Package = { size: "small" | "large"; items: Record<Item, number> };

const planned = rationDesk as unknown as {
  ITEM_UNITS?: Record<Item, string>;
  getPackage?: (members: number) => Package;
};

const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
const FULL_STOCK: Record<Item, number> = { flour: 10, rice: 10, sugar: 10, oil: 10, daal: 10 };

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

function expectFail(result: Result<unknown>): void {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.error.trim().length).toBeGreaterThan(0);
  }
}

function itemUnits(): Record<Item, string> {
  if (planned.ITEM_UNITS === undefined) {
    throw new Error("Not built yet");
  }
  return planned.ITEM_UNITS;
}

function packageFor(members: number): Package {
  if (planned.getPackage === undefined) {
    throw new Error("Not built yet");
  }
  return planned.getPackage(members);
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

describe("Stock", () => {
  it("R11-a: a new desk has 0 of all five items", () => {
    expect(makeDesk().getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R11-b: four items use kg and oil uses litres", () => {
    expect(itemUnits()).toEqual({
      flour: "kg",
      rice: "kg",
      sugar: "kg",
      oil: "litres",
      daal: "kg",
    });
  });

  it("R11-c: 50 kg of rice stays 50 kg after a refresh, and invalid saved stock starts at 0 without losing families", () => {
    const desk = makeDesk();
    const family = makeFamily();
    expectOk(desk.registerFamily(family));
    expectOk(desk.addStock("rice", 50));

    const saved = desk.getData() as { families: unknown; stock: unknown };
    const reopened = makeDesk(saved);
    expect(reopened.getFamily(family.cnic)).toBeDefined();
    expect(reopened.getStock()).toEqual({ flour: 0, rice: 50, sugar: 0, oil: 0, daal: 0 });

    const broken = makeDesk({
      families: saved.families,
      stock: { flour: -1, rice: 50, sugar: 0, oil: 0, daal: 0 },
    });
    expect(broken.getFamily(family.cnic)).toBeDefined();
    expect(broken.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-a: adding 50 kg of rice sets rice to 50 and leaves the rest unchanged", () => {
    const desk = makeDesk();
    const before = desk.getStock();
    expectOk(desk.addStock("rice", 50));
    expect(desk.getStock()).toEqual({ ...before, rice: 50 });
  });

  it("R12-b: adding 20 more kg of rice makes 70", () => {
    const desk = makeDesk();
    expectOk(desk.addStock("rice", 50));
    expectOk(desk.addStock("rice", 20));
    expect(desk.getStock()).toEqual({ flour: 0, rice: 70, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-c: adding 0 is refused and stock is unchanged", () => {
    const desk = makeDesk();
    const before = desk.getStock();
    expectFail(desk.addStock("rice", 0));
    expect(desk.getStock()).toEqual(before);
  });

  it("R12-d: adding -5 is refused and stock is unchanged", () => {
    const desk = makeDesk();
    const before = desk.getStock();
    expectFail(desk.addStock("rice", -5));
    expect(desk.getStock()).toEqual(before);
  });

  it("R12-e: adding 2.5 is refused and stock is unchanged", () => {
    const desk = makeDesk();
    const before = desk.getStock();
    expectFail(desk.addStock("rice", 2.5));
    expect(desk.getStock()).toEqual(before);
  });

  it("R12-f: an unknown item is refused and stock is unchanged", () => {
    const desk = makeDesk();
    const before = desk.getStock();
    expectFail(desk.addStock("salt", 5));
    expect(desk.getStock()).toEqual(before);
  });

  it("R13-a: 1 member gets the Small package 10/5/2/2/2", () => {
    expect(packageFor(1)).toEqual({ size: "small", items: SMALL_PACKAGE });
  });

  it("R13-b: 4 members get the Small package", () => {
    expect(packageFor(4).size).toBe("small");
  });

  it("R13-c: 5 members get the Large package", () => {
    expect(packageFor(5).size).toBe("large");
  });

  it("R13-d: 5 members get 20/10/4/4/4", () => {
    expect(packageFor(5)).toEqual({ size: "large", items: LARGE_PACKAGE });
  });

  it("R13-e: 10 members get the Large package", () => {
    expect(packageFor(10).size).toBe("large");
  });

  it("R14-a: flour at 9 shows a warning", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 9 });
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-b: flour at exactly 10 shows no warning", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 10 });
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-c: flour at 11 shows no warning", () => {
    const desk = makeStocked({ ...FULL_STOCK, flour: 11 });
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-d: with flour 10, rice 5, sugar 10, oil 9 and daal 15, only rice and oil warn", () => {
    const desk = makeStocked({ flour: 10, rice: 5, sugar: 10, oil: 9, daal: 15 });
    expect(desk.getLowStockItems()).toEqual(["rice", "oil"]);
  });

  it("R14-e: all items at 10 or more show no warning", () => {
    expect(makeStocked(FULL_STOCK).getLowStockItems()).toEqual([]);
  });

  it("R15-a: a new desk has no negative quantity", () => {
    const stock = makeDesk().getStock();
    for (const item of ITEMS) {
      expect(stock[item]).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: adding -20 to 10 kg of rice is refused and rice stays 10", () => {
    const desk = makeStocked({ flour: 0, rice: 10, sugar: 0, oil: 0, daal: 0 });
    expectFail(desk.addStock("rice", -20));
    expect(desk.getStock()).toEqual({ flour: 0, rice: 10, sugar: 0, oil: 0, daal: 0 });
  });
});
