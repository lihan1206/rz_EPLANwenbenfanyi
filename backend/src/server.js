import { createApp } from "./app.js";
import { appCfg } from "./config/env.js";
import { bizLogger } from "./logger/index.js";
import { sequelize } from "./config/db.js";
import { syncSchema } from "./models/index.js";
import { bootstrapSeed } from "./seed/bootstrap.js";
import { ensureWorkDirs } from "./utils/ensureDirs.js";

async function waitDbReady(maxTry = 20) {
  for (let idx = 0; idx < maxTry; idx += 1) {
    try {
      await sequelize.authenticate();
      return;
    } catch (err) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  throw new Error("数据库连接失败");
}

async function boot() {
  await ensureWorkDirs();
  await waitDbReady();
  await syncSchema();
  await bootstrapSeed();

  const app = createApp();
  app.listen(appCfg.port, () => {
    bizLogger.info({
      msg: "服务启动完成",
      port: appCfg.port,
      env: appCfg.nodeEnv
    });
  });
}

boot().catch((err) => {
  bizLogger.error({
    msg: "服务启动失败",
    detail: err.message
  });
  process.exit(1);
});

