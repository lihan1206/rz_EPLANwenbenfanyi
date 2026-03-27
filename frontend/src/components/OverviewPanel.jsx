import { useEffect, useMemo, useState } from "react";
import { Card, Col, Empty, List, Progress, Row, Skeleton, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { FileTextOutlined, FolderOpenOutlined, NotificationOutlined, TranslationOutlined } from "@ant-design/icons";
import { http } from "../api/http.js";

function StatCard({ title, value, icon, suffix }) {
  return (
    <Card className="glass-card stat-card">
      <Statistic title={title} value={value} prefix={icon} suffix={suffix} />
    </Card>
  );
}

export function OverviewPanel({ refreshFlag }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const { data: resp } = await http.get("/console/overview");
        setData(resp);
      } catch (err) {
        message.error(err.response?.data?.message || "读取总览数据失败");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [refreshFlag]);

  const taskColumns = useMemo(
    () => [
      { title: "文件名", dataIndex: "fileName" },
      {
        title: "语言方向",
        width: 130,
        render: (_, row) => `${row.sourceLang} → ${row.targetLang}`
      },
      {
        title: "状态",
        width: 100,
        render: (_, row) => <Tag color="green">{row.statusText === "done" ? "已完成" : row.statusText}</Tag>
      },
      { title: "条目数", dataIndex: "rowCount", width: 90 }
    ],
    []
  );

  if (loading) {
    return <Skeleton active paragraph={{ rows: 12 }} />;
  }

  if (!data) {
    return <Empty description="暂无总览数据" />;
  }

  const doneRate = data.stats.taskTotal ? Math.round((data.stats.doneTotal / data.stats.taskTotal) * 100) : 0;

  return (
    <Space direction="vertical" size={20} className="full-width">
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="翻译任务总数" value={data.stats.taskTotal} icon={<TranslationOutlined />} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="术语条目数" value={data.stats.glossaryTotal} icon={<FileTextOutlined />} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="文件资源数" value={data.stats.assetTotal} icon={<FolderOpenOutlined />} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="公告数量" value={data.stats.noticeTotal} icon={<NotificationOutlined />} />
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} xl={16}>
          <Card className="glass-card" title="最近翻译任务">
            <Table
              rowKey="id"
              columns={taskColumns}
              dataSource={data.recentTasks}
              pagination={false}
              locale={{ emptyText: "暂无翻译任务" }}
              scroll={{ x: 680 }}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="glass-card" title="任务完成率">
            <div className="progress-wrap">
              <Progress type="dashboard" percent={doneRate} strokeColor="#1f8f6a" />
              <Typography.Paragraph className="overview-tip">
                已完成 {data.stats.doneTotal} 项，覆盖当前后台中的主要翻译任务记录。
              </Typography.Paragraph>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} xl={8}>
          <Card className="glass-card" title="最新公告">
            <List
              dataSource={data.recentNotices}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{item.title}</span>
                        <Tag color={item.levelTag === "重要" ? "red" : item.levelTag === "提醒" ? "orange" : "blue"}>
                          {item.levelTag}
                        </Tag>
                      </Space>
                    }
                    description={item.bodyText}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="glass-card" title="近期资源文件">
            <List
              dataSource={data.latestAssets}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta title={item.assetName} description={`${item.bizScene} · ${item.rowCount} 条 · ${item.statusText}`} />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="glass-card" title="热门术语">
            <List
              dataSource={data.hotTerms}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta title={`${item.termZh} / ${item.termEn}`} description={`${item.categoryName} · ${item.standardNote}`} />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </Space>
  );
}

