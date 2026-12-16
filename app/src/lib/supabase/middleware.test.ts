import { describe, expect, it } from "vitest";
import { isAllowedEmail } from "./middleware";

describe("isAllowedEmail", () => {
  it("lets everyone in when no list is set", () => {
    expect(isAllowedEmail("a@b.ch", "")).toBe(true);
  });
  it("enforces the list, case-insensitively", () => {
    expect(isAllowedEmail("Owner@Studio.ch", "owner@studio.ch, other@studio.ch")).toBe(true);
    expect(isAllowedEmail("intruder@x.ch", "owner@studio.ch")).toBe(false);
    expect(isAllowedEmail(undefined, "owner@studio.ch")).toBe(false);
  });
});
