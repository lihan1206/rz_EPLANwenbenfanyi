import { FileAsset, GlossaryEntry, SystemNotice, TranslateTask, UserEntry } from "../models/index.js";
import { makeHttpError } from "../utils/httpError.js";

function mapTaskCard(item) {
  return {
    id: item.id,
    fileName: item.fileName,
    sourceLang: item.sourceLang,
    targetLang: item.targetLang,
    rowCount: item.rowCount,
    statusText: item.statusText,
    exportName: item.exportName,
    createdAt: item.createdAt,
    creatorName: item.creator?.displayName || ""
  };
}

export async function getOverviewData(userId) {
  const [taskTotal, glossaryTotal, assetTotal, noticeTotal] = await Promise.all([
    TranslateTask.count({ where: { creatorId: userId } }),
    GlossaryEntry.count(),
    FileAsset.count(),
    SystemNotice.count()
  ]);

  const doneTotal = await TranslateTask.count({
    where: {
      creatorId: userId,
      statusText: "done"
    }
  });

  const recentTasks = await TranslateTask.findAll({
    where: { creatorId: userId },
    include: [
      {
        model: UserEntry,
        as: "creator",
        attributes: ["displayName"]
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: 5
  });

  const noticeRows = await SystemNotice.findAll({
    where: { publishStatus: "已发布" },
    order: [["publishAt", "DESC"]],
    limit: 4
  });

  const assetRows = await FileAsset.findAll({
    order: [["updatedAt", "DESC"]],
    limit: 4
  });

  const glossaryRows = await GlossaryEntry.findAll({
    order: [["updatedAt", "DESC"]],
    limit: 5
  });

  return {
    stats: {
      taskTotal,
      doneTotal,
      glossaryTotal,
      assetTotal,
      noticeTotal
    },
    recentTasks: recentTasks.map(mapTaskCard),
    recentNotices: noticeRows,
    latestAssets: assetRows,
    hotTerms: glossaryRows
  };
}

export async function getGlossaryList() {
  return GlossaryEntry.findAll({
    order: [["categoryName", "ASC"], ["updatedAt", "DESC"]]
  });
}

export async function createGlossaryItem(payload) {
  return GlossaryEntry.create(payload);
}

export async function updateGlossaryItem(id, payload) {
  const row = await GlossaryEntry.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "术语条目不存在");
  }

  await row.update(payload);
  return row;
}

export async function removeGlossaryItem(id) {
  const row = await GlossaryEntry.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "要删除的术语不存在");
  }

  await row.destroy();
}

export async function getAssetList() {
  return FileAsset.findAll({
    order: [["updatedAt", "DESC"]]
  });
}

export async function createAssetItem(payload) {
  return FileAsset.create(payload);
}

export async function updateAssetItem(id, payload) {
  const row = await FileAsset.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "文件记录不存在");
  }

  await row.update(payload);
  return row;
}

export async function removeAssetItem(id) {
  const row = await FileAsset.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "要删除的文件记录不存在");
  }

  await row.destroy();
}

export async function getNoticeList() {
  return SystemNotice.findAll({
    order: [["publishAt", "DESC"]]
  });
}

export async function createNoticeItem(payload) {
  return SystemNotice.create(payload);
}

export async function updateNoticeItem(id, payload) {
  const row = await SystemNotice.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "公告不存在");
  }

  await row.update(payload);
  return row;
}

export async function removeNoticeItem(id) {
  const row = await SystemNotice.findByPk(id);
  if (!row) {
    throw makeHttpError(404, "要删除的公告不存在");
  }

  await row.destroy();
}
