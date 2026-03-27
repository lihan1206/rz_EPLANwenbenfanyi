import { useState } from "react";
import { Button, Card, Form, Input, message } from "antd";
import { Navigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth.js";

const loginSchema = z.object({
  userName: z.string().min(1, "请输入用户名"),
  password: z.string().min(1, "请输入密码")
});

export function LoginPage() {
  const { token, login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formVal, setFormVal] = useState({
    userName: "admin",
    password: "123456"
  });

  if (token) {
    return <Navigate to="/" replace />;
  }

  async function onLogin() {
    const check = loginSchema.safeParse(formVal);
    if (!check.success) {
      message.warning(check.error.issues[0]?.message || "请填写完整");
      return;
    }

    setSubmitting(true);
    try {
      await login(formVal);
      message.success("登录成功");
    } catch (err) {
      message.error(err.response?.data?.message || "登录失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <Card className="login-card" bordered={false}>
        <h1 className="login-title">EPLAN文本自动翻译软件</h1>
        <Form layout="vertical" size="large">
          <Form.Item label="用户名">
            <Input
              value={formVal.userName}
              onChange={(ev) => setFormVal((old) => ({ ...old, userName: ev.target.value }))}
            />
          </Form.Item>
          <Form.Item label="密码">
            <Input.Password
              value={formVal.password}
              onChange={(ev) => setFormVal((old) => ({ ...old, password: ev.target.value }))}
              onPressEnter={onLogin}
            />
          </Form.Item>
          <Button type="primary" block loading={submitting} onClick={onLogin}>
            登录
          </Button>
        </Form>
      </Card>
    </main>
  );
}

