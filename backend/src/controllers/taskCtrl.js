import { z } from "zod";
import { createTranslateTask, getTaskDetail, getTaskList, removeTask } from "../services/taskSrv.js";
import { makeHttpError } from "../utils/httpError.js";

const uploadSchema = z.object({
  sourceLang: z.string().min(2, "请选择源语言"),
  targetLang: z.string().min(2, "请选择目标语言")
});

export async function createTaskCtrl(req, res) {
  if (!req.file) {
    throw makeHttpError(400, "请先上传翻译文件");
  }

  const args = uploadSchema.parse(req.body);
  const result = await createTranslateTask(req.file, args.sourceLang, args.targetLang, req.user.id);
  res.status(201).json(result);
}

export async function taskListCtrl(req, res) {
  const list = await getTaskList(req.user.id);
  res.json(list);
}

export async function taskDetailCtrl(req, res) {
  const one = await getTaskDetail(req.params.id, req.user.id);
  res.json(one);
}

export async function deleteTaskCtrl(req, res) {
  await removeTask(req.params.id, req.user.id);
  res.status(204).send();
}
