import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

const distDir = path.join(process.cwd(), "dist");
const serverFile = path.join(distDir, "server.cjs");

// Cek apakah file build dist/server.cjs sudah ada
if (!fs.existsSync(serverFile)) {
  console.log("==================================================");
  console.log("[Bootstrap] Folder 'dist' atau 'dist/server.cjs' belum ada.");
  console.log("[Bootstrap] Menjalankan build otomatis untuk Pterodactyl...");
  console.log("==================================================");

  // Batasi heap agar vite/esbuild tidak kehabisan RAM di container 512MB
  const buildEnv = {
    ...process.env,
    NODE_OPTIONS: [process.env.NODE_OPTIONS, "--max-old-space-size=384"]
      .filter(Boolean)
      .join(" "),
  };

  try {
    console.log("[Bootstrap] Menjalankan build dengan npm...");
    const npmRes = spawnSync("npm", ["run", "build"], {
      stdio: "inherit",
      shell: true,
      env: buildEnv,
    });
    if (npmRes.status === 0) {
      console.log("[Bootstrap] Build dengan npm berhasil!");
    } else {
      console.error(`[Bootstrap] npm run build gagal dengan kode keluar ${npmRes.status}.`);
    }
  } catch (err) {
    console.error("[Bootstrap] npm gagal dijalankan:", err.message);
  }

  // Verifikasi akhir apakah file target benar-benar terbentuk
  if (!fs.existsSync(serverFile)) {
    console.error("==================================================");
    console.error("[Bootstrap] ERROR FATAL: Build gagal menghasilkan 'dist/server.cjs'!");
    console.error("[Bootstrap] Periksa log error di atas dan pastikan semua dependencies terinstall.");
    console.error("==================================================");
    process.exit(1);
  }
}

// Jalankan server yang sudah di-build
console.log("[Bootstrap] Memulai bot dari dist/server.cjs...");
require(serverFile);
