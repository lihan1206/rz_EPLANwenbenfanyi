import { z } from "zod";
import {
  createAssetItem,
  createGlossaryItem,
  createNoticeItem,
  getAssetList,
  getGlossaryList,
  getNoticeList,
  getOverviewData,
  removeAssetItem,
  removeGlossaryItem,
  removeNoticeItem,
  updateAssetItem,
  updateGlossaryItem,
  updateNoticeItem
} from "../services/consoleSrv.js";

const glossarySchema = z.object({
  termZh: z.string().min(1, "请输入中文术语"),
  termEn: z.string().min(1, "请输入英文译法"),
  termDe: z.string().optional().default(""),
  categoryName: z.string().min(1, "请输入分类"),
  usageScene: z.string().min(1, "请输入使用场景"),
  standardNote: z.string().min(1, "请输入标准说明")
});

const assetSchema = z.object({
  assetName: z.string().min(1, "请输入文件名称"),
  fileType: z.string().min(1, "请输入文件类型"),
  bizScene: z.string().min(1, "请输入业务场景"),
  sourceLang: z.string().min(1, "请选择源语言"),
  targetLang: z.string().min(1, "请选择目标语言"),
  statusText: z.string().min(1, "请选择状态"),
  rowCount: z.coerce.number().int().min(0, "条目数不能小于0"),
  remarkText: z.string().min(1, "请输入备注")
});

const noticeSchema = z.object({
  title: z.string().min(1, "请输入公告标题"),
  levelTag: z.string().min(1, "请选择公告级别"),
  publishStatus: z.string().min(1, "请选择发布状态"),
  publisherName: z.string().min(1, "请输入发布人"),
  bodyText: z.string().min(1, "请输入公告内容"),
  publishAt: z.string().min(1, "请选择发布时间")
});

export async function overviewCtrl(req, res) {
  const data = await getOverviewData(req.user.id);
  res.json(data);
}

export async function glossaryCtrl(req, res) {
  const list = await getGlossaryList();
  res.json(list);
}

export async function createGlossaryCtrl(req, res) {
  const data = glossarySchema.parse(req.body);
  const row = await createGlossaryItem(data);
  res.status(201).json(row);
}

export async function updateGlossaryCtrl(req, res) {
  const data = glossarySchema.parse(req.body);
  const row = await updateGlossaryItem(req.params.id, data);
  res.json(row);
}

export async function deleteGlossaryCtrl(req, res) {
  await removeGlossaryItem(req.params.id);
  res.status(204).send();
}

export async function assetCtrl(req, res) {
  const list = await getAssetList();
  res.json(list);
}

export async function createAssetCtrl(req, res) {
  const data = assetSchema.parse(req.body);
  const row = await createAssetItem(data);
  res.status(201).json(row);
}

export async function updateAssetCtrl(req, res) {
  const data = assetSchema.parse(req.body);
  const row = await updateAssetItem(req.params.id, data);
  res.json(row);
}

export async function deleteAssetCtrl(req, res) {
  await removeAssetItem(req.params.id);
  res.status(204).send();
}

export async function noticeCtrl(req, res) {
  const list = await getNoticeList();
  res.json(list);
}

export async function createNoticeCtrl(req, res) {
  const data = noticeSchema.parse(req.body);
  const row = await createNoticeItem({
    ...data,
    publishAt: new Date(data.publishAt)
  });
  res.status(201).json(row);
}

export async function updateNoticeCtrl(req, res) {
  const data = noticeSchema.parse(req.body);
  const row = await updateNoticeItem(req.params.id, {
    ...data,
    publishAt: new Date(data.publishAt)
  });
  res.json(row);
}

export async function deleteNoticeCtrl(req, res) {
  await removeNoticeItem(req.params.id);
  res.status(204).send();
}
