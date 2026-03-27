import React from "react";
import { Button, Result } from "antd";

export class ErrorPanel extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-box">
          <Result
            status="500"
            title="页面出现异常"
            subTitle="系统已经拦截错误，你可以刷新页面后继续操作。"
            extra={
              <Button type="primary" onClick={() => window.location.reload()}>
                重新加载
              </Button>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}
