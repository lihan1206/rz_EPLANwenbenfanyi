import jwt from "jsonwebtoken";
import { appCfg } from "../config/env.js";

export function signToken(payload) {
  return jwt.sign(payload, appCfg.jwtSecret, {
    expiresIn: "12h"
  });
}

