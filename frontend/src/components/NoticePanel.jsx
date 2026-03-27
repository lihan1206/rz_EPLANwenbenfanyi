import { useEffect, useState } from "react";
import {
  Button,
  Card,
  DatePicker,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Select,
  Skeleton,
  Space,
  Tag,
  Typography,
  message
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { http } from "../api/http.js";

const levelOptions = ["重要", "提醒", "普通"];
const publishStatusOptions = ["已发布", "草稿"];
const emptyForm = {
  title: "",
  levelTag: "普通",
  publishStatus: "草稿",
  publisherName: "系统管理员",
  bodyText: "",
  publishAt: dayjs()
};

function pickColor(levelTag) {
  if (levelTag === "重要") {
    return "red";
  }
  if (levelTag === "提醒") {
    return "orange";
  }
  return "blue";
}

export function NoticePanel() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const { data } = await http.get("/console/notices");
      setRows(data);
    } catch (err) {
      message.error(err.response?.data?.message || "读取公告失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditingRow(null);
    form.setFieldsValue(emptyForm);
    setOpen(true);
  }

  function openEdit(row) {
    setEditingRow(row);
    form.setFieldsValue({
      ...row,
      publishAt: dayjs(row.publishAt)
    });
    setOpen(true);
  }

  async function submitForm() {
    const values = await form.validateFields();
    const payload = {
      ...values,
      publishAt: values.publishAt.toISOString()
    };

    setSaving(true);
    try {
      if (editingRow) {
        await http.put(`/console/notices/${editingRow.id}`, payload);
        message.success("公告已更新");
      } else {
        await http.post("/console/notices", payload);
        message.success("公告已新增");
      }
      setOpen(false);
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "保存公告失败");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(row) {
    Modal.confirm({
      title: "确认删除这条公告？",
      content: "删除后前台和总览都不会再显示该公告，请确认不再需要保留。",
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await http.delete(`/console/notices/${row.id}`);
          message.success("公告已删除");
          loadData();
        } catch (err) {
          message.error(err.response?.data?.message || "删除公告失败");
        }
      }
    });
  }

  return (
    <>
      <Card
        className="glass-card"
        title="系统公告"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增公告
          </Button>
        }
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : rows.length ? (
          <List
            itemLayout="vertical"
            dataSource={rows}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button key="edit" icon={<EditOutlined />} onClick={() => openEdit(item)}>
                    编辑
                  </Button>,
                  <Button key="delete" danger icon={<DeleteOutlined />} onClick={() => handleDelete(item)}>
                    删除
                  </Button>
                ]}
              >
                <Space direction="vertical" size={10} className="full-width">
                  <Space wrap>
                    <Typography.Title level={5} className="notice-title">
                      {item.title}
                    </Typography.Title>
                    <Tag color={pickColor(item.levelTag)}>{item.levelTag}</Tag>
                    <Tag>{item.publishStatus}</Tag>
                  </Space>
                  <Typography.Paragraph className="notice-body">{item.bodyText}</Typography.Paragraph>
                  <Typography.Text type="secondary">
                    发布人：{item.publisherName}　发布时间：{new Date(item.publishAt).toLocaleString("zh-CN")}
                  </Typography.Text>
                </Space>
              </List.Item>
            )}
          />
        ) : (
          <Empty description="暂无公告内容" />
        )}
      </Card>

      <Modal
        title={editingRow ? "编辑公告" : "新增公告"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        okText={editingRow ? "保存修改" : "创建公告"}
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item label="公告标题" name="title" rules={[{ required: true, message: "请输入公告标题" }]}>
            <Input placeholder="请输入公告标题" />
          </Form.Item>
          <Form.Item label="公告级别" name="levelTag" rules={[{ required: true, message: "请选择公告级别" }]}>
            <Select options={levelOptions.map((item) => ({ label: item, value: item }))} />
          </Form.Item>
          <Form.Item label="发布状态" name="publishStatus" rules={[{ required: true, message: "请选择发布状态" }]}>
            <Select options={publishStatusOptions.map((item) => ({ label: item, value: item }))} />
          </Form.Item>
          <Form.Item label="发布人" name="publisherName" rules={[{ required: true, message: "请输入发布人" }]}>
            <Input placeholder="请输入发布人" />
          </Form.Item>
          <Form.Item label="发布时间" name="publishAt" rules={[{ required: true, message: "请选择发布时间" }]}>
            <DatePicker showTime className="full-width" />
          </Form.Item>
          <Form.Item label="公告内容" name="bodyText" rules={[{ required: true, message: "请输入公告内容" }]}>
            <Input.TextArea rows={5} placeholder="请输入公告内容" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
