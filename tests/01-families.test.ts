import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, FamilyInput, RationDesk, Result, Status } from "@/lib/ration-desk";

type FamilyRow = {
  name: string;
  cnic: string;
  area: string;
  status: Status;
};

type DeskWithList = RationDesk & {
  getFamilyList(): FamilyRow[];
};

function makeInput(overrides: Partial<FamilyInput> = {}): FamilyInput {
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

function makeDesk(saved?: unknown): RationDesk {
  return createRationDesk(saved);
}

function makeListDesk(saved?: unknown): DeskWithList {
  return createRationDesk(saved) as DeskWithList;
}

function savedFamilies(desk: RationDesk): Family[] {
  const data = desk.getData() as { families?: Family[] } | undefined;
  return data && Array.isArray(data.families) ? data.families : [];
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
  if (result.ok) {
    throw new Error("expected the action to be refused");
  }
  expect(typeof result.error).toBe("string");
  expect(result.error.trim().length).toBeGreaterThan(0);
}

describe("R1: name", () => {
  it("R1-a: name Rashid Ali is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ name: "Rashid Ali" })));
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(savedFamilies(desk)[0].name).toBe("Rashid Ali");
  });

  it("R1-b: an empty name is refused and nothing is saved", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ name: "" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R1-c: a name of only spaces is refused and nothing is saved", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ name: "   " })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R1-d: spaces around the name are trimmed before saving", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ name: "  Rashid Ali  " })));
    expect(savedFamilies(desk)[0].name).toBe("Rashid Ali");
  });
});

describe("R2: CNIC", () => {
  it("R2-a: CNIC 42101-1111111-1 is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ cnic: "42101-1111111-1" })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R2-b: a CNIC without dashes is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ cnic: "4210111111111" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R2-c: a CNIC with 6 digits in the middle is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ cnic: "42101-111111-1" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R2-d: a CNIC with 4 digits at the start is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ cnic: "4210-1111111-1" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R2-e: a CNIC with 2 digits at the end is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ cnic: "42101-1111111-12" })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("R3: phone", () => {
  it("R3-a: phone 03001234567 is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ phone: "03001234567" })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R3-b: a 10-digit phone is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ phone: "0300123456" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R3-c: a 12-digit phone is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ phone: "030012345678" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R3-d: a phone starting 04 is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ phone: "04001234567" })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("R4: area", () => {
  it("R4-a: area Orangi is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ area: "Orangi" })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R4-b: area Clifton is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ area: "Clifton" })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("R5: members", () => {
  it("R5-a: 1 member is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ members: 1 })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R5-b: 20 members are saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ members: 20 })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R5-c: 0 members are refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 0 })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R5-d: 21 members are refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 21 })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R5-e: 2.5 members are refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 2.5 })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("R6: income", () => {
  it("R6-a: income 0 is saved as eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 4, income: 0 })));
    expect(status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R6-b: income 40,000 is saved", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ members: 4, income: 40000 })));
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R6-c: income 40,001 is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 4, income: 40001 })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R6-d: income -1 is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 4, income: -1 })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R6-e: income 20,000.5 is refused", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ members: 4, income: 20000.5 })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("R7: duplicate CNIC", () => {
  it("R7-a: the same CNIC is refused and the first family is unchanged", () => {
    const desk = makeDesk();
    expectOk(desk.registerFamily(makeInput({ name: "Rashid Ali", cnic: "42101-1111111-1" })));
    expectFail(desk.registerFamily(makeInput({ name: "Other Name", cnic: "42101-1111111-1" })));
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily("42101-1111111-1")?.name).toBe("Rashid Ali");
  });
});

describe("R8: status", () => {
  it("R8-a: 24,000 for 3 members is eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 24000 })));
    expect(status).toBe("eligible");
  });

  it("R8-b: 24,003 for 3 members is review", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 24003 })));
    expect(status).toBe("review");
  });

  it("R8-c: 36,000 for 3 members is review", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 36000 })));
    expect(status).toBe("review");
  });

  it("R8-d: 36,003 for 3 members is not_eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 36003 })));
    expect(status).toBe("not_eligible");
  });

  it("R8-e: 24,001 for 3 members rounds down to eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 24001 })));
    expect(status).toBe("eligible");
  });

  it("R8-f: 24,002 for 3 members rounds up to review", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 3, income: 24002 })));
    expect(status).toBe("review");
  });

  it("R8-g: 8,000 for 1 member is eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 1, income: 8000 })));
    expect(status).toBe("eligible");
  });

  it("R8-h: 12,000 for 1 member is review", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 1, income: 12000 })));
    expect(status).toBe("review");
  });

  it("R8-i: 12,001 for 1 member is not_eligible", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 1, income: 12001 })));
    expect(status).toBe("not_eligible");
  });

  it("R8-j: a review family is saved and found by its CNIC", () => {
    const desk = makeDesk();
    const input = makeInput({ members: 3, income: 24003, cnic: "42101-2222222-2" });
    const { status } = expectOk(desk.registerFamily(input));
    expect(status).toBe("review");
    expect(desk.getFamily(input.cnic)?.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
  });

  it("R8-k: a half rupee rounds up to review", () => {
    const desk = makeDesk();
    const { status } = expectOk(desk.registerFamily(makeInput({ members: 2, income: 16001 })));
    expect(status).toBe("review");
  });
});

describe("R9: CNIC mask", () => {
  it("R9-a: maskCnic hides the middle of the CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: the family list shows a masked CNIC", () => {
    const desk = makeListDesk();
    expectOk(desk.registerFamily(makeInput({ cnic: "42101-1234567-1" })));
    const rows = desk.getFamilyList();
    expect(rows).toHaveLength(1);
    expect(rows[0].cnic).toBe("42101-*******-1");
  });
});

describe("R10: refusals", () => {
  it("R10-a: phone 123 is refused with one message and nothing saved", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ phone: "123" })));
    expect(savedFamilies(desk)).toEqual([]);
  });

  it("R10-b: two wrong fields give exactly one message and save nothing", () => {
    const desk = makeDesk();
    expectFail(desk.registerFamily(makeInput({ phone: "123", members: 0 })));
    expect(savedFamilies(desk)).toEqual([]);
  });
});

describe("Saved data", () => {
  it("Saved data: invalid saved data starts empty and does not crash", () => {
    const invalidSavedData: unknown[] = [
      "nonsense",
      null,
      { families: "not a list" },
      { families: [{ ...makeInput(), cnic: "bad-cnic" }] },
    ];

    for (const saved of invalidSavedData) {
      const desk = makeDesk(saved);
      expect(savedFamilies(desk)).toEqual([]);
      expectOk(desk.registerFamily(makeInput()));
      expect(savedFamilies(desk)).toHaveLength(1);
    }
  });
});
