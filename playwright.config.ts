import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Project dùng CJS (package.json không có "type": "module"); Playwright transpile
// config sang CJS nên không dùng được `import.meta.url` ở đây.
const projectRoot = process.cwd();
const envPath = path.resolve(projectRoot, ".env.local");

if (existsSync(envPath)) {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Không in nội dung/giá trị env; bỏ qua nếu file không đọc được.
  }
}

const readEnv = (name: string): string => (process.env[name] ?? "").trim();

function getProjectRef(url: string): string {
  try {
    return new URL(url).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}

/** Project ref Supabase hosted production — E2E tuyệt đối không được chạm (D-031). */
const HOSTED_PROJECT_REF = "zsafhyhuqikbmozsvvhz";

// Override env cho E2E (D-031): app dev server phải chạy với Supabase test project,
// không dùng env hosted production trong .env.local. Chỉ override khi có đủ
// SUPABASE_TEST_URL + SUPABASE_TEST_SERVICE_ROLE_KEY; không fallback sang env hosted.
// Không bao giờ in giá trị env/khóa ra output — chỉ tên biến và project ref.
const testUrl = readEnv("SUPABASE_TEST_URL");
const testServiceRoleKey = readEnv("SUPABASE_TEST_SERVICE_ROLE_KEY");
const testPublishableKey =
  readEnv("SUPABASE_TEST_ANON_KEY") || readEnv("SUPABASE_TEST_PUBLISHABLE_KEY");
const useTestEnv = Boolean(testUrl && testServiceRoleKey);

const testOverrides: Record<string, string> = {};

if (useTestEnv) {
  if (getProjectRef(testUrl) === HOSTED_PROJECT_REF) {
    throw new Error(
      `Dừng E2E (D-031): SUPABASE_TEST_URL trỏ tới Supabase hosted production "${HOSTED_PROJECT_REF}". ` +
        "E2E chỉ được chạy trên Supabase test project.",
    );
  }
  if (!testPublishableKey) {
    throw new Error(
      "Dừng E2E (D-031): thiếu SUPABASE_TEST_ANON_KEY (hoặc SUPABASE_TEST_PUBLISHABLE_KEY) " +
        "trong .env.local để override NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY sang test project.",
    );
  }
  testOverrides.NEXT_PUBLIC_SUPABASE_URL = testUrl;
  testOverrides.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = testPublishableKey;
  testOverrides.SUPABASE_SERVICE_ROLE_KEY = testServiceRoleKey;
  // Áp vào process.env của test runner (worker Playwright kế thừa) — giữ nguyên
  // ORDER_ACCESS_SECRET, E2E_*, NEXT_PUBLIC_SITE_URL... từ .env.local.
  Object.assign(process.env, testOverrides);
}

// Guard sau khi quyết định override: URL app thực sự dùng không được là hosted production.
const effectiveAppUrl = useTestEnv ? testUrl : readEnv("NEXT_PUBLIC_SUPABASE_URL");
if (getProjectRef(effectiveAppUrl) === HOSTED_PROJECT_REF) {
  throw new Error(
    `Dừng E2E (D-031): NEXT_PUBLIC_SUPABASE_URL đang trỏ Supabase hosted production "${HOSTED_PROJECT_REF}" ` +
      (useTestEnv
        ? "."
        : " và thiếu SUPABASE_TEST_URL/SUPABASE_TEST_SERVICE_ROLE_KEY để override sang test project."),
  );
}

// Env truyền tường minh cho webServer (chỉ chuỗi, bỏ undefined) để chắc chắn dev
// server Next nhận env test; Next không ghi đè biến đã có trong process.env.
function toEnvRecord(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) result[key] = value;
  }
  return result;
}

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    // Khi override sang env test: luôn khởi động dev server mới, không reuse dev
    // server đang chạy sẵn (có thể đang dùng env hosted production). Port 3000 bận
    // thì Playwright báo lỗi — chấp nhận được hơn là chạm hosted.
    reuseExistingServer: useTestEnv ? false : !isCI,
    env: toEnvRecord(),
    timeout: 120_000,
  },
});
