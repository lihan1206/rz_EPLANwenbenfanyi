import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  message
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { http } from "../api/http.js";
import { langOptions } from "../utils/langOptions.js";

const assetStatusOptions = ["已归档", "已完成", "待复核", "翻译中"];
const fileTypeOptions = ["CSV", "TXT", "XLSX"];
const emptyForm = {
  assetName: "",
  fileType: "CSV",
  bizScene: "",
  sourceLang: "zh",
  targetLang: "en",
  statusText: "已完成",
  rowCount: 0,
  remarkText: ""
};

function pickColor(statusText) {
  if (statusText === "已完成" || statusText === "已归档") {
    return "green";
  }
  if (statusText === "待复核") {
    return "orange";
  }
  return "processing";
}

export function AssetPanel() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const { data } = await http.get("/console/assets");
      setRows(data);
    } catch (err) {
      message.error(err.response?.data?.message || "读取文件中心失败");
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
        await http.put(`/console/assets/${editingRow.id}`, values);
        message.success("文件记录已更新");
      } else {
        await http.post("/console/assets", values);
        message.success("文件记录已新增");
      }
      setOpen(false);
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "保存文件记录失败");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(row) {
    Modal.confirm({
      title: "确认删除这条文件记录？",
      content: "删除后文件中心将不再展示该业务记录，请确认当前不再需要追踪它。",
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await http.delete(`/console/assets/${row.id}`);
          message.success("文件记录已删除");
          loadData();
        } catch (err) {
          message.error(err.response?.data?.message || "删除文件记录失败");
        }
      }
    });
  }

  const columns = useMemo(
    () => [
      { title: "文件名称", dataIndex: "assetName" },
      { title: "文件类型", dataIndex: "fileType", width: 100 },
      { title: "业务场景", dataIndex: "bizScene", width: 160 },
      {
        title: "语言方向",
        width: 130,
        render: (_, row) => `${row.sourceLang} → ${row.targetLang}`
      },
      { title: "条目数", dataIndex: "rowCount", width: 90 },
      {
        title: "状态",
        dataIndex: "statusText",
        width: 110,
        render: (val) => <Tag color={pickColor(val)}>{val}</Tag>
      },
      { title: "备注", dataIndex: "remarkText" },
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
        title="文件中心"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增文件记录
          </Button>
        }
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : rows.length ? (
          <Table rowKey="id" columns={columns} dataSource={rows} pagination={{ pageSize: 8 }} scroll={{ x: 1180 }} />
        ) : (
          <Empty description="暂无文件数据" />
        )}
      </Card>

      <Modal
        title={editingRow ? "编辑文件记录" : "新增文件记录"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        okText={editingRow ? "保存修改" : "创建记录"}
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item label="文件名称" name="assetName" rules={[{ required: true, message: "请输入文件名称" }]}>
            <Input placeholder="例如：控制柜总装文本包.csv" />
          </Form.Item>
          <Form.Item label="文件类型" name="fileType" rules={[{ required: true, message: "请选择文件类型" }]}>
            <Select options={fileTypeOptions.map((item) => ({ label: item, value: item }))} />
          </Form.Item>
          <Form.Item label="业务场景" name="bizScene" rules={[{ required: true, message: "请输入业务场景" }]}>
            <Input placeholder="例如：控制柜总装翻译" />
          </Form.Item>
          <Form.Item label="源语言" name="sourceLang" rules={[{ required: true, message: "请选择源语言" }]}>
            <Select options={langOptions.filter((item) => item.value !== "auto")} />
          </Form.Item>
          <Form.Item label="目标语言" name="targetLang" rules={[{ required: true, message: "请选择目标语言" }]}>
            <Select options={langOptions.filter((item) => item.value !== "auto")} />
          </Form.Item>
          <Form.Item label="状态" name="statusText" rules={[{ required: true, message: "请选择状态" }]}>
            <Select options={assetStatusOptions.map((item) => ({ label: item, value: item }))} />
          </Form.Item>
          <Form.Item label="条目数" name="rowCount" rules={[{ required: true, message: "请输入条目数" }]}>
            <InputNumber min={0} precision={0} className="full-width" />
          </Form.Item>
          <Form.Item label="备注" name="remarkText" rules={[{ required: true, message: "请输入备注" }]}>
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
