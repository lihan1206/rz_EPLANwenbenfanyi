import jwt from "jsonwebtoken";
import { appCfg } from "../config/env.js";
import { makeHttpError } from "../utils/httpError.js";

export function authGuard(req, res, next) {
  const authText = req.headers.authorization || "";
  const token = authText.startsWith("Bearer ") ? authText.slice(7) : "";

  if (!token) {
    return next(makeHttpError(401, "登录状态已失效，请重新登录"));
  }

  try {
    req.user = jwt.verify(token, appCfg.jwtSecret);
    next();
  } catch (err) {
    next(makeHttpError(401, "登录凭证校验失败"));
  }
}
