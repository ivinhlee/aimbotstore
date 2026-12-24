import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const FIXTURE_PATH = path.resolve(process.cwd(), "e2e", "fixtures", "sample-product.png");
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FIVE_MB = 5 * 1024 * 1024;

describe("e2e fixtures", () => {
  it("sample-product.png là PNG hợp lệ, ≤ 5 MB (AC T-501)", () => {
    expect(existsSync(FIXTURE_PATH)).toBe(true);

    const bytes = readFileSync(FIXTURE_PATH);
    const size = statSync(FIXTURE_PATH).size;
    expect(size).toBeGreaterThan(PNG_SIGNATURE.length);
    expect(size).toBeLessThanOrEqual(FIVE_MB);
    expect(Array.from(bytes.subarray(0, PNG_SIGNATURE.length))).toEqual(PNG_SIGNATURE);

    // Chunk IHDR bắt đầu ngay sau signature: length(4) + "IHDR"(4) + width(4) + height(4).
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("IHDR");
    expect(bytes.readUInt32BE(16)).toBe(64);
    expect(bytes.readUInt32BE(20)).toBe(64);
  });
});
