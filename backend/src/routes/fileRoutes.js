import path from "node:path";
import { Router } from "express";
import { authGuard } from "../middleware/authGuard.js";
import { asyncWrap } from "../utils/asyncWrap.js";
import { getExportFile } from "../services/taskSrv.js";

export const fileRoutes = Router();

fileRoutes.use(authGuard);

fileRoutes.get(
  "/exports/:name",
  asyncWrap(async (req, res) => {
    const targetPath = await getExportFile(req.params.name, req.user.id);
    res.download(targetPath, path.basename(targetPath));
  })
);
