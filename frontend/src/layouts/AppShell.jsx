import { Button, Layout, Menu, Tag, Typography } from "antd";
import { LogoutOutlined } from "@ant-design/icons";

const { Header, Content, Sider } = Layout;

export function AppShell({ profile, onLogout, navItems, activeKey, onNavChange, children }) {
  return (
    <Layout className="shell-layout">
      <Sider breakpoint="lg" collapsedWidth="0" width={248} className="shell-sider">
        <div className="brand-block">
          <Typography.Title level={3} className="brand-side-title">
            EPLAN文本自动翻译软件
          </Typography.Title>
          <Typography.Text className="brand-tip">
            电气文本翻译后台
          </Typography.Text>
          <div className="user-chip">
            <span>{profile?.displayName || "用户"}</span>
            <Tag color="green">{profile?.roleTag === "admin" ? "管理员" : "成员"}</Tag>
          </div>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeKey]}
          items={navItems}
          onClick={({ key }) => onNavChange?.(key)}
          className="side-menu"
        />
      </Sider>
      <Layout>
        <Header className="shell-top">
          <div>
            <Typography.Title level={4} className="brand-title">
              {navItems.find((item) => item.key === activeKey)?.label || "后台管理"}
            </Typography.Title>
            <Typography.Text className="brand-tip">
              当前账号：{profile?.userName || "admin"}
            </Typography.Text>
          </div>
          <Button icon={<LogoutOutlined />} onClick={onLogout}>
            退出
          </Button>
        </Header>
        <Content className="shell-main">{children}</Content>
      </Layout>
    </Layout>
  );
}
