import bcrypt from "bcryptjs";
import {
  FileAsset,
  GlossaryEntry,
  SystemNotice,
  TranslateRow,
  TranslateTask,
  UserEntry
} from "../models/index.js";

async function ensureTaskWithRows(adminUser, taskData, rowList) {
  const oldTask = await TranslateTask.findOne({
    where: {
      creatorId: adminUser.id,
      fileName: taskData.fileName
    }
  });

  if (oldTask) {
    return oldTask;
  }

  const newTask = await TranslateTask.create({
    ...taskData,
    creatorId: adminUser.id
  });

  await TranslateRow.bulkCreate(
    rowList.map((item) => ({
      ...item,
      taskId: newTask.id
    }))
  );

  return newTask;
}

export async function bootstrapSeed() {
  const hashText = await bcrypt.hash("123456", 10);

  const [adminUser] = await UserEntry.findOrCreate({
    where: { userName: "admin" },
    defaults: {
      passwordHash: hashText,
      displayName: "系统管理员",
      roleTag: "admin"
    }
  });

  await ensureTaskWithRows(
    adminUser,
    {
      fileName: "demo-eplan.csv",
      sourceLang: "zh",
      targetLang: "en",
      rowCount: 3,
      statusText: "done",
      exportName: "seed-demo-eplan.csv"
    },
    [
      {
        seqNo: 1,
        textField: "标签",
        originalText: "主电机启动按钮",
        translatedText: "Main motor start button"
      },
      {
        seqNo: 2,
        textField: "注释",
        originalText: "控制柜内部温度过高时停止运行",
        translatedText: "Stop operation when cabinet temperature is too high"
      },
      {
        seqNo: 3,
        textField: "说明",
        originalText: "端子排接线请参照图纸A3",
        translatedText: "Refer to drawing A3 for terminal block wiring"
      }
    ]
  );

  await ensureTaskWithRows(
    adminUser,
    {
      fileName: "cabinet-layout.csv",
      sourceLang: "zh",
      targetLang: "de",
      rowCount: 4,
      statusText: "done",
      exportName: "cabinet-layout-seed.xlsx"
    },
    [
      {
        seqNo: 1,
        textField: "柜体标识",
        originalText: "低压配电柜一号",
        translatedText: "Niederspannungsschrank Nr. 1"
      },
      {
        seqNo: 2,
        textField: "元件名称",
        originalText: "总电源隔离开关",
        translatedText: "Haupttrennschalter"
      },
      {
        seqNo: 3,
        textField: "安装说明",
        originalText: "接地线需压接铜鼻子后固定",
        translatedText: "Das Erdungskabel muss mit einem Kupferkabelschuh befestigt werden"
      },
      {
        seqNo: 4,
        textField: "维护提示",
        originalText: "检修前请先切断总电源",
        translatedText: "Vor der Wartung bitte die Hauptstromversorgung abschalten"
      }
    ]
  );

  await ensureTaskWithRows(
    adminUser,
    {
      fileName: "terminal-bom.txt",
      sourceLang: "en",
      targetLang: "zh",
      rowCount: 3,
      statusText: "done",
      exportName: "terminal-bom-seed.xlsx"
    },
    [
      {
        seqNo: 1,
        textField: "文本行",
        originalText: "Emergency stop circuit terminal",
        translatedText: "急停回路端子"
      },
      {
        seqNo: 2,
        textField: "文本行",
        originalText: "Motor overload relay output",
        translatedText: "电机过载继电器输出"
      },
      {
        seqNo: 3,
        textField: "文本行",
        originalText: "Field cable shielding clamp",
        translatedText: "现场电缆屏蔽夹"
      }
    ]
  );

  const glossaryCount = await GlossaryEntry.count();
  if (glossaryCount === 0) {
    await GlossaryEntry.bulkCreate([
      {
        termZh: "接触器",
        termEn: "Contactor",
        termDe: "Schuetz",
        categoryName: "元件术语",
        usageScene: "主回路控制",
        standardNote: "涉及电机启停时统一使用该译法"
      },
      {
        termZh: "端子排",
        termEn: "Terminal Block",
        termDe: "Klemmenleiste",
        categoryName: "接线术语",
        usageScene: "柜内接线",
        standardNote: "表格与图纸说明需保持一致"
      },
      {
        termZh: "继电器",
        termEn: "Relay",
        termDe: "Relais",
        categoryName: "元件术语",
        usageScene: "控制回路",
        standardNote: "保护继电器需补充功能限定词"
      },
      {
        termZh: "急停按钮",
        termEn: "Emergency Stop Button",
        termDe: "Not-Halt-Taster",
        categoryName: "安全术语",
        usageScene: "现场面板",
        standardNote: "安全相关文字需优先采用标准术语"
      },
      {
        termZh: "电机保护开关",
        termEn: "Motor Protection Switch",
        termDe: "Motorschutzschalter",
        categoryName: "保护术语",
        usageScene: "电机分支回路",
        standardNote: "与断路器区分，不可混用"
      },
      {
        termZh: "屏蔽层接地",
        termEn: "Shield Grounding",
        termDe: "Schirmerdung",
        categoryName: "工艺术语",
        usageScene: "信号线布线",
        standardNote: "涉及干扰抑制说明时统一使用"
      }
    ]);
  }

  const assetCount = await FileAsset.count();
  if (assetCount === 0) {
    await FileAsset.bulkCreate([
      {
        assetName: "总装柜图纸文本包.csv",
        fileType: "CSV",
        bizScene: "控制柜总装翻译",
        sourceLang: "zh",
        targetLang: "en",
        statusText: "已归档",
        rowCount: 126,
        remarkText: "来自一号产线改造项目"
      },
      {
        assetName: "端子台清单.txt",
        fileType: "TXT",
        bizScene: "端子清单翻译",
        sourceLang: "en",
        targetLang: "zh",
        statusText: "已完成",
        rowCount: 54,
        remarkText: "适合快速校对导入"
      },
      {
        assetName: "海外项目安全标识.csv",
        fileType: "CSV",
        bizScene: "安全标识翻译",
        sourceLang: "zh",
        targetLang: "de",
        statusText: "待复核",
        rowCount: 38,
        remarkText: "需二次确认德语术语"
      },
      {
        assetName: "驱动柜IO说明表.csv",
        fileType: "CSV",
        bizScene: "IO说明翻译",
        sourceLang: "zh",
        targetLang: "en",
        statusText: "翻译中",
        rowCount: 89,
        remarkText: "与现场联调资料同步更新"
      },
      {
        assetName: "变频器报警文本.txt",
        fileType: "TXT",
        bizScene: "报警信息翻译",
        sourceLang: "de",
        targetLang: "zh",
        statusText: "已完成",
        rowCount: 42,
        remarkText: "已纳入常用术语库"
      }
    ]);
  }

  const noticeCount = await SystemNotice.count();
  if (noticeCount === 0) {
    await SystemNotice.bulkCreate([
      {
        title: "术语库已切换到三语维护模式",
        levelTag: "重要",
        publishStatus: "已发布",
        publisherName: "系统管理员",
        bodyText: "本周起术语库同时维护中文、英文和德语字段。涉及安全与接线类术语时，请优先引用术语库标准条目。",
        publishAt: new Date("2026-03-24T09:00:00+08:00")
      },
      {
        title: "德国项目翻译模板完成更新",
        levelTag: "普通",
        publishStatus: "已发布",
        publisherName: "系统管理员",
        bodyText: "柜体标识、维护提示和接地说明已更新为统一模板，新任务会自动使用最新模板进行导出。",
        publishAt: new Date("2026-03-22T14:30:00+08:00")
      },
      {
        title: "本周五晚进行数据库备份",
        levelTag: "提醒",
        publishStatus: "已发布",
        publisherName: "系统管理员",
        bodyText: "备份期间前台上传不受影响，后台管理模块可能出现短时数据刷新延迟，请提前导出关键翻译结果。",
        publishAt: new Date("2026-03-20T18:00:00+08:00")
      },
      {
        title: "新增端子清单专项校对规则",
        levelTag: "普通",
        publishStatus: "草稿",
        publisherName: "系统管理员",
        bodyText: "后续将把端子编号、回路名称和附件描述拆分校验，减少导出前人工检查次数。",
        publishAt: new Date("2026-03-28T10:00:00+08:00")
      }
    ]);
  }
}
