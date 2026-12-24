import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../src/types/database.types";

export type E2EServiceClient = SupabaseClient<Database>;

export type E2EEnv = {
  /** Supabase URL mà Next.js app đang dùng khi chạy E2E (NEXT_PUBLIC_SUPABASE_URL). */
  appUrl: string;
  /** URL Supabase test project (SUPABASE_TEST_URL) — nguồn chuẩn cho service role. */
  testUrl: string;
  serviceRoleKey: string;
  adminEmail: string;
  adminPassword: string;
  userEmail: string;
  userPassword: string;
};

/**
 * Project ref của Supabase hosted production. Guard D-031: E2E chỉ được chạy
 * trên Supabase test project, tuyệt đối không chạm hosted production.
 */
export const HOSTED_PROJECT_REF = "zsafhyhuqikbmozsvvhz";

/** Project ref của Supabase test project (`aimbot test`) theo D-031. */
export const EXPECTED_TEST_PROJECT_REF = "qrhtaggjuizaayapiuns";

const AUTH_OPTIONS = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
} as const;

export class E2EEnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "E2EEnvironmentError";
  }
}

function readEnv(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function getProjectRef(url: string): string {
  try {
    return new URL(url).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}

/**
 * Đọc và kiểm tra toàn bộ biến môi trường E2E.
 *
 * Guard bắt buộc (D-031):
 * - `SUPABASE_TEST_URL` phải là Supabase test project (`qrhtaggjuizaayapiuns`).
 * - `NEXT_PUBLIC_SUPABASE_URL` (app thật sự gọi tới khi test) phải trỏ cùng ref
 *   với `SUPABASE_TEST_URL` và không bao giờ là hosted production.
 *
 * Thông báo lỗi chỉ nêu tên biến và project ref, không bao giờ in key/password.
 */
export function requireE2EEnv(): E2EEnv {
  const appUrl = readEnv("NEXT_PUBLIC_SUPABASE_URL");
  const testUrl = readEnv("SUPABASE_TEST_URL");
  const serviceRoleKey = readEnv("SUPABASE_TEST_SERVICE_ROLE_KEY");
  const adminEmail = readEnv("E2E_ADMIN_EMAIL");
  const adminPassword = readEnv("E2E_ADMIN_PASSWORD");
  const userEmail = readEnv("E2E_USER_EMAIL");
  const userPassword = readEnv("E2E_USER_PASSWORD");

  const missing: string[] = [];
  if (!appUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!testUrl) missing.push("SUPABASE_TEST_URL");
  if (!serviceRoleKey) missing.push("SUPABASE_TEST_SERVICE_ROLE_KEY");
  if (!adminEmail) missing.push("E2E_ADMIN_EMAIL");
  if (!adminPassword) missing.push("E2E_ADMIN_PASSWORD");
  if (!userEmail) missing.push("E2E_USER_EMAIL");
  if (!userPassword) missing.push("E2E_USER_PASSWORD");

  if (missing.length > 0) {
    throw new E2EEnvironmentError(
      `Thiếu biến môi trường cho E2E: ${missing.join(", ")}. ` +
        "Điền các biến này trong .env.local (Supabase test project + tài khoản E2E) rồi chạy lại.",
    );
  }

  // Biến app Next.js cần để chạy đúng luồng đặt hàng khi E2E (chỉ kiểm tra hiện diện, không in giá trị).
  const missingAppVars: string[] = [];
  if (!readEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")) {
    missingAppVars.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }
  if (!readEnv("SUPABASE_SERVICE_ROLE_KEY")) missingAppVars.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!readEnv("ORDER_ACCESS_SECRET")) missingAppVars.push("ORDER_ACCESS_SECRET");
  if (missingAppVars.length > 0) {
    throw new E2EEnvironmentError(
      `Thiếu biến môi trường app cần cho E2E: ${missingAppVars.join(", ")}. ` +
        "Điền trong .env.local rồi chạy lại.",
    );
  }

  const testRef = getProjectRef(testUrl);
  if (!testRef) {
    throw new E2EEnvironmentError("SUPABASE_TEST_URL không phải URL Supabase hợp lệ.");
  }

  const appRef = getProjectRef(appUrl);
  if (!appRef) {
    throw new E2EEnvironmentError("NEXT_PUBLIC_SUPABASE_URL không phải URL Supabase hợp lệ.");
  }

  if (testRef === HOSTED_PROJECT_REF || appRef === HOSTED_PROJECT_REF) {
    const source =
      testRef === HOSTED_PROJECT_REF && appRef === HOSTED_PROJECT_REF
        ? "SUPABASE_TEST_URL và NEXT_PUBLIC_SUPABASE_URL"
        : testRef === HOSTED_PROJECT_REF
          ? "SUPABASE_TEST_URL"
          : "NEXT_PUBLIC_SUPABASE_URL";
    throw new E2EEnvironmentError(
      `Dừng E2E: phát hiện project ref hosted production "${HOSTED_PROJECT_REF}" trong ${source}. ` +
        "E2E chỉ được chạy trên Supabase test project (D-031).",
    );
  }

  if (testRef !== EXPECTED_TEST_PROJECT_REF) {
    throw new E2EEnvironmentError(
      `Dừng E2E: SUPABASE_TEST_URL phải trỏ tới Supabase test project (ref "${EXPECTED_TEST_PROJECT_REF}"), ` +
        `nhưng ref hiện tại là "${testRef}".`,
    );
  }

  if (appRef !== testRef) {
    throw new E2EEnvironmentError(
      `Dừng E2E trước khi chạm dữ liệu: NEXT_PUBLIC_SUPABASE_URL đang trỏ tới ref "${appRef}", ` +
        `không khớp Supabase test project ref "${testRef}" của SUPABASE_TEST_URL. ` +
        "Cấu hình app Next.js dùng Supabase test project khi chạy E2E (D-031).",
    );
  }

  return {
    appUrl,
    testUrl,
    serviceRoleKey,
    adminEmail,
    adminPassword,
    userEmail,
    userPassword,
  };
}

/** Service role client CHỈ dùng trong test runner (Node), không bao giờ gửi ra browser. */
export function createE2EServiceClient(env: E2EEnv): E2EServiceClient {
  return createClient<Database>(env.testUrl, env.serviceRoleKey, AUTH_OPTIONS);
}

/** ID ngắn, an toàn cho email/slug dữ liệu test. */
export function newE2EId(): string {
  return randomUUID().replace(/-/g, "").slice(0, 10);
}
