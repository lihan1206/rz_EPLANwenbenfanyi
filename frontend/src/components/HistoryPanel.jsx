import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Empty,
  Modal,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message
} from "antd";
import { DeleteOutlined, EyeOutlined, ExclamationCircleFilled } from "@ant-design/icons";
import { http } from "../api/http.js";

export function HistoryPanel({ refreshFlag }) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [detailOpen, setDetailOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);

  async function loadList() {
    setLoading(true);
    try {
      const { data } = await http.get("/tasks");
      setRecords(data);
    } catch (err) {
      message.error(err.response?.data?.message || "读取历史记录失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadList();
  }, [refreshFlag]);

  async function showDetail(id) {
    try {
      const { data } = await http.get(`/tasks/${id}`);
      setActiveTask(data);
      setDetailOpen(true);
    } catch (err) {
      message.error(err.response?.data?.message || "读取详情失败");
    }
  }

  async function deleteOne(id) {
    Modal.confirm({
      title: "确认删除这条翻译记录？",
      icon: <ExclamationCircleFilled style={{ color: "#d4380d" }} />,
      okText: "确认删除",
      cancelText: "先保留",
      okButtonProps: {
        danger: true
      },
      content: (
        <div className="delete-note">
          <Typography.Paragraph>
            删除后，关联的翻译结果与导出文件会一起移除，历史页面无法恢复。
          </Typography.Paragraph>
          <Typography.Text type="secondary">如果你还需要结果文件，建议先下载后再删除。</Typography.Text>
        </div>
      ),
      async onOk() {
        try {
          await http.delete(`/tasks/${id}`);
          message.success("翻译记录已删除");
          if (activeTask?.id === id) {
            setDetailOpen(false);
            setActiveTask(null);
          }
          loadList();
        } catch (err) {
          message.error(err.response?.data?.message || "删除失败");
        }
      }
    });
  }

  const columns = useMemo(
    () => [
      { title: "文件名", dataIndex: "fileName" },
      {
        title: "语言方向",
        render: (_, row) => `${row.sourceLang} → ${row.targetLang}`
      },
      {
        title: "状态",
        render: (_, row) => <Tag color="green">{row.statusText === "done" ? "已完成" : "处理中"}</Tag>
      },
      { title: "条目数", dataIndex: "rowCount", width: 100 },
      {
        title: "操作",
        width: 160,
        render: (_, row) => (
          <Space>
            <Button icon={<EyeOutlined />} onClick={() => showDetail(row.id)}>
              查看
            </Button>
            <Button danger icon={<DeleteOutlined />} onClick={() => deleteOne(row.id)}>
              删除
            </Button>
          </Space>
        )
      }
    ],
    [activeTask]
  );

  return (
    <>
      <Card className="glass-card" title="翻译历史">
        {loading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : records.length ? (
          <Table rowKey="id" columns={columns} dataSource={records} pagination={{ pageSize: 6 }} scroll={{ x: 860 }} />
        ) : (
          <Empty description="当前还没有翻译记录" />
        )}
      </Card>

      <Drawer
        title="翻译详情"
        open={detailOpen}
        width={820}
        onClose={() => setDetailOpen(false)}
        destroyOnClose
      >
        {activeTask ? (
          <Space direction="vertical" size={18} className="full-width">
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="文件名">{activeTask.fileName}</Descriptions.Item>
              <Descriptions.Item label="条目数">{activeTask.rowCount}</Descriptions.Item>
              <Descriptions.Item label="源语言">{activeTask.sourceLang}</Descriptions.Item>
              <Descriptions.Item label="目标语言">{activeTask.targetLang}</Descriptions.Item>
            </Descriptions>
            <Table
              rowKey="id"
              columns={[
                { title: "序号", dataIndex: "seqNo", width: 80 },
                { title: "字段", dataIndex: "textField", width: 120 },
                { title: "原文", dataIndex: "originalText" },
                { title: "译文", dataIndex: "translatedText" }
              ]}
              dataSource={activeTask.rows}
              pagination={{ pageSize: 7 }}
              scroll={{ x: 720 }}
            />
          </Space>
        ) : null}
      </Drawer>
    </>
  );
}

