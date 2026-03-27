import fs from "node:fs/promises";
import path from "node:path";
import { appCfg } from "../config/env.js";
import { TranslateRow, TranslateTask, UserEntry } from "../models/index.js";
import { readUploadText, writeExportSheet } from "./fileSrv.js";
import { batchTranslate } from "./translateSrv.js";
import { makeHttpError } from "../utils/httpError.js";

function packTaskRow(taskRow) {
  return {
    id: taskRow.id,
    fileName: taskRow.fileName,
    sourceLang: taskRow.sourceLang,
    targetLang: taskRow.targetLang,
    rowCount: taskRow.rowCount,
    statusText: taskRow.statusText,
    exportName: taskRow.exportName,
    createdAt: taskRow.createdAt,
    creatorName: taskRow.creator?.displayName || ""
  };
}

export async function createTranslateTask(file, sourceLang, targetLang, userId) {
  const lines = await readUploadText(file.path, file.originalname);
  if (lines.length === 0) {
    throw makeHttpError(400, "文件中没有可翻译内容");
  }

  const taskRow = await TranslateTask.create({
    fileName: file.originalname,
    sourceLang,
    targetLang,
    rowCount: lines.length,
    statusText: "running",
    creatorId: userId
  });

  try {
    const doneRows = await batchTranslate(lines, sourceLang, targetLang, appCfg.translateUrl);
    await TranslateRow.bulkCreate(
      doneRows.map((item) => ({
        taskId: taskRow.id,
        seqNo: item.seqNo,
        originalText: item.originalText,
        translatedText: item.translatedText,
        textField: item.textField
      }))
    );

    const exportName = await writeExportSheet(taskRow, doneRows, appCfg.exportDir);
    await taskRow.update({
      statusText: "done",
      exportName
    });

    return getTaskDetail(taskRow.id, userId);
  } catch (err) {
    await taskRow.update({
      statusText: "failed"
    });
    throw err;
  } finally {
    await fs.unlink(file.path).catch(() => null);
  }
}

export async function getTaskList(userId) {
  const rows = await TranslateTask.findAll({
    where: { creatorId: userId },
    include: [
      {
        model: UserEntry,
        as: "creator",
        attributes: ["displayName"]
      }
    ],
    order: [["createdAt", "DESC"]]
  });

  return rows.map(packTaskRow);
}

export async function getTaskDetail(taskId, userId) {
  const row = await TranslateTask.findOne({
    where: { id: taskId, creatorId: userId },
    include: [
      {
        model: TranslateRow,
        as: "rows",
        order: [["seqNo", "ASC"]]
      },
      {
        model: UserEntry,
        as: "creator",
        attributes: ["displayName"]
      }
    ]
  });

  if (!row) {
    throw makeHttpError(404, "翻译记录不存在");
  }

  return {
    ...packTaskRow(row),
    rows: row.rows
      .slice()
      .sort((a, b) => a.seqNo - b.seqNo)
      .map((item) => ({
        id: item.id,
        seqNo: item.seqNo,
        textField: item.textField,
        originalText: item.originalText,
        translatedText: item.translatedText
      }))
  };
}

export async function removeTask(taskId, userId) {
  const row = await TranslateTask.findOne({
    where: { id: taskId, creatorId: userId }
  });

  if (!row) {
    throw makeHttpError(404, "要删除的记录不存在");
  }

  if (row.exportName) {
    const exportPath = path.join(appCfg.exportDir, row.exportName);
    await fs.unlink(exportPath).catch(() => null);
  }

  await row.destroy();
}

export async function getExportFile(name, userId) {
  const safeName = path.basename(name);
  const row = await TranslateTask.findOne({
    where: {
      exportName: safeName,
      creatorId: userId
    }
  });

  if (!row) {
    throw makeHttpError(404, "导出文件不存在");
  }

  return path.join(appCfg.exportDir, safeName);
}
