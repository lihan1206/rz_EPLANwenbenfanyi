import express from "express";
import cors from "cors";
import { appCfg } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { consoleRoutes } from "./routes/consoleRoutes.js";
import { fileRoutes } from "./routes/fileRoutes.js";
import { healthRoutes } from "./routes/healthRoutes.js";
import { taskRoutes } from "./routes/taskRoutes.js";
import { errorCatcher } from "./middleware/errorCatcher.js";
import { makeHttpError } from "./utils/httpError.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: appCfg.corsOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/console", consoleRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/files", fileRoutes);

  app.use((req, res, next) => {
    next(makeHttpError(404, "请求地址不存在"));
  });

  app.use(errorCatcher);

  return app;
}
