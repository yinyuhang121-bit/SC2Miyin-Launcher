# AGENTS.md — 弥音启动器 (MiYin Launcher)

> 本文件是本仓库的**项目约定**，面向 AI 编码代理与人类协作者。
> 修改前核对目标模块和下列相关约定。以实现核实当前行为，文档与需求有差异时说明影响。仅更新本次改动涉及的说明。
>
> 配套分册：docs/companion-launcher.md（§19 战役自带控制面板）、docs/frontend.md（前端结构）、
> docs/package-format.md（包格式）。

---

## 1. 项目标识

| 项 | 值 |
| --- | --- |
| 项目名 | **SC2Miyin Launcher**（仓库 / 发行物名） |
| 中文名 | 弥音启动器 |
| 英文名 | MiYin Launcher |
| 原项目 | [唐天 · SuperQuail](https://github.com/SuperQuail/SC2Miyin-Launcher) |
| 社区版仓库 | https://github.com/yinyuhang121-bit/SC2Miyin-Launcher |
| 当前版本 | **看 `Cargo.toml`** —— 单一事实来源，本文不再抄一份（写法见 §15.1） |
| 许可证 | MIT |
| 曾用名 | HSCL / Hello StarCraft Launcher（历史名称，仅本地目录仍在用） |
| 本地目录 | `D:\Code\Rust\HSCL`（目录名暂未随改名调整，避免破坏现有工作流） |
| 语言 | **Rust**（核心）+ 前端技术栈（见 §3） |
| 目标平台 | **Windows 优先**（星际争霸 II 仅 Windows / macOS 有客户端，本机为 Windows 国服客户端） |
| 状态 | 🚧 早期开发中：战役库 / 补丁 / 导出 / **自动更新**已可用（见 §14、§15） |

---

## 2. 项目定位

**一句话**：用 Rust 编写的《星际争霸 II》**战役与 Mod 管理器 / 启动器**，产品形态借鉴 **HMCL（Hello Minecraft! Launcher）** 的"启动器即管理中心"思路。

### 2.1 目标能力（规划）

- **游戏发现与配置**：自动从注册表发现 SC2 安装位置，支持手动指定；校验安装完整性并读取版本号。
- **战役管理**：扫描、安装、启用/禁用、卸载自制战役；兼容 **CCM（Custom Campaign Manager）格式**与「星际枢纽」标准格式。
- **Mod / 自定义内容管理**：`Mods`、`Maps`、`Interfaces` 的安装与启停，依赖关系提示。
- **存档管理**：`Documents\StarCraft II\Banks`（战役存档）与 `ArcadeBanks`（大厅存档）的备份、还原、导入导出。
- **多配置 / 目录隔离**：借鉴 HMCL 的"版本隔离"思路，为不同战役组合提供互不污染的运行环境。
- **启动链控制**：按需启动客户端 / 编辑器 / 切换器，可传自定义启动参数。
- **资源下载**：可配置镜像与代理、断点续传、哈希校验。
- **诊断**：读取游戏日志、崩溃信息，给出可读的问题定位。

### 2.2 明确的非目标

- ❌ 不提供、不分发游戏本体或任何暴雪版权资源。
- ❌ 不实现账号体系绕过、不逆向游戏授权校验。
- ❌ 不内置盗版地图/战役资源站。

---

## 3. 技术栈

### 3.1 推荐基线（✅ 已定，如需变更请同步修改本节）

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 语言 | Rust `1.94+`，**edition 2024** | 本机已装 `cargo 1.94.0` / `rustc 1.94.0` |
| 异步运行时 | `tokio` | 下载、进程管理、并发扫描 |
| 错误处理 | `thiserror`（领域错误）+ `anyhow`（应用/CLI 边界） | 库层不吞错，边界层聚合上下文 |
| 日志 | `tracing` + `tracing-subscriber` | 结构化日志，落盘到应用数据目录 |
| 序列化 | `serde` + `serde_json` / `toml` | 配置、元数据 |
| Windows 集成 | `windows` 或 `winreg`、`sysinfo` | 注册表、进程探测 |
| 归档 | `zip`、`flate2`、`tar` | 按 CCM 实际打包格式补充 |
| HTTP | `reqwest`（rustls 优先） | 下载、更新检查 |
| 哈希 | `sha2`、`blake3` | 完整性校验 |
| GUI | **Tauri 2 + React 18 + TypeScript + Vite** | 见下方理由 |

**GUI 选型理由**：参考项目 scnexus 是 Vue 3 + Electron，采用 Tauri 可复用其 **组件组织 / store 划分 / IPC 契约**经验，同时把 Electron 换成 Rust 后端，安装包体积与内存占用大幅下降。
**组件库**：用户侧用自建控件层（`ui/src/react/ui/`），开发者页用 JetBrains 的 Ring UI（见 §18）。
**备选**：`egui` / `iced`（纯 Rust、无 Web 工具链，适合追求极简依赖；代价是 UI 表现力与生态）。

### 3.2 依赖原则

- 优先标准库与成熟 crate；引入新依赖前说明理由与替代方案。
- 禁止引入已停止维护、或与项目许可证不兼容的依赖。
- **提交 `Cargo.lock`**（本项目是应用程序，不是库）。

---

## 4. 仓库结构（当前实现）

```text
HSCL/                          # 仓库根（目录名待后续统一为 miyin-launcher）
├── AGENTS.md                  # 本文件
├── Cargo.toml                 # workspace 根
├── crates/miyin-core/         # 领域核心，不含任何 GUI 依赖
│   └── src/
│       ├── error.rs  safety.rs  # 统一错误 / 路径白名单与写盘闸门（§10.5）
│       ├── sc2/                 # 安装发现（注册表 / 手动）+ .build.info 解析
│       ├── campaign/            # 包：metadata / sanitize / package / contents / identify（§14.5-14.8）
│       ├── library/             # **战役库**：索引 / 合成 / 安装 / 激活 / 导出 / 命名 / 已知战役（§14）
│       ├── update/              # 自动更新：version / mirror / net / check / apply（§15）
│       └── saves/              # 存档备份与还原（§14.10）
├── src-tauri/                 # Tauri 2 桌面壳：状态持有 + 命令转发
│   ├── src/lib.rs             # AppState / run() / 命令注册（命令在各子模块，一律带 (async)，§16）
│   ├── src/commands/          # 按域拆开的 #[tauri::command]（campaign / mods / saves / …）
│   ├── src/platform.rs        # 平台实现：开浏览器、资源管理器选中、WebView2 调教、崩溃钩子
│   └── tauri.conf.json + icons/   # icons 由 scripts/prepare-icons.py 生成
├── ui/                        # React 18 前端，两个入口 —— 结构与边界见 docs/frontend.md
├── scripts/                   # prepare-assets.py / prepare-icons.py / check-file-size.py / check-ipc.py
├── docs/                      # 设计文档、格式说明
└── reference/                 # ⚠️ 只读参考仓库，已 gitignore，禁止提交
```

**依赖方向（不可违反）**：`miyin-core` ← `src-tauri` ← `ui`。
核心层**不得**依赖 GUI、不得弹窗、不得自己去读配置目录（路径由调用方传入）。

---

## 5. 常用命令

```bash
# Rust：构建与质量门禁（提交前必过）
cargo fmt --all                     # 格式化
cargo fmt --all -- --check          # 校验格式（CI 用）
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace              # 领域逻辑测试都在 miyin-core

# 前端
pnpm -C ui install
pnpm -C ui dev                      # 浏览器演示模式：无需桌面壳，自带示例数据
pnpm -C ui build                    # tsc 类型检查 + 两个入口都打包到 ui/dist

# 门禁：任何一份原始代码超过 500 行就告警（不拦路）
python scripts/check-file-size.py
python scripts/check-file-size.py 300   # 换个线看看离得远不远
python scripts/check-ipc.py             # 前端 invoke / listen 与 Rust 命令 / 事件对不上就红

# 桌面版
#
# ⚠️ release 构建**必须**带 --features custom-protocol**，否则不会把 ui/dist 内嵌进二进制，
#   程序启动后会去连 devUrl（http://localhost:5183），在没有 dev server 的机器上
#   就是一片 ERR_CONNECTION_REFUSED。这个坑踩过一次。
pnpm -C ui build
cargo build --release -p miyin-launcher --features custom-protocol
# 产物：target/release/miyin-launcher.exe（绿色版，数据写 exe 同级的 data/）

# 调试运行（debug）才需要 dev server：
pnpm -C ui dev            # 另开一个终端
cargo run -p miyin-launcher

# 素材再生成（需要 Pillow）
python scripts/prepare-assets.py     # 原始素材 -> ui/public/
python scripts/prepare-icons.py      # 立绘 -> src-tauri/icons/
```

---

## 6. 编码规范

- **格式**：一律 `rustfmt`（行宽 100，见 `.editorconfig`）；不要手工对齐、不要提交未格式化代码。
- **Lint**：`clippy -D warnings` 必须零告警；确实需要豁免时用 `#[allow(...)]` 并**就近写理由**。
- **命名**：遵循 Rust 惯例，标识符用英文；面向用户的文案用中文（后续走 i18n）。
- **用户可见文案一律书面语**：界面、错误串、原生对话框都用陈述句；不用「搞 / 弄 / 搞定 / 多半 /
  试试 / 一下 / 删了 / 关掉它 / 别…」这类口语，也不用第二人称劝告。错误提示写明
  「发生了什么 + 可执行的动作」。新增文案按这条自检，别把注释里的口吻带进界面。
- **文档注释**：对外可见的 `pub` 项必须有 `///` 注释；模块顶部写职责说明。
- **错误处理**：
  - 可恢复错误返回 `Result`，**禁止**用 `panic!`/`unwrap()` 处理用户环境问题（路径不存在、权限不足、文件损坏等）。
  - `unwrap()` / `expect()` 仅允许出现在测试、或已在上一行证明不可能失败的位置，并写明原因。
- **unsafe**：默认禁止。确需使用时必须附 `// SAFETY:` 说明前置条件。
- **路径处理**：统一用 `std::path`；注意 Windows 长路径（>260）与中文路径；不要用字符串拼接路径分隔符。
- **平台分支**：与平台相关的实现集中到独立模块（如 `platform/win.rs`），不要散落在业务逻辑里。
- **测试**：
  - 单元测试放同文件 `#[cfg(test)] mod tests`；集成测试放 `tests/`。
  - 涉及文件系统的一律用 `tempfile`，**禁止**在真实 SC2 安装目录里做测试。
  - 修复 Bug 时必须补一个能复现该 Bug 的测试。
- **文件大小**：单份源码文件（**含内联测试**）不得超过 **800 行** —— 超过就是严重过耦合，必须拆。
  门禁：`python scripts/check-file-size.py 800`（只告警；提交前应为空，或你知道每一份为什么留着）。
  拆分时公共 API 用 `pub use` 原样转发，别顺手改调用方。

---

## 7. Git 规范

### 7.1 分支模型：一律走 PR

| 分支 | 用途 | 谁能合进来 |
| --- | --- | --- |
| `main` | **唯一长期分支**：日常集成 + 稳定发布 | `feat/*` `fix/*` `chore/*` `docs/*` 的 PR |
| 短分支 | `feat/*` / `fix/*` / `chore/*` / `docs/*`，合入后删除 | — |

流向固定：`feat/*` → `main` → tag。没有 `dev`，也没有 `release` 长期分支。

**为什么是单主线**：项目当前是单人维护、发版频繁；`dev` 只多一层搬运，
每次推进还要防 squash 分叉（见下文的旧坑）。短分支 → main 已经能满足
「改动经过 PR 与 CI」的目的；发版只是 main 上的一个版本号提交 + tag。

> [!IMPORTANT]
> **除非用户明确说明，不得发布 PR。** 改动先待在分支上（推分支没问题），
> 开 PR 要等一句明确的话。这条是让「什么时候把一个改动摆上台面」由人决定。

> **代理不许代替维护者 merge。** PR 只能由维护者自己合 —— 代理负责的是：开 PR、
> 跑门禁、把**真跑过的**验证输出贴进 PR 描述，然后停下等。合不合、什么时候合，由人决定。
> （这条是用户明确定下的规矩：合并是"接收这份改动"的动作，只有人能做。）

> [!IMPORTANT]
> **不要每改一点就往远端推。** 提交先留在本地，等维护者说「推」的时候再**一次性**推上去。
> （2026-10 维护者明确：改完别顺手 push。代理的默认动作是本地提交，不是同步远端。）

> [!IMPORTANT]
> **不要直接往 `main` 推。** `main` 开了分支保护，只能通过 PR 合入。
> 要临时绕过时用 `enforce_admins`（只有维护者能做，且别常用）。

推 PR 之后 CI 会拦两件事（见 `.github/workflows/pr.yml`）：

1. **PR 标题必须是 Conventional Commits**（规则见 §7.2，主题行 ≤ 80 字符）
2. **目标分支是 `main`** —— 短分支都可以直接开向 main；不许把 `main` / `release` 倒灌回 main

PR 模板在 `.github/PULL_REQUEST_TEMPLATE.md`，请把**真跑过的**验证命令输出贴进去，
而不是写「应该没问题」。

**为什么改成 PR**：改动合入前得有人或 CI 看一眼。直接在 `main` 上改的话，
CI 红着也能进仓库，出了事只能靠回忆当时干了什么。

### 7.2 提交信息 — Conventional Commits

格式：`<type>(<scope>): <subject>`（与参考项目 scnexus 的提交风格保持一致）

- `type`：`feat` | `fix` | `chore` | `refactor` | `docs` | `test` | `build` | `ci` | `perf`
- `scope`：模块名，如 `core`、`install`、`ui`、`ci`、`deps`
- 示例：
  - `feat(core): 从注册表发现星际争霸 II 安装路径`
  - `fix(install): 修正 CustomCampaigns 目录不存在时的崩溃`
  - `chore(deps): 升级 tauri 至 2.x`

**要求**：一个提交只做一件事；**禁止**把格式化改动与功能改动混在同一提交里；主题行不超过 72 字符。

### 7.3 发布

版本号遵循 SemVer；预发行用 **紧凑写法** `0.1.0a2`（内部是 `0.1.0-alpha.2`，见 §15.1）。

发版流程：

1. 改版本号，**三处必须一致**：
   `Cargo.toml` 的 `[workspace.package] version`、`ui/package.json`、
   `src-tauri/tauri.conf.json`。
2. 写发行说明 `docs/release-notes/v<版本>.md` —— CI 会把它作为 Release 正文，
   **文件名必须与 tag 完全对应**（`v0.1.0a2` 对 `v0.1.0a2.md`）。
3. 更新 `CHANGELOG.md`。
4. 发版准备开一个短分支 → `main` 的 PR（`main` 受保护，推不上去）：

   ```bash
   gh pr create --base main --head chore/release-0.1.0a4 --title "chore(release): 版本升到 0.1.0a4"
   ```

5. 合并后**从 `main` 打 tag** 并推送，`.github/workflows/release.yml` 会自动构建
   Windows 绿色版并附到 Release。版本号里带字母的（`0.1.0a2` / `0.1.0-alpha.2`）
   会**自动标成预发行**：

   ```bash
   git fetch origin
   git tag -a v0.1.0a4 origin/main -m "0.1.0a4"
   git push origin v0.1.0a4
   ```

不再有 `dev` / `release` 推进 PR；squash 也不会再制造两条长期分支的分叉。

⚠️ **改完版本号务必确认文件仍是 UTF-8**：PowerShell 的 `Set-Content` 默认按 ANSI 写盘，
会把中文写成非法字节 —— `cargo` 会直接报 `path was not valid utf-8`。
用编辑器以 UTF-8 保存，或用 Python 脚本改（踩过一次）。

### 7.4 仓库卫生

- ❌ 不提交：`target/`、`node_modules/`、构建产物、`reference/`、本地配置（详见 `.gitignore`）。
- ✅ 提交：`Cargo.lock`、`.gitattributes`、`.editorconfig`、CI 配置。
- 行尾统一 LF（由 `.gitattributes` 保证），避免 Windows/Unix 贡献者产生噪声 diff。

---

## 8. 参考仓库 `reference/`

| 项 | 值 |
| --- | --- |
| 本地路径 | `reference/scnexus` |
| 上游 | https://github.com/MengLuoRJ/scnexus |
| 项目名 | 星际枢纽 / SCNexus（TypeScript + Electron + Vue 3） |
| 许可证 | BSD 3-Clause |
| Git 状态 | **已加入 `.gitignore`（`/reference/`），永远不会被提交** |

**用途**：只看**产品行为与文件格式** —— 安装发现（注册表键与校验）、CCM 包识别与解压
（`modules/campaign/ccm-process.ts`）、模块划分、IPC 契约与类型定义（`packages/app-shared/src/types/`）。

**规矩**：

1. 可以读、可以学，**不要**把它的代码粘进 Rust 工程（语言不同，照抄只会带来坏设计）。
2. 移植其**算法与常量**时，注释里写 `文件:行号`。
3. 大量复用其**代码**前，先评估 BSD-3-Clause 的署名义务并在 `NOTICE` 里声明。
4. 保持只读。更新：`git -C reference/scnexus pull`（走系统代理，见 §9）。

---

## 9. 网络与代理

- 本机系统代理：**`http://127.0.0.1:7897`**（Clash 系，端口已在监听）。
- 已写入 Git 全局配置（`http.proxy` / `https.proxy`），因此 `git clone` / `git pull` 会**自动走代理**，一般无需额外设置。
- **crates.io 目前为直连**。若 `cargo fetch` 缓慢或超时：

  ```powershell
  $env:HTTPS_PROXY = "http://127.0.0.1:7897"
  $env:HTTP_PROXY  = "http://127.0.0.1:7897"
  cargo build
  ```
- ⚠️ **仓库内禁止硬编码代理地址**；代理属于用户配置项，应通过设置界面 / 配置文件注入。

---

## 10. 星际争霸 II 领域知识（本机已核实，2026-10）

> 以下路径与结构均在开发机（**国服 / 网易代理客户端**）上实际验证过，可直接作为实现依据。标注"推断"的条目需实测后再采信。

### 10.1 本机环境

| 项 | 值 |
| --- | --- |
| 安装根目录 | `D:\Game\BLZ\StarCraft II` |
| 版本 | `5.0.16.97579` |
| 分支 / 区域 | `cn`（网易 CDN：`blzdist-s2.necdn.leihuo.netease.com`） |
| 用户文档目录 | `C:\Users\<user>\Documents\StarCraft II` |

### 10.2 安装目录结构

- `.build.info` 构建元数据（含 `Version=` / `Branch=` / CDN 地址）；`.product.db` / `Launcher.db` 是暴雪启动器的二进制库，**勿改**
- `StarCraft II.exe`（根启动器）· `StarCraft II Editor[_x64].exe` · `Support64/SC2Switcher_x64.exe`（版本切换器）
- `Interfaces/` 界面 Mod（`*.SC2Interface`）· `SC2Data/` 游戏资源（config / data / ecache / indices / s2c）
- `Versions/Base<build>/SC2_x64.exe` —— **真正的游戏客户端**（目录名里的数字即构建号）
- `Maps/Campaign/`（官方战役）· `Maps/CustomCampaigns/`（CCM 自制）· `Mods/`
- ⚠️ `Maps` 与 `Mods` **首次使用自制内容时才创建**，不能假设其存在

### 10.3 关键结论

1. **安装发现**：注册表 `HKLM\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\StarCraft II` → `InstallLocation`（本机值 `D:\Game\BLZ\StarCraft II`，`DisplayName` 为 `星际争霸II`）。
   注意这是 **32 位注册表视图**，64 位进程需访问 `WOW6432Node` 或使用 `KEY_WOW64_32KEY`。
2. **安装校验**：以 `<root>\StarCraft II.exe` 是否存在为准（沿用 scnexus 的判定）。
3. **版本读取**：优先解析 `.build.info` 中的 `Version` 字段；`Versions\Base<build>` 目录名中的数字即构建号（97579）。
4. **启动链**（推断，需实测确认）：`StarCraft II.exe` → `Support64\SC2Switcher_x64.exe` → `Versions\Base<build>\SC2_x64.exe`。启动器侧建议以 `SC2Switcher_x64.exe` 作为可配置入口。
5. **`Maps` 与 `Mods` 目录可能不存在**：不能假设其存在，写入前必须按需创建（scnexus 亦有 `initCCMDirectory()` 这种专门逻辑）。
6. **用户文档目录** `Documents\StarCraft II` 实测包含：`Accounts`、`Maps`、`Screenshots`、`GameLogs`、`UserLogs`、`EditorLogs`、`EditorBackup`、`Interfaces`、`ImageUploads`、`Variables.txt`、`ExecuteInfo.txt`、`EditorVariables.txt`，以及形如 `<账号名>_<id>@<区域>.lnk` 的**账号快捷方式**。
   注意：**`Banks` / `ArcadeBanks` 仅在产生存档后出现**，代码里要按"可能缺失"处理。

### 10.4 战役地图路径（参考 scnexus 的命名习惯）

| 资料片 | 相对路径 |
| --- | --- |
| 自由之翼 WoL | `Maps\Campaign` |
| 虫群之心 HotS | `Maps\Campaign\swarm` |
| 虫群之心 · 进化 | `Maps\Campaign\swarm\evolution` |
| 虚空之遗 LotV | `Maps\Campaign\void` |
| 虚空之遗 · 序章 | `Maps\Campaign\voidprologue` |
| 诺娃隐秘行动 NCO | `Maps\Campaign\nova` |
| CCM 自制战役 | `Maps\CustomCampaigns` |

### 10.5 文件写入安全（务必遵守）

**写盘闸门（2026-10 放开）**：所有写/删操作的目标路径，必须是**星际争霸安装目录之内**的
相对路径。出目录（`..`、绝对路径、盘符）一律拒绝；**安装目录里任意位置允许覆盖** ——
`SC2Data/`、`Versions/` 也一样（决定：自由度给作者，安全靠下面这两条）。

**硬性要求**（少一条都不行）：

1. **动之前先备份**：任何会被覆盖或删除的既有文件，先挪进 `data/backup/<owner>/…` 并记账
   （`Manifest::apply` 负责），切回去时原样还原（`Manifest::remove`）。
2. **先给用户看**：铺盘前出一份预演（`Manifest::preview`）—— 新增 / 覆盖 / 接管 / 删除
   各有几项、一共多少字节。
3. 删除前打印并核对绝对路径；解析符号链接 / junction 后再次校验。
4. 可恢复的破坏性操作提供备份或回收站（`IFileOperation`），**不要**直接 `remove_dir_all`。

> 为什么不收窄到 `Maps` / `Mods` / `Interfaces`：收窄过，代价是复刻战役整包装不进去
> （地图要落在 `Maps/Starcraft Mass Recall/…`），用户看到的是「拒绝往 … 写东西」。
> 闸门改成「目录内随便写」之后，兜底就是上面第 1、2 条。

存档目录 `<documents>/StarCraft II/Banks` 是**用户数据**而不是游戏本体，
按 issue #20 的存档隔离单独处理，不走这里的闸门。

---

## 11. AI 编码代理工作准则

1. **按需查证**：结合目标模块和相关分册核对不确定的 API。
2. **验证范围**：日常按影响验证。纯文档检查引用和示例，前端改动运行 pnpm -C ui build，Rust 改动检查格式、相关 crate 的 clippy 与测试，IPC 变动加跑 scripts/check-ipc.py。跨层或影响不明时扩大验证。提交及 PR 前仍须满足 §5、§6、CONTRIBUTING.md 和 CI 的全部门禁。报告实际结果与未验证的风险。
3. **最小改动**：不顺手重构无关代码，不擅自更改公共 API；需要时先说明再动手。
4. **引用可追溯**：参考 `reference/scnexus` 得出结论时，标注 `文件:行号`。
5. **破坏性操作**：删除 / 移动 / 覆盖前，先解析并打印绝对路径确认；不确定时先询问。
5.1 **不许合并 PR** —— merge 只能由维护者自己做（见 §7.1）。
5.2 **不许擅自发 PR** —— 除非用户明确说要发，改动就待在分支上；推分支、跑门禁、贴验证都可以。
6. **不要提交**：`reference/`、构建产物、以及任何游戏版权文件（.SC2Map/.SC2Mod/.SC2Bank 等）——测试用样例请放 `testdata/`（已忽略）。
7. **语言**：与用户交流、写提交信息与文档用**中文**；标识符、日志级别、crate 名称用**英文**。
8. **不确定就说不确定**：把推断与事实分开陈述，不要用自信语气掩盖猜测。

---

## 专项规则索引

改动对应模块时，查阅 [分册](docs/agent-details.md) 的相应章节。章节编号沿用原约定。

- §12 决策与待确认事项。§13 美术规范、素材授权与发布前复核。
- §14 战役库、命名、包格式、安装和存档。解析变更同步 docs/package-format.md，写盘、切换与存档须核对 §10.5、§14.10–12 的备份、恢复、隔离与二次确认。
- §15 自动更新。版本号、代理、摘要、路径校验、展示及异常拒绝按 §15.1–4。发布另见 §7.3。
- §16 命令层使用 #[tauri::command(async)]。涉及 IPC 同查 docs/ipc.md。
- §17 GUI 新建或重构先按原约定渲染预览。有设计不确定性时至少提供三版截图，待用户选定再正式实现。机械调整沿用豁免。
- §18 两个 React 入口分开构建，控件、交互和边界同查 docs/frontend.md。§19 战役控制面板见 docs/companion-launcher.md。
