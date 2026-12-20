# UFI-TOOLS 定制版 `4.1.6-custom.1`

本 fork 在保持原后台协议和设备兼容性的前提下，重构了网页端的登录会话管理与轮询调度。改动位于 `app/frontEnd/public`，不改变包名 `com.minikano.f50_sms`、设备端口或原厂接口路径。

## 主要改动

### 1. 登录体验

- 新增 `script/runtime.js`，由 `createAuthStore` 统一管理 `kano_sms_pwd`、`kano_sms_token`、`kano_remembered_loginfo`、`login_method`，业务代码不再分散读写。
- 登录统一走 `performLogin`：手动确认、默认管理密码一键登录、刷新后的自动恢复共用同一套校验、Cookie 获取、凭据持久化和错误处理。
- “免密码登录”更名为“使用默认管理密码”，语义改为实际行为：
  - 启用 UFI 口令层时，只填入出厂默认管理密码并聚焦口令输入框，仍需点击“确认”；
  - 关闭口令层时，填入后直接提交原厂登录。
- “记住我”更名为“自动登录（记住本机）”。勾选并成功登录后，刷新页面会从兼容旧版的加密载荷恢复原始凭据并自动提交一次。原厂密码或 UFI 口令修改后，已保存的恢复载荷会同步更新。
- 顶部标题旁新增登录状态标记：`未登录`、`正在验证…`、`已登录`、`登录已失效`。
- 修复关闭 UFI 口令层后只隐藏输入框、仍残留眼睛图标的问题；现在整组口令字段和说明一起隐藏。
- 登录提交期间禁用操作按钮；重复点击不会并发提交。浏览器拒绝保存会话时给出明确提示。

### 2. 轮询与功耗

- 用 `createPollingScheduler` 取代原先基于 `requestAnimationFrame` 的 `requestInterval`：
  - 定时器按设定间隔触发，不再每帧唤醒检查；
  - 异步回调串行执行，前一次请求未结束时不会开启下一次，避免慢网络下请求堆叠；
  - 页面隐藏时清除全部调度定时器，回到前台立即补一次刷新；
  - 回调抛错或 Promise 拒绝后记录错误并继续调度，不会让轮询任务永久停摆。
- 状态刷新只有一个入口 `startStatusPolling`，首次状态请求也经过调度器，不会与第一个周期重叠。
- 状态刷新和短信轮询启用指数退避（上限 30 秒），成功后恢复正常间隔。
- 刷新频率切换和“停止/开始刷新”会取消旧任务，避免重复启动造成多个定时器并存。
- 浏览器控制台可查看实时指标：

```js
window.__UFI_DIAGNOSTICS__.polling.getStats()
```

### 3. 内置 mihomo / Clash 代理控制

原设备上通过 `kano_plugin_store` 保存的 `mihomo-control` 插件已迁移为内置模块 `app/frontEnd/public/script/mihomo-control.js`，由首页直接加载。清理应用数据或全新安装后，右上角的“🌐 代理”入口和代理面板仍然存在。

- 保留原有能力：读取“国外出口”分组与当前节点、显示各节点延迟、手动切换节点、切换到“自动选择”、检测 7891 透明代理规则并执行 `proxy_on.sh` / `proxy_off.sh`。
- 透明代理开关通过现有 `runShellWithRoot` 请求通道调用，携带统一的会话签名，后续重新开启 UFI-TOOLS 口令层时仍可正常使用。
- 原插件只存在设备的 SharedPreferences 中，且切换节点时对 Clash 的 `204 No Content` 响应处理不完整；内置版兼容空响应、非 2xx 错误和 JSON 空响应。
- 面板改用 DOM API 渲染节点名称，不再把 Clash 返回的节点名直接拼进 `innerHTML`；保留键盘回车/空格切换节点，并限制重新打开面板的定时器，关闭面板后不会被旧请求重新弹出。
- 如果设备数据里仍保留旧 `mihomo-control` 插件，内置版会接管同名按钮，避免出现两个代理浮动按钮。
- 默认配置保持与原插件一致，可在加载脚本前通过 `window.UFI_MIHOMO_CONFIG` 覆盖：

```js
window.UFI_MIHOMO_CONFIG = {
  core: 'http://192.168.0.1:7788',
  group: '国外出口',
  auto: '自动选择',
  scripts: { on: 'sh /data/clash/Scripts/proxy_on.sh', off: 'sh /data/clash/Scripts/proxy_off.sh' }
}
```

Clash/mihomo 内核、节点订阅以及设备上的 `/data/clash/Scripts` 脚本仍由设备侧提供，不打进 APK；新 APK 负责恢复并改进控制面板。

### 4. 兼容性

- 保持原 `localStorage` 键名和已保存数据的格式，旧版保存的登录信息可直接读取。
- 保持原厂 `LOGIN` / `LOGIN_MULTI_USER` 两种登录方式及 Cookie 流程。
- 新浏览器默认使用“登录方式1”，与界面默认选项一致；已保存的“登录方式2”继续生效。
- 仅改网页前端与构建标识，Kotlin 后端、Root 脚本、原厂接口路径、`/data/clash` 设备脚本均未改动。

## 开发与验证

```powershell
cd app\frontEnd
npm ci
npm test
npm run build
cd ..\..
.\gradlew.bat assembleDebug --no-daemon --console=plain
```

前端单元测试在 `app/frontEnd/test/runtime.test.js`，覆盖调度器顺序与暂停/恢复、退避、异常恢复，以及认证存储、旧版记忆载荷兼容、空口令令牌和存储不可用场景。代理面板另行通过真实浏览器对接模拟 Clash API 与 Root Shell 完成节点切换、自动选择、延迟徽标和开关切换回归。

Debug APK 输出在 `app/build/outputs/apk/debug/app-debug.apk`。本定制版使用调试签名；覆盖安装原版前需核对签名并备份原 APK、应用数据及内部存储下的 UFI 脚本。
