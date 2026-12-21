import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./worker/index.js" with { type: "cf-worker" };

export default defineConfig({
  accountId: "90c67c01376ba41cb059c6fa7cb9d70e",
  worker: {
    name: "kts-time-attendance",
    entrypoint,
    compatibilityDate: "2026-12-21",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: true,
    previewUrls: true,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*", "/downloads/*"],
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    env: {
      DB: bindings.d1({
        name: "kts-license-db",
        id: "95397814-cee0-4e09-a0a8-490387ffdb15",
      }),
      BANK_ID: bindings.text("MB"),
      BANK_ACCOUNT_NO: bindings.text("0987654321"),
      BANK_ACCOUNT_NAME: bindings.text("NGUYEN HUYNH ANH"),
      ADMIN_USERNAME: bindings.text("admin"),
      MASTER_SECRET: bindings.secret(),
      JWT_SECRET: bindings.secret(),
      ADMIN_PASSWORD: bindings.secret(),
      TELEGRAM_BOT_TOKEN: bindings.secret(),
      TELEGRAM_CHAT_ID: bindings.secret(),
      DISCORD_WEBHOOK_URL: bindings.secret(),
    },
  },
});
