// Wrapper chạy Supabase CLI local với biến môi trường nạp từ `.env.local`.
// Dùng: npm run supabase -- <args>
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const envPath = path.join(projectRoot, ".env.local");

if (existsSync(envPath)) {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Không in nội dung/giá trị env; bỏ qua nếu file không đọc được.
  }
}

const cliEntry = path.join(
  projectRoot,
  "node_modules",
  "supabase",
  "dist",
  "supabase.js",
);

if (!existsSync(cliEntry)) {
  console.error(
    `[supabase] Không tìm thấy Supabase CLI local tại ${cliEntry}. ` +
      "Hãy chạy `npm install` trước.",
  );
  process.exit(1);
}

const child = spawn(process.execPath, [cliEntry, ...process.argv.slice(2)], {
  stdio: "inherit",
  cwd: process.cwd(),
  env: process.env,
});

child.on("error", (error) => {
  console.error(`[supabase] Không thể khởi chạy CLI: ${error.message}`);
  process.exit(1);
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
