import { describe, expect, it } from "vitest";
import { verifiedBooking, requestWorkflow } from "@/lib/chiroflow/api";
describe("Verified appointments", () => {
  it("requires verification and a database appointment ID before confirming a booking", () => {
    expect(verifiedBooking({ id: "", verified: true, confirmation: "" })).toBe(
      false,
    );
    expect(
      verifiedBooking({ id: "a1", verified: false, confirmation: "" }),
    ).toBe(false);
    expect(
      verifiedBooking({ id: "a1", verified: true, confirmation: "Confirmed" }),
    ).toBe(true);
  });
  it("never runs a workflow without a connected service", async () => {
    await expect(
      requestWorkflow("", { conversationId: null, message: "Book a visit" }),
    ).rejects.toThrow("not connected");
  });
});
