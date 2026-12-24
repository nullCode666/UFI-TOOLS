# UFI-TOOLS 定制版 `4.1.6-custom.20`

本 fork 在 `kanoqwq/UFI-TOOLS`（`http-server-version` 分支，`4.1.6`）之上重做了 Web UI：Apple 风格外壳、全部功能页面化、弹窗 Apple 化、操作前确认。Kotlin 后端、Root 脚本、原厂接口路径、`/data/clash` 设备脚本均未改动；包名 `com.minikano.f50_sms`、端口 2333 不变。

## 版本线

| 版本 | 来源 | 说明 |
|---|---|---|
| `4.1.6` | upstream | 原版 |
| `custom.1` | 本仓库 `9449b88` | 登录会话 / 轮询重构，内置 mihomo 控制 |
| `custom.2 ~ .7` | **源码缺失** | 在另一台机器上完成；仅能从 F50 的 APK 反向提取（`docs/archive/custom.7-original/`） |
| `custom.8 ~ .20` | 本仓库 | 见下文。`.8` 起仓库即源码树 |

`main.js` / `requests.js` 自 `.2` 起只有混淆产物。它们以混淆形态存放在 `app/frontEnd/public/script/`，`build.js` 不再二次混淆。

## 目录

```
app/frontEnd/public/        Web UI 源码（唯一来源）
  script/apple-ui.js          Apple 外壳：路由、页面、sheet、switch、面包屑、插件插槽
  style/apple-ui.css          外壳样式（Shadow DOM 内）
  style/apple-host.css        Light DOM 外壳覆盖：持久提示、sheet 宿主遮罩
  style/legacy-rules.src.css legacy 弹窗/页面 re-skin 的唯一源（build 时编译为 page / sheet 两份）
  script/mihomo-control.js    代理控制页（.7 原有）
  script/main.js              后端交互层（混淆产物）
app/src/main/assets/         构建产物 = public 的逐字节拷贝
tools/verify/                审计与验证脚本
  audit.mjs                     26 项交互/体验审查（CDP 驱动）
  server.mjs                    本地静态服务 + /api 反代到设备
  cdp.mjs                       登录 + 逐页截图
docs/
  preview/                      各页面截图
  archive/custom.7-original/    从设备 APK 提取的未修改 .7 资源
  audit-report.json             最近一次审查结果
```

## 改动一览（custom.8 → .18）

**结构**
- 13 + 11 + 2 = 26 条 legacy 入口全部升为路由（`#/wifi` `#/at` `#/store` …），设置页 `data-legacy` / `data-action` 开弹窗路径归零
- 二级弹窗（编辑插件 / 添加任务 / APN 查看编辑）接管为 Apple sheet：`showModal` 覆盖分流，`.modal` 提升进 shadow，`.mask` 留原地隐藏，关闭归位
- 面包屑按来源：设置子项 `设置 ›`，接入设备 `设备与连接 ›`，从商店进插件管理显示 `插件商店 ›`
- 社区插件注入的内容（天气等）搬到概览页底部插槽

**交互**
- 单状态功能（文件共享 / 指示灯 / NFC / 数据连接 / 漫游）改为设置页行内 iOS switch，点击 → 确认 → 执行
- 重启 / 关机为独立页 + 红色确认 sheet；导航到这些页面不再触发旧按钮
- 确认 sheet：焦点进入、Tab 困住、Esc 关闭、关闭回触发元素、确认后按钮禁用
- 弱口令提示重挂到右上角卡片，可关闭，不再是 Tab 第一站

**修复**
- logo 图标偏移（`.d-brand span` 特异性压过 `.d-logo`）
- legacy 页面无法滚动（`.ufi-modal-open` 锁未排除已 adopt 的 dialog）
- 页面级 dialog 的 `closeModal` 改为 no-op，修复 APN 查看 / 编辑被踢回概览

## 构建与部署

```bash
cd app/frontEnd && npm ci && npm run build     # public → assets，幂等，无混淆；legacy-rules.src.css → legacy-page.css + legacy-sheet.css
cd ../.. && ./gradlew assembleDebug --console=plain   # 会自动再跑一次 npm run build，无害
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

- 版本号只在 `app/build.gradle.kts` 的 `versionName`；页脚从 `/api/version_info` 读取
- 设备上原 `.7` 的签名（`49787e9f…`）与本机 debug key 不同；本仓库构建的 `.8+` 签名一致，可互相覆盖安装
- 验证：`node tools/verify/server.mjs app/src/main/assets 8766 &` 后 `node tools/verify/audit.mjs 9333 http://127.0.0.1:8766/`（需 `adb forward tcp:2333 tcp:2333`）

## 已知未处理

见 `README.md`「待办」。
