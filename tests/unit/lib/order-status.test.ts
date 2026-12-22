import { describe, expect, it } from "vitest";
import {
  canTransition,
  getNextStatuses,
  ORDER_STATUSES,
  ORDER_STATUS_TRANSITIONS,
} from "@/server/lib/order-status";
import type { OrderStatus } from "@/types/domain";

const validTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["delivered"],
  delivered: [],
  cancelled: [],
};

describe("order status transitions", () => {
  it("matches the complete D-012 transition matrix", () => {
    expect(ORDER_STATUSES).toEqual(["pending", "confirmed", "shipping", "delivered", "cancelled"]);
    expect(ORDER_STATUS_TRANSITIONS).toEqual(validTransitions);

    for (const from of ORDER_STATUSES) {
      for (const to of ORDER_STATUSES) {
        expect(canTransition(from, to)).toBe(validTransitions[from].includes(to));
      }
    }
  });

  it("returns only allowed next statuses and none for terminal states", () => {
    expect(getNextStatuses("pending")).toEqual(["confirmed", "cancelled"]);
    expect(getNextStatuses("confirmed")).toEqual(["shipping", "cancelled"]);
    expect(getNextStatuses("shipping")).toEqual(["delivered"]);
    expect(getNextStatuses("delivered")).toEqual([]);
    expect(getNextStatuses("cancelled")).toEqual([]);
  });
});
