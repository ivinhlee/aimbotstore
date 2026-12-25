import { expect, type Page } from "@playwright/test";
import {
  createE2EServiceClient,
  requireE2EEnv,
  type E2EEnv,
  type E2EServiceClient,
} from "./env";

export type E2ERole = "admin" | "user";

export type E2EAccountSpec = {
  role: E2ERole;
  email: string;
  password: string;
  profileRole: "admin" | "customer";
  fullName: string;
};

export type EnsuredAccount = {
  id: string;
  email: string;
  role: E2ERole;
};

type AdminUserSummary = {
  id: string;
  email?: string | null;
  emailConfirmed: boolean;
  fullName: string | null;
};

function profileFullName(user: { user_metadata?: unknown }): string | null {
  const metadata = user.user_metadata;
  if (typeof metadata !== "object" || metadata === null) return null;
  const fullName = (metadata as Record<string, unknown>).full_name;
  return typeof fullName === "string" ? fullName : null;
}

function accountFromEnv(env: E2EEnv, role: E2ERole): E2EAccountSpec {
  if (role === "admin") {
    return {
      role,
      email: env.adminEmail,
      password: env.adminPassword,
      profileRole: "admin",
      fullName: "Aimbot E2E Admin",
    };
  }

  return {
    role,
    email: env.userEmail,
    password: env.userPassword,
    profileRole: "customer",
    fullName: "Aimbot E2E User",
  };
}

export function getAccountSpec(role: E2ERole): E2EAccountSpec {
  const env = requireE2EEnv();
  return accountFromEnv(env, role);
}

async function findUserByEmail(
  service: E2EServiceClient,
  email: string,
): Promise<AdminUserSummary | null> {
  const normalized = email.trim().toLowerCase();
  const perPage = 1000;

  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`Không thể liệt kê tài khoản E2E: ${error.message}`);
    }

    const match = data.users.find(
      (user) => (user.email ?? "").trim().toLowerCase() === normalized,
    );
    if (match) {
      return {
        id: match.id,
        email: match.email ?? null,
        emailConfirmed: Boolean(match.email_confirmed_at),
        fullName: profileFullName(match),
      };
    }

    if (data.users.length < perPage) break;
    if (typeof data.lastPage === "number" && page >= data.lastPage) break;
  }

  return null;
}

/**
 * Đảm bảo tài khoản E2E tồn tại, đã xác nhận email, đúng role trong `profiles`.
 * Idempotent — dùng service role trên test project; không bao giờ xoá tài khoản E2E.
 *
 * KHÔNG cập nhật `password` khi user đã tồn tại: nhiều worker chạy song song
 * (`fullyParallel`) cùng login tài khoản admin; PATCH password đồng thời với
 * `signInWithPassword` làm Supabase trả `invalid_credentials` ngẫu nhiên.
 * Mật khẩu chỉ được đồng bộ tuần tự ở nhánh retry của `loginAs` khi login lỗi.
 */
async function ensureAccountWithSpec(
  service: E2EServiceClient,
  account: E2EAccountSpec,
): Promise<EnsuredAccount> {
  let user = await findUserByEmail(service, account.email);
  let created = false;

  if (!user) {
    const { data, error } = await service.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: { full_name: account.fullName },
    });

    if (error) {
      // Hai worker chạy song song có thể cùng tạo tài khoản; tìm lại trước khi báo lỗi.
      user = await findUserByEmail(service, account.email);
      if (!user) {
        throw new Error(`Không thể tạo tài khoản E2E ${account.role}: ${error.message}`);
      }
    } else if (data.user) {
      user = {
        id: data.user.id,
        email: data.user.email ?? account.email,
        emailConfirmed: true,
        fullName: account.fullName,
      };
      created = true;
    }
  }

  if (!user) {
    throw new Error(`Không xác định được tài khoản E2E ${account.role} sau khi tạo.`);
  }

  // User cũ chỉ cập nhật khi còn thiếu email_confirm/metadata — không đụng password.
  if (!created && (!user.emailConfirmed || user.fullName !== account.fullName)) {
    const { error: updateError } = await service.auth.admin.updateUserById(user.id, {
      email_confirm: true,
      user_metadata: { full_name: account.fullName },
    });
    if (updateError) {
      throw new Error(
        `Không thể đồng bộ tài khoản E2E ${account.role}: ${updateError.message}`,
      );
    }
  }

  // Trigger handle_new_user tạo profile khi tạo auth user; chỉ ghi khi thiếu/lệch.
  const { data: profile, error: profileReadError } = await service
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileReadError) {
    throw new Error(
      `Không thể đọc profile E2E ${account.role}: ${profileReadError.message}`,
    );
  }
  const profileMatches =
    profile !== null &&
    profile.full_name === account.fullName &&
    profile.role === account.profileRole;

  if (!profileMatches) {
    const { data: updatedProfile, error: profileUpdateError } = await service
      .from("profiles")
      .update({ full_name: account.fullName, role: account.profileRole })
      .eq("id", user.id)
      .select("id")
      .maybeSingle();
    if (profileUpdateError) {
      throw new Error(
        `Không thể đồng bộ profile E2E ${account.role}: ${profileUpdateError.message}`,
      );
    }
    if (!updatedProfile) {
      // Trigger handle_new_user tạo profile, nhưng nếu profile chưa kịp có (hoặc 2 worker
      // cùng insert) thì upsert theo id để tránh lỗi trùng PK 23505.
      const { error: profileUpsertError } = await service.from("profiles").upsert(
        {
          id: user.id,
          full_name: account.fullName,
          role: account.profileRole,
        },
        { onConflict: "id" },
      );
      if (profileUpsertError) {
        throw new Error(
          `Không thể tạo profile E2E ${account.role}: ${profileUpsertError.message}`,
        );
      }
    }
  }

  return { id: user.id, email: account.email, role: account.role };
}

/**
 * Đồng bộ mật khẩu/xác nhận email cho tài khoản E2E đã tồn tại. Chỉ gọi tuần tự
 * trong cùng worker ở nhánh retry của `loginAs` (khi login lỗi credentials).
 */
async function syncAccountPassword(
  service: E2EServiceClient,
  userId: string,
  account: E2EAccountSpec,
): Promise<void> {
  const { error } = await service.auth.admin.updateUserById(userId, {
    password: account.password,
    email_confirm: true,
    user_metadata: { full_name: account.fullName },
  });
  if (error) {
    throw new Error(
      `Không thể đồng bộ mật khẩu tài khoản E2E ${account.role}: ${error.message}`,
    );
  }
}

export async function ensureE2EAccount(role: E2ERole): Promise<EnsuredAccount> {
  const env = requireE2EEnv();
  const service = createE2EServiceClient(env);
  return ensureAccountWithSpec(service, accountFromEnv(env, role));
}

type LoginAttemptOutcome =
  | { kind: "navigated" }
  | { kind: "alert"; text: string }
  | { kind: "timeout" };

const CREDENTIAL_ALERT_PATTERN =
  /Email hoặc mật khẩu không đúng|Vui lòng xác nhận email trước khi đăng nhập/;

async function attemptLogin(
  page: Page,
  account: E2EAccountSpec,
  next: string | undefined,
): Promise<LoginAttemptOutcome> {
  const loginUrl = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  await page.goto(loginUrl);

  if (new URL(page.url()).pathname !== "/login") {
    return { kind: "navigated" };
  }

  await page.locator("#login-email").fill(account.email);
  await page.locator("#login-password").fill(account.password);

  const submit = page.getByRole("button", { name: /^ĐĂNG NHẬP$/i });
  await expect(submit).toBeEnabled();
  await submit.click();

  // Chờ hoặc điều hướng rời /login hoặc alert lỗi trong form hiện ra để báo lỗi rõ ràng.
  // Scope trong form: tránh khớp `#__next-route-announcer__` (role="alert") của Next App Router.
  const formAlert = page.locator('form [role="alert"]').first();
  const outcome = await Promise.race([
    page
      .waitForURL((url) => url.pathname !== "/login", { timeout: 20_000 })
      .then(() => "navigated" as const),
    formAlert
      .waitFor({ state: "visible", timeout: 20_000 })
      .then(() => "alert" as const),
  ]).catch(() => "timeout" as const);

  if (outcome === "alert") {
    return { kind: "alert", text: (await formAlert.innerText()).trim() };
  }
  if (outcome === "timeout") {
    return { kind: "timeout" };
  }
  return { kind: "navigated" };
}

/**
 * Đảm bảo tài khoản E2E tồn tại (service role, idempotent) rồi đăng nhập qua UI `/login`.
 * Sau khi đăng nhập, chờ điều hướng rời `/login` tới `next` (mặc định `/account`).
 * Nếu login lỗi credentials (password env khác tài khoản hiện có / email chưa confirm),
 * đồng bộ lại mật khẩu đúng 1 lần rồi thử lại đúng 1 lần.
 */
export async function loginAs(
  page: Page,
  role: E2ERole,
  options: { next?: string } = {},
): Promise<void> {
  const env = requireE2EEnv();
  const account = accountFromEnv(env, role);
  const service = createE2EServiceClient(env);
  const ensured = await ensureAccountWithSpec(service, account);

  const targetPath = options.next
    ? new URL(options.next, "http://e2e.local").pathname
    : "/account";

  let outcome = await attemptLogin(page, account, options.next);

  if (outcome.kind === "alert" && CREDENTIAL_ALERT_PATTERN.test(outcome.text)) {
    await syncAccountPassword(service, ensured.id, account);
    outcome = await attemptLogin(page, account, options.next);
  }

  if (outcome.kind === "alert") {
    throw new Error(`Đăng nhập E2E với vai trò ${role} thất bại: ${outcome.text}`);
  }
  if (outcome.kind === "timeout") {
    throw new Error(
      `Đăng nhập E2E với vai trò ${role} không chuyển trang sau 20 giây (kiểm tra NEXT_PUBLIC_SUPABASE_* trỏ test project).`,
    );
  }

  if (new URL(page.url()).pathname !== targetPath) {
    await page.goto(options.next ?? "/account");
  }

  await expect(page).toHaveURL((url) => url.pathname === targetPath);
}
