import { createContext, useEffect, useMemo, useState } from "react";
import { message } from "antd";
import { http } from "../api/http.js";

export const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState(null);
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    const oldToken = localStorage.getItem("eplan_token") || "";
    const oldProfile = localStorage.getItem("eplan_profile");

    setToken(oldToken);
    setProfile(oldProfile ? JSON.parse(oldProfile) : null);
    setTokenReady(true);
  }, []);

  async function login(formData) {
    const { data } = await http.post("/auth/login", formData);
    localStorage.setItem("eplan_token", data.token);
    localStorage.setItem("eplan_profile", JSON.stringify(data.profile));
    setToken(data.token);
    setProfile(data.profile);
  }

  function logout() {
    localStorage.removeItem("eplan_token");
    localStorage.removeItem("eplan_profile");
    setToken("");
    setProfile(null);
    message.success("已退出登录");
  }

  const ctxValue = useMemo(
    () => ({
      token,
      profile,
      tokenReady,
      login,
      logout
    }),
    [token, profile, tokenReady]
  );

  return <AuthCtx.Provider value={ctxValue}>{children}</AuthCtx.Provider>;
}

