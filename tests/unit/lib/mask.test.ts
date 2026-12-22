import { describe, expect, it } from "vitest";
import { maskEmail, maskPhone } from "@/server/lib/mask";

describe("personal information masks", () => {
  it("masks a phone while retaining its first and last three characters", () => {
    expect(maskPhone("0901234567")).toBe("090***567");
  });

  it("does not reveal short phone values", () => {
    expect(maskPhone("123456")).toBe("***");
    expect(maskPhone("123")).toBe("***");
    expect(maskPhone("")).toBe("***");
  });

  it("masks the email local part while retaining its first character and domain", () => {
    expect(maskEmail("abc@gmail.com")).toBe("a***@gmail.com");
    expect(maskEmail("a@gmail.com")).toBe("a***@gmail.com");
  });

  it("hides malformed or too-short email values", () => {
    expect(maskEmail("not-an-email")).toBe("***");
    expect(maskEmail("a@")).toBe("***");
    expect(maskEmail("")).toBe("***");
  });
});
