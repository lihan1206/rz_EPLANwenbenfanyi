import { useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Typography,
  Upload,
  message
} from "antd";
import { InboxOutlined, DownloadOutlined } from "@ant-design/icons";
import { z } from "zod";
import { http } from "../api/http.js";
import { langOptions } from "../utils/langOptions.js";

const submitSchema = z.object({
  sourceLang: z.string().min(2, "请选择源语言"),
  targetLang: z.string().min(2, "请选择目标语言"),
  file: z.any()
});

export function WorkbenchPanel({ onTaskDone }) {
  const [formVal, setFormVal] = useState({
    sourceLang: "zh",
    targetLang: "en"
  });
  const [pickedFile, setPickedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastTask, setLastTask] = useState(null);

  const columns = useMemo(
    () => [
      { title: "序号", dataIndex: "seqNo", width: 80 },
      { title: "字段", dataIndex: "textField", width: 120 },
      { title: "原文", dataIndex: "originalText" },
      { title: "译文", dataIndex: "translatedText" }
    ],
    []
  );

  async function onSubmit() {
    const parsed = submitSchema.safeParse({
      ...formVal,
      file: pickedFile
    });

    if (!parsed.success) {
      message.warning(parsed.error.issues[0]?.message || "请完善提交信息");
      return;
    }

    const body = new FormData();
    body.append("sourceLang", formVal.sourceLang);
    body.append("targetLang", formVal.targetLang);
    body.append("file", pickedFile);

    setSubmitting(true);
    try {
      const { data } = await http.post("/tasks/upload", body);
      setLastTask(data);
      setPickedFile(null);
      onTaskDone?.();
      message.success("翻译任务已完成");
    } catch (err) {
      message.error(err.response?.data?.message || "翻译失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Row gutter={[20, 20]}>
      <Col xs={24} xl={8}>
        <Card className="glass-card" title="新建翻译任务">
          <Form layout="vertical">
            <Form.Item label="源语言">
              <Select
                value={formVal.sourceLang}
                options={langOptions}
                onChange={(val) => setFormVal((old) => ({ ...old, sourceLang: val }))}
              />
            </Form.Item>
            <Form.Item label="目标语言">
              <Select
                value={formVal.targetLang}
                options={langOptions.filter((item) => item.value !== "auto")}
                onChange={(val) => setFormVal((old) => ({ ...old, targetLang: val }))}
              />
            </Form.Item>
            <Form.Item label="上传文件">
              <Upload.Dragger
                accept=".txt,.csv"
                maxCount={1}
                beforeUpload={(file) => {
                  setPickedFile(file);
                  return false;
                }}
                onRemove={() => {
                  setPickedFile(null);
                }}
                fileList={pickedFile ? [pickedFile] : []}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="upload-main">拖入 TXT 或 CSV 文件</p>
                <p className="upload-sub">系统会自动解析可翻译文本并生成导出文件</p>
              </Upload.Dragger>
            </Form.Item>
            <Button type="primary" block size="large" loading={submitting} onClick={onSubmit}>
              开始翻译
            </Button>
          </Form>
        </Card>
      </Col>
      <Col xs={24} xl={16}>
        <Card
          className="glass-card"
          title="最新翻译结果"
          extra={
            lastTask?.exportName ? (
              <Button
                icon={<DownloadOutlined />}
                onClick={() => window.open(`/api/files/exports/${lastTask.exportName}`, "_blank")}
              >
                下载结果
              </Button>
            ) : null
          }
        >
          {submitting ? (
            <div className="loading-wrap">
              <Spin size="large" />
              <Typography.Text>正在调用翻译服务，请稍候...</Typography.Text>
            </div>
          ) : lastTask ? (
            <Space direction="vertical" size={16} className="full-width">
              <div className="task-meta">
                <span>文件：{lastTask.fileName}</span>
                <span>条目：{lastTask.rowCount}</span>
              </div>
              <Table
                rowKey="id"
                columns={columns}
                dataSource={lastTask.rows}
                pagination={{ pageSize: 6, hideOnSinglePage: true }}
                scroll={{ x: 720 }}
              />
            </Space>
          ) : (
            <Empty description="提交文件后会在这里展示翻译结果" />
          )}
        </Card>
      </Col>
    </Row>
  );
}

