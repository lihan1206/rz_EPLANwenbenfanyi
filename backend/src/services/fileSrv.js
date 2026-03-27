import fs from "node:fs/promises";
import path from "node:path";
import Papa from "papaparse";
import ExcelJS from "exceljs";
import { makeHttpError } from "../utils/httpError.js";

const fieldHints = ["原文", "text", "label", "comment", "content", "说明", "注释"];

function hasHardCsvError(errors) {
  return errors.some((item) => item.code !== "UndetectableDelimiter");
}

function pickTextColumn(headers) {
  const safeHead = headers.filter(Boolean);
  const found = safeHead.find((item) =>
    fieldHints.some((key) => item.toLowerCase().includes(key.toLowerCase()))
  );

  return found || safeHead[0];
}

export async function readUploadText(filePath, originalName) {
  const extName = path.extname(originalName).toLowerCase();
  const raw = await fs.readFile(filePath, "utf8");

  if (extName === ".txt") {
    return raw
      .split(/\r?\n/)
      .map((line, idx) => ({
        seqNo: idx + 1,
        textField: "文本行",
        originalText: line.trim()
      }))
      .filter((item) => item.originalText);
  }

  if (extName === ".csv") {
    const parsed = Papa.parse(raw, {
      header: true,
      skipEmptyLines: true
    });

    if (!hasHardCsvError(parsed.errors) && (parsed.meta.fields || []).length > 0) {
      const useField = pickTextColumn(parsed.meta.fields || []);
      return parsed.data
        .map((row, idx) => ({
          seqNo: idx + 1,
          textField: useField,
          originalText: String(row[useField] || "").trim()
        }))
        .filter((item) => item.originalText);
    }

    const fallback = Papa.parse(raw, {
      header: false,
      skipEmptyLines: true
    });

    if (hasHardCsvError(fallback.errors)) {
      throw makeHttpError(400, "CSV 文件格式无法识别");
    }

    return fallback.data
      .map((row, idx) => ({
        seqNo: idx,
        textField: "CSV列1",
        originalText: String(row[0] || "").trim()
      }))
      .filter((item) => item.originalText)
      .filter((item) => !["原文", "text", "label", "comment", "内容"].includes(item.originalText.toLowerCase()))
      .map((item, idx) => ({
        ...item,
        seqNo: idx + 1
      }));
  }

  throw makeHttpError(400, "仅支持上传 TXT 或 CSV 文件");
}

export async function writeExportSheet(task, rows, saveDir) {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet("翻译结果");

  sheet.columns = [
    { header: "序号", key: "seqNo", width: 10 },
    { header: "字段", key: "textField", width: 18 },
    { header: "原文", key: "originalText", width: 40 },
    { header: "译文", key: "translatedText", width: 50 }
  ];

  rows.forEach((item) => {
    sheet.addRow({
      seqNo: item.seqNo,
      textField: item.textField || "",
      originalText: item.originalText,
      translatedText: item.translatedText
    });
  });

  const cleanName = task.fileName.replace(/\.[^.]+$/, "");
  const outName = `${cleanName}-${Date.now()}.xlsx`;
  const fullPath = path.join(saveDir, outName);

  await book.xlsx.writeFile(fullPath);
  return outName;
}
