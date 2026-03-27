import { z } from "zod";
import { loginByPassword } from "../services/authSrv.js";

const loginSchema = z.object({
  userName: z.string().min(1, "请输入用户名"),
  password: z.string().min(1, "请输入密码")
});

export async function loginCtrl(req, res) {
  const data = loginSchema.parse(req.body);
  const loginResult = await loginByPassword(data.userName, data.password);
  res.json(loginResult);
}

export async function meCtrl(req, res) {
  res.json({
    profile: req.user
  });
}

