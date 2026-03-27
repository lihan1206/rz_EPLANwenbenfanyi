import { Router } from "express";
import { authGuard } from "../middleware/authGuard.js";
import { asyncWrap } from "../utils/asyncWrap.js";
import {
  assetCtrl,
  createAssetCtrl,
  createGlossaryCtrl,
  createNoticeCtrl,
  deleteAssetCtrl,
  deleteGlossaryCtrl,
  deleteNoticeCtrl,
  glossaryCtrl,
  noticeCtrl,
  overviewCtrl,
  updateAssetCtrl,
  updateGlossaryCtrl,
  updateNoticeCtrl
} from "../controllers/consoleCtrl.js";

export const consoleRoutes = Router();

consoleRoutes.use(authGuard);
consoleRoutes.get("/overview", asyncWrap(overviewCtrl));
consoleRoutes.get("/glossary", asyncWrap(glossaryCtrl));
consoleRoutes.post("/glossary", asyncWrap(createGlossaryCtrl));
consoleRoutes.put("/glossary/:id", asyncWrap(updateGlossaryCtrl));
consoleRoutes.delete("/glossary/:id", asyncWrap(deleteGlossaryCtrl));
consoleRoutes.get("/assets", asyncWrap(assetCtrl));
consoleRoutes.post("/assets", asyncWrap(createAssetCtrl));
consoleRoutes.put("/assets/:id", asyncWrap(updateAssetCtrl));
consoleRoutes.delete("/assets/:id", asyncWrap(deleteAssetCtrl));
consoleRoutes.get("/notices", asyncWrap(noticeCtrl));
consoleRoutes.post("/notices", asyncWrap(createNoticeCtrl));
consoleRoutes.put("/notices/:id", asyncWrap(updateNoticeCtrl));
consoleRoutes.delete("/notices/:id", asyncWrap(deleteNoticeCtrl));
