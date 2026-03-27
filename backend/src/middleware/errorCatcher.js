import { bizLogger } from "../logger/index.js";

export function errorCatcher(err, req, res, next) {
  const code = err.status || 500;

  bizLogger.error({
    msg: "请求处理失败",
    path: req.originalUrl,
    method: req.method,
    code,
    detail: err.message
  });

  res.status(code).json({
    message: err.message || "服务暂时不可用，请稍后再试"
  });
}

