import { useMemo, useState } from "react";
import {
  AppstoreOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  FolderOpenOutlined,
  HistoryOutlined,
  NotificationOutlined
} from "@ant-design/icons";
import { Navigate } from "react-router-dom";
import { AppShell } from "../layouts/AppShell.jsx";
import { WorkbenchPanel } from "../components/WorkbenchPanel.jsx";
import { HistoryPanel } from "../components/HistoryPanel.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { OverviewPanel } from "../components/OverviewPanel.jsx";
import { GlossaryPanel } from "../components/GlossaryPanel.jsx";
import { AssetPanel } from "../components/AssetPanel.jsx";
import { NoticePanel } from "../components/NoticePanel.jsx";

export function HomePage() {
  const { token, profile, logout } = useAuth();
  const [tabKey, setTabKey] = useState("overview");
  const [refreshFlag, setRefreshFlag] = useState(Date.now());

  const navItems = useMemo(
    () => [
      { key: "overview", icon: <AppstoreOutlined />, label: "总览看板" },
      { key: "workbench", icon: <FileSearchOutlined />, label: "翻译工作台" },
      { key: "history", icon: <HistoryOutlined />, label: "翻译历史" },
      { key: "glossary", icon: <DatabaseOutlined />, label: "术语库管理" },
      { key: "assets", icon: <FolderOpenOutlined />, label: "文件中心" },
      { key: "notices", icon: <NotificationOutlined />, label: "系统公告" }
    ],
    []
  );

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell profile={profile} onLogout={logout} navItems={navItems} activeKey={tabKey} onNavChange={setTabKey}>
      {tabKey === "overview" && <OverviewPanel refreshFlag={refreshFlag} />}
      {tabKey === "workbench" && <WorkbenchPanel onTaskDone={() => setRefreshFlag(Date.now())} />}
      {tabKey === "history" && <HistoryPanel refreshFlag={refreshFlag} />}
      {tabKey === "glossary" && <GlossaryPanel />}
      {tabKey === "assets" && <AssetPanel />}
      {tabKey === "notices" && <NoticePanel />}
    </AppShell>
  );
}
