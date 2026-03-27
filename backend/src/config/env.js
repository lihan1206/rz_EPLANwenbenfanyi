import path from "node:path";
import dotenv from "dotenv";

dotenv.config();

const rootDir = path.resolve(process.cwd(), "src");

export const appCfg = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.APP_PORT || 3100),
  jwtSecret: process.env.JWT_SECRET || "eplan_text_secret_key",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  uploadDir: process.env.UPLOAD_DIR || path.join(rootDir, "storage/uploads"),
  exportDir: process.env.EXPORT_DIR || path.join(rootDir, "storage/exports"),
  translateUrl: process.env.TRANSLATE_API_URL || "http://localhost:5000/translate",
  dbHost: process.env.DB_HOST || "127.0.0.1",
  dbPort: Number(process.env.DB_PORT || 3306),
  dbName: process.env.DB_NAME || "eplan_text",
  dbUser: process.env.DB_USER || "root",
  dbPassword: process.env.DB_PASSWORD || "root"
};

