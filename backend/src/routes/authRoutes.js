import { Router } from "express";
import { asyncWrap } from "../utils/asyncWrap.js";
import { loginCtrl, meCtrl } from "../controllers/authCtrl.js";
import { authGuard } from "../middleware/authGuard.js";

export const authRoutes = Router();

authRoutes.post("/login", asyncWrap(loginCtrl));
authRoutes.get("/me", authGuard, asyncWrap(meCtrl));

