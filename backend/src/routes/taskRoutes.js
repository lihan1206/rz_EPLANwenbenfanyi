import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { appCfg } from "../config/env.js";
import { authGuard } from "../middleware/authGuard.js";
import { asyncWrap } from "../utils/asyncWrap.js";
import { createTaskCtrl, deleteTaskCtrl, taskDetailCtrl, taskListCtrl } from "../controllers/taskCtrl.js";

const uploadBox = multer({
  dest: appCfg.uploadDir,
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if ([".txt", ".csv"].includes(ext)) {
      cb(null, true);
      return;
    }

    cb(new Error("仅支持上传 TXT 或 CSV 文件"));
  }
});

export const taskRoutes = Router();

taskRoutes.use(authGuard);
taskRoutes.get("/", asyncWrap(taskListCtrl));
taskRoutes.get("/:id", asyncWrap(taskDetailCtrl));
taskRoutes.post("/upload", uploadBox.single("file"), asyncWrap(createTaskCtrl));
taskRoutes.delete("/:id", asyncWrap(deleteTaskCtrl));

