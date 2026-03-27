import { makeHttpError } from "../utils/httpError.js";

export async function batchTranslate(lines, sourceLang, targetLang, translateUrl) {
  const result = [];

  for (const row of lines) {
    const resp = await fetch(translateUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        q: row.originalText,
        source: sourceLang,
        target: targetLang,
        format: "text"
      })
    });

    if (!resp.ok) {
      throw makeHttpError(502, "翻译服务暂时不可用，请稍后重试");
    }

    const data = await resp.json();
    result.push({
      ...row,
      translatedText: data.translatedText || ""
    });
  }

  return result;
}

