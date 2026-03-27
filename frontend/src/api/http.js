import axios from "axios";

const http = axios.create({
  baseURL: "/api",
  timeout: 180000
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("eplan_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export { http };

