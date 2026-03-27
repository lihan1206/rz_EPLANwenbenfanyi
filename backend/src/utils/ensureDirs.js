import fs from "node:fs/promises";
import { appCfg } from "../config/env.js";

export async function ensureWorkDirs() {
  await fs.mkdir(appCfg.uploadDir, { recursive: true });
  await fs.mkdir(appCfg.exportDir, { recursive: true });
}

