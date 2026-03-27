import bcrypt from "bcryptjs";
import { UserEntry } from "../models/index.js";
import { makeHttpError } from "../utils/httpError.js";
import { signToken } from "./tokenSrv.js";

export async function loginByPassword(userName, password) {
  const userRow = await UserEntry.findOne({ where: { userName } });

  if (!userRow) {
    throw makeHttpError(401, "用户名或密码不正确");
  }

  const ok = await bcrypt.compare(password, userRow.passwordHash);
  if (!ok) {
    throw makeHttpError(401, "用户名或密码不正确");
  }

  const token = signToken({
    id: userRow.id,
    userName: userRow.userName,
    displayName: userRow.displayName,
    roleTag: userRow.roleTag
  });

  return {
    token,
    profile: {
      id: userRow.id,
      userName: userRow.userName,
      displayName: userRow.displayName,
      roleTag: userRow.roleTag
    }
  };
}

