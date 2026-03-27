import { sequelize } from "../config/db.js";
import { initUserEntry } from "./userEntry.js";
import { initTranslateTask } from "./translateTask.js";
import { initTranslateRow } from "./translateRow.js";
import { initGlossaryEntry } from "./glossaryEntry.js";
import { initFileAsset } from "./fileAsset.js";
import { initSystemNotice } from "./systemNotice.js";

export const UserEntry = initUserEntry(sequelize);
export const TranslateTask = initTranslateTask(sequelize);
export const TranslateRow = initTranslateRow(sequelize);
export const GlossaryEntry = initGlossaryEntry(sequelize);
export const FileAsset = initFileAsset(sequelize);
export const SystemNotice = initSystemNotice(sequelize);

UserEntry.hasMany(TranslateTask, {
  foreignKey: "creatorId",
  as: "tasks"
});

TranslateTask.belongsTo(UserEntry, {
  foreignKey: "creatorId",
  as: "creator"
});

TranslateTask.hasMany(TranslateRow, {
  foreignKey: "taskId",
  as: "rows",
  onDelete: "CASCADE"
});

TranslateRow.belongsTo(TranslateTask, {
  foreignKey: "taskId",
  as: "task"
});

export async function syncSchema() {
  await sequelize.sync();
}
