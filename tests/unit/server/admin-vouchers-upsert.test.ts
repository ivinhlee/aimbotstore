import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockGetCurrentUser,
  mockFrom,
  mockLookup,
  mockCount,
  mockUpdate,
  mockInsert,
  mockEq,
  mockWriteResult,
  mockUpdateTag,
} = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockFrom: vi.fn(),
  mockLookup: vi.fn(),
  mockCount: vi.fn(),
  mockUpdate: vi.fn(),
  mockInsert: vi.fn(),
  mockEq: vi.fn(),
  mockWriteResult: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock("@/server/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (table: string) => {
      mockFrom(table);
      if (table === "voucher_redemptions") {
        return {
          select: () => ({ eq: mockCount }),
        };
      }
      return {
        select: () => ({ eq: () => ({ maybeSingle: mockLookup }) }),
        update: (values: unknown) => {
          mockUpdate(values);
          return {
            eq: (column: string, value: unknown) => {
              mockEq(column, value);
              return { select: () => ({ maybeSingle: mockWriteResult }) };
            },
          };
        },
        insert: (values: unknown) => {
          mockInsert(values);
          return { select: () => ({ maybeSingle: mockWriteResult }) };
        },
      };
    },
  }),
}));
vi.mock("next/cache", () => ({ updateTag: mockUpdateTag }));

import { upsertVoucher } from "@/server/actions/admin-vouchers";

const VOUCHER_ID = "550e8400-e29b-41d4-a716-446655440000";

const voucherInput = {
  code: "giam10",
  discountPercent: 10,
  minSubtotal: 0,
  maxDiscount: 50000,
  usageLimit: 100,
  isActive: true,
  startsAt: null,
  endsAt: null,
};

const voucherValues = {
  code: "GIAM10",
  discount_percent: 10,
  min_subtotal: 0,
  max_discount: 50000,
  usage_limit: 100,
  is_active: true,
  starts_at: null,
  ends_at: null,
};

const updateInput = { ...voucherInput, id: VOUCHER_ID };

const existingVoucher = {
  id: VOUCHER_ID,
  code: "GIAM10",
  discount_percent: 10,
  min_subtotal: 0,
  max_discount: 50000,
  usage_limit: 100,
  usage_count: 3,
  is_active: true,
  starts_at: null,
  ends_at: null,
};

function givenExistingVoucher() {
  mockLookup.mockResolvedValue({ data: existingVoucher, error: null });
  mockCount.mockResolvedValue({ count: 2, error: null });
}

function givenSuccessfulWrite() {
  mockWriteResult.mockResolvedValue({ data: { id: VOUCHER_ID }, error: null });
}

beforeEach(() => {
  mockGetCurrentUser.mockResolvedValue({ role: "admin" });
});

afterEach(() => {
  vi.restoreAllMocks();
  mockGetCurrentUser.mockReset();
  mockFrom.mockReset();
  mockLookup.mockReset();
  mockCount.mockReset();
  mockUpdate.mockReset();
  mockInsert.mockReset();
  mockEq.mockReset();
  mockWriteResult.mockReset();
  mockUpdateTag.mockReset();
});

describe("upsertVoucher guards and validation", () => {
  it("rejects unauthenticated callers without touching the database", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    expect(mockFrom).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("rejects customer callers without touching the database", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "customer" });

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "FORBIDDEN" });
    expect(mockFrom).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns VALIDATION_ERROR with fieldErrors for invalid input", async () => {
    const result = await upsertVoucher({ ...voucherInput, code: "AB", discountPercent: 200 });

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        code: [expect.any(String)],
        discountPercent: [expect.any(String)],
      },
    });
    expect(mockFrom).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});

describe("upsertVoucher create", () => {
  it("inserts a voucher, revalidates vouchers, and returns the new id", async () => {
    givenSuccessfulWrite();

    const result = await upsertVoucher(voucherInput);

    expect(result).toEqual({ ok: true, data: { id: VOUCHER_ID } });
    expect(mockFrom).toHaveBeenCalledTimes(1);
    expect(mockFrom).toHaveBeenCalledWith("vouchers");
    expect(mockLookup).not.toHaveBeenCalled();
    expect(mockInsert).toHaveBeenCalledWith(voucherValues);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
    expect(mockUpdateTag).toHaveBeenCalledWith("vouchers");
  });

  it("maps a duplicate code (23505 vouchers_code_key) to CODE_TAKEN", async () => {
    mockWriteResult.mockResolvedValue({
      data: null,
      error: {
        code: "23505",
        message: 'duplicate key value violates unique constraint "vouchers_code_key"',
      },
    });

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "CODE_TAKEN" });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns INTERNAL for a unique violation on another constraint", async () => {
    mockWriteResult.mockResolvedValue({
      data: null,
      error: {
        code: "23505",
        message: 'duplicate key value violates unique constraint "other_key"',
      },
    });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-vouchers.upsertVoucher]"));
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns INTERNAL and skips revalidation on a database error", async () => {
    mockWriteResult.mockResolvedValue({ data: null, error: { code: "XX000", message: "db down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-vouchers.upsertVoucher]"));
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the inserted row is missing", async () => {
    mockWriteResult.mockResolvedValue({ data: null, error: null });

    const result = await upsertVoucher(voucherInput);

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});

describe("upsertVoucher update", () => {
  it("returns INTERNAL when the existing-voucher lookup fails", async () => {
    mockLookup.mockResolvedValue({ data: null, error: { message: "db down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertVoucher(updateInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-vouchers.upsertVoucher]"));
    expect(mockCount).not.toHaveBeenCalled();
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the voucher does not exist", async () => {
    mockLookup.mockResolvedValue({ data: null, error: null });

    const result = await upsertVoucher(updateInput);

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockCount).not.toHaveBeenCalled();
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns INTERNAL when counting redemptions fails", async () => {
    mockLookup.mockResolvedValue({ data: existingVoucher, error: null });
    mockCount.mockResolvedValue({ count: null, error: { message: "count down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertVoucher(updateInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-vouchers.upsertVoucher]"));
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it.each([
    { field: "code", input: { ...updateInput, code: "giam20" } },
    { field: "discountPercent", input: { ...updateInput, discountPercent: 15 } },
    { field: "minSubtotal", input: { ...updateInput, minSubtotal: 100_000 } },
    { field: "maxDiscount", input: { ...updateInput, maxDiscount: 100_000 } },
  ])("locks $field once the voucher has redemptions", async ({ field, input }) => {
    givenExistingVoucher();

    const result = await upsertVoucher(input);

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: { [field]: [expect.any(String)] },
    });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("blocks usageLimit lower than usage_count once the voucher has redemptions", async () => {
    givenExistingVoucher();

    const result = await upsertVoucher({ ...updateInput, usageLimit: 2 });

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: { usageLimit: [expect.any(String)] },
    });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("updates a redeemed voucher when locked fields are unchanged and revalidates vouchers", async () => {
    givenExistingVoucher();
    givenSuccessfulWrite();

    const result = await upsertVoucher({ ...updateInput, usageLimit: 5 });

    expect(result).toEqual({ ok: true, data: { id: VOUCHER_ID } });
    expect(mockCount).toHaveBeenCalledWith("voucher_id", VOUCHER_ID);
    expect(mockUpdate).toHaveBeenCalledWith({ ...voucherValues, usage_limit: 5 });
    expect(mockEq).toHaveBeenCalledWith("id", VOUCHER_ID);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
    expect(mockUpdateTag).toHaveBeenCalledWith("vouchers");
  });

  it("allows financial changes when the voucher has no redemptions", async () => {
    mockLookup.mockResolvedValue({ data: existingVoucher, error: null });
    mockCount.mockResolvedValue({ count: 0, error: null });
    givenSuccessfulWrite();

    const result = await upsertVoucher({
      ...updateInput,
      discountPercent: 15,
      usageLimit: 2,
    });

    expect(result).toEqual({ ok: true, data: { id: VOUCHER_ID } });
    expect(mockCount).toHaveBeenCalledWith("voucher_id", VOUCHER_ID);
    expect(mockUpdate).toHaveBeenCalledWith({
      ...voucherValues,
      discount_percent: 15,
      usage_limit: 2,
    });
    expect(mockUpdateTag).toHaveBeenCalledWith("vouchers");
  });

  it("returns NOT_FOUND when the updated row is missing", async () => {
    givenExistingVoucher();
    mockWriteResult.mockResolvedValue({ data: null, error: null });

    const result = await upsertVoucher(updateInput);

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockUpdate).toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
