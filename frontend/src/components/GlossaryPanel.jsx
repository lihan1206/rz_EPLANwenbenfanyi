import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Skeleton,
  Space,
  Table,
  Tag,
  message
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { http } from "../api/http.js";

const emptyForm = {
  termZh: "",
  termEn: "",
  termDe: "",
  categoryName: "",
  usageScene: "",
  standardNote: ""
};

export function GlossaryPanel() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const { data } = await http.get("/console/glossary");
      setRows(data);
    } catch (err) {
      message.error(err.response?.data?.message || "读取术语库失败");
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
    form.setFieldsValue(row);
    setOpen(true);
  }

  async function submitForm() {
    const values = await form.validateFields();
    setSaving(true);
    try {
      if (editingRow) {
        await http.put(`/console/glossary/${editingRow.id}`, values);
        message.success("术语已更新");
      } else {
        await http.post("/console/glossary", values);
        message.success("术语已新增");
      }
      setOpen(false);
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "保存术语失败");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(row) {
    Modal.confirm({
      title: "确认删除这条术语？",
      content: "删除后术语库与相关校对参考将一起失效，请确认当前项目不再需要该条目。",
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await http.delete(`/console/glossary/${row.id}`);
          message.success("术语已删除");
          loadData();
        } catch (err) {
          message.error(err.response?.data?.message || "删除术语失败");
        }
      }
    });
  }

  const columns = useMemo(
    () => [
      { title: "中文术语", dataIndex: "termZh", width: 140 },
      { title: "英文译法", dataIndex: "termEn", width: 220 },
      { title: "德文译法", dataIndex: "termDe", width: 220 },
      {
        title: "分类",
        dataIndex: "categoryName",
        width: 120,
        render: (val) => <Tag color="blue">{val}</Tag>
      },
      { title: "使用场景", dataIndex: "usageScene", width: 160 },
      { title: "标准说明", dataIndex: "standardNote" },
      {
        title: "操作",
        width: 160,
        fixed: "right",
        render: (_, row) => (
          <Space>
            <Button icon={<EditOutlined />} onClick={() => openEdit(row)}>
              编辑
            </Button>
            <Button danger icon={<DeleteOutlined />} onClick={() => handleDelete(row)}>
              删除
            </Button>
          </Space>
        )
      }
    ],
    []
  );

  return (
    <>
      <Card
        className="glass-card"
        title="术语库管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增术语
          </Button>
        }
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : rows.length ? (
          <Table rowKey="id" columns={columns} dataSource={rows} pagination={{ pageSize: 8 }} scroll={{ x: 1280 }} />
        ) : (
          <Empty description="暂无术语数据" />
        )}
      </Card>

      <Modal
        title={editingRow ? "编辑术语" : "新增术语"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        okText={editingRow ? "保存修改" : "创建术语"}
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item label="中文术语" name="termZh" rules={[{ required: true, message: "请输入中文术语" }]}>
            <Input placeholder="例如：接触器" />
          </Form.Item>
          <Form.Item label="英文译法" name="termEn" rules={[{ required: true, message: "请输入英文译法" }]}>
            <Input placeholder="例如：Contactor" />
          </Form.Item>
          <Form.Item label="德文译法" name="termDe">
            <Input placeholder="例如：Schuetz" />
          </Form.Item>
          <Form.Item label="分类" name="categoryName" rules={[{ required: true, message: "请输入分类" }]}>
            <Input placeholder="例如：元件术语" />
          </Form.Item>
          <Form.Item label="使用场景" name="usageScene" rules={[{ required: true, message: "请输入使用场景" }]}>
            <Input placeholder="例如：主回路控制" />
          </Form.Item>
          <Form.Item label="标准说明" name="standardNote" rules={[{ required: true, message: "请输入标准说明" }]}>
            <Input.TextArea rows={3} placeholder="请输入标准说明" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
