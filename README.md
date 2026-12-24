# SC2Miyin Launcher · 弥音启动器

> 用 Rust 写的《星际争霸 II》**战役与补丁管理器**。产品形态借鉴 [HMCL](https://github.com/HMCL-dev/HMCL) 的「启动器即管理中心」思路。

[![CI](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/actions/workflows/ci.yml/badge.svg)](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/yinyuhang121-bit/SC2Miyin-Launcher?label=release)](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/releases)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

---

## 弥音 2.0 社区版

[下载 Windows 64 位绿色版](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/releases/latest) · [2.0.4 更新说明](docs/release-notes/v2.0.4.md) · [2.0 功能介绍](docs/release-notes/v2.0.0.md) · [原版项目](https://github.com/SuperQuail/SC2Miyin-Launcher)

感谢原作者**唐天**开发弥音启动器。本仓库独立维护社区版，保留原项目的 [MIT 许可证](LICENSE) 与[第三方素材说明](ui/public/NOTICE.md)。

- 打开「战役库」，可在左栏按种族、作者或系列筛选，也可搜索别名、版本和压缩包名。在中间选择作品和版本后，右栏可查看详情、获取资源、复制提取码和观看 SC2绝迹 实况。
- 下载后，在「战役」或「自制战役」导入压缩包或文件夹。首次打开可跟随引导了解导入、启用和管理 Mod 的方法。
- 原版 1.x 用户请先退出旧版，备份游戏存档和启动器数据，手动下载一次本仓库的绿色版。保留原数据目录，解压后运行 `SC2Miyin-Launcher.exe`。
- 从 2.0 起，启动时会检查本仓库的正式发行版，也可在「设置 → 更新 → 重新检查」手动查询。只提交源码不会触发更新提醒。

> [!WARNING]
> **新安装默认开启存档隔离，普通模式和增强模式共用设置。** 首次归组前已有的进度会归入「原版」，并在数据目录的 `save-original/` 留一份独立备份。启动器不会在启动时移走存档。请先退出游戏，再从目标战役页启动。切组时，各账号、区服的全部 `.SC2Save` 按原目录保留，Banks 进度整套保留。
>
> 升级保留原开关。旧版仅隔离 Banks 的用户如需同时管理游戏存档，请先备份，在增强模式的「设置 → 存档」中关闭后重新开启。缺少隔离记录但已有旧分组或安装记录时，请先核对存档归属，再手动开启。

## 它解决什么问题

玩家自制战役的现实是：**同一个战役有七八个版本、几十个补丁**，装第二个就得删第一个；
补丁要手动覆盖到 `Mods/`，想撤销只能重装；包格式五花八门，一大半根本不是 CCM 包。

| 痛点 | 这个启动器的做法 |
| --- | --- |
| 版本互相覆盖 | **战役库**：同一战役多版本共存，随时切换，库在软件目录里不污染游戏 |
| 补丁装了就撤不掉 | **分层合成**：补丁是覆盖层，不复制本体，按优先级叠加，关掉即撤销 |
| 包格式看不懂 | **任意打包形式**：zip / 7z / rar / tar… 直接导入，不用转格式 |
| 不知道是哪个战役的包 | **归属判定链**：元数据 → 包内路径 → 地图内依赖声明 → 地图文件名，认不出就问你 |

## 特性

- 🎯 **自动识别战役归属** —— 优先读包内元数据；没有元数据时读地图内部的依赖声明
  （暴雪自己的依赖系统，`.SC2Map` 里的 `DocumentHeader`）；再退回地图名前缀。
  **每一层都会告诉你是凭什么判的**，认不出来绝不瞎猜，会请你选。
- 📦 **导入战役包**。支持 ZIP、7z、RAR 等压缩包和已解压的目录。
  启动器可根据包内路径、地图依赖和元数据推断所属战役。
- 🧩 **补丁系统** —— 覆盖层 + 优先级 + 快捷开关。声明了依赖的补丁可自动匹配，
  没声明的只能手动挂（这是现实里的常态）。
- 💾 **省空间且可恢复** —— 补丁全程只存一份；铺进游戏的文件全部记账，撤下即还原。
  最坏情况是「多留几个文件」，而不是「官方战役没了」。
- 📤 **导出 CCM 兼容包** —— 我们自己的数据全放在 `Miyin/` 子目录里，
  CCM 读不到也不冲突；可以把补丁一起带走。
- ✏️ **元数据可编辑** —— 名称 / 作者 / 注册 ID / 描述都能改，只改启动器记录，不动包内容。
- 🎨 界面参考 HMCL 的视觉语言（Material 3 + 蓝色主色 + 大圆角卡片）。

## 快速开始

从 [Releases](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/releases) 下载
`SC2Miyin-Launcher-<版本>-win64.zip`，解压到普通文件夹后双击 `SC2Miyin-Launcher.exe`。

- **免安装**，绿色版压缩包包含启动器和 [metadata 编写约定](docs/metadata.md)。战役库默认位于星际争霸 II 安装目录同级的 `miyin_launcher_data/`。
- 首次启动会自动从注册表找星际争霸 II；找不到就在「设置」里手动指定游戏根目录。
- **升级只替换 exe**。默认检查正式版。如需测试版，在「设置 → 更新」勾选「接收预发行版本」，再点「保存网络设置」。
- 直接把压缩包**拖进窗口**也能导入。地图和模组支持单文件及组件目录两种形态。通过对应页面的「从文件夹导入…」可选择整个 `.SC2Map` 或 `.SC2Mod` 目录。
- **分卷导入**。将同一包的所有卷下载到同一文件夹，保留原文件名。支持 `.7z.001`、`.zip.001`、`.part1.rar` 或 `.part01.rar`、`.z01` 配 `.zip`、`.r00` 配 `.rar`。任选一卷即可，也可以把整组拖入安装页。一次混选多个包时，同组分卷只预检一次。
- 战役和自制战役用安装页，独立模组用「模组 → 导入模组包」。在「管理此 Mod」里，普通补丁用「补丁管理」，完整更新包和弥音增量 ZIP 用「版本管理」。这两个管理页每次只接收一组。
- 缺卷时先补齐，再点「重新检测」。若按钮注明「重新检测并导入」，通过后会直接导入。加密战役包、模组、普通补丁和完整更新包按提示输入密码。弥音增量包沿用未加密 ZIP 格式。若校验失败，请确认尾卷已下载完成、各卷来自同一版本。

### 管理已导入的 Mod

默认显示战役、自制战役、快捷键设置、战役库和设置。打开「设置 → 增强模式」可以显示模组、存档和开发入口。隐藏这些入口不会停用存档隔离。首次启动时介绍导入方法，第一次成功导入 Mod 后介绍选择、启用和管理入口。战役库和快捷键设置各有首次使用引导。

打开战役或自制战役，选择卡片，点击「管理此 Mod」。首次进入时，页签下方会显示五步引导。点击「下一步」「上一步」可切换页面，也可以直接点击想了解的页签。完成或跳过后不再自动显示。五组引导都能从「设置 → 重看引导」重新打开。

- **基本信息**可以修改名称、作者和简介。
- **补丁管理**支持拖入单个 .SC2Mod 文件、补丁压缩包或文件夹。导入时只为当前 Mod 启用，优先级数值越大越优先。移除补丁后，补丁库仍保留一份。
- **版本管理**支持拖入完整更新包和弥音增量包。完整包需要标明版本，增量包必须适用于当前版本。核对作品和版本后确认，当前版会保留。聚合包还可以选中间版本。退出游戏后，更新和切换版本均保留原有启用状态。
- **说明与指令**保留作者的原文。打开这个页面时，弥音会在后台查找游戏内的作弊码、玩法指令和调试指令。可以按指令、效果或关卡搜索，点「复制」后在游戏里输入，带参数的指令还需补上参数。调试指令默认收起，可能仅在特定条件下有效。
- 扫描结果保存在本机。切换版本或调整补丁后，弥音会核对当前文件。也可手动点「重新扫描」。动态生成的指令可能无法识别，实际效果以游戏为准。
- 删除当前版本时可选择接替版本。删除最后一个版本等于移除整个 Mod。战役卡片上的删除操作会移除该 Mod 及其所有历史版本，保留玩家存档和外部下载的原包。

## 从源码构建

```bash
# 前端
pnpm -C ui install
pnpm -C ui build

# 桌面版（release 必须带 custom-protocol，否则不会内嵌前端）
cargo build --release -p miyin-launcher --features custom-protocol
# 产物为 target/release/miyin-launcher.exe
```

调试运行需要先起 dev server（debug 版连 `http://localhost:5183`）：

```bash
pnpm -C ui dev            # 另开一个终端
cargo run -p miyin-launcher
```

只跑前端（浏览器演示模式，自带示例数据，不需要桌面壳）：

```bash
pnpm -C ui dev
```

## 质量门禁

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace
pnpm -C ui test
pnpm -C ui build            # 含 TypeScript 类型检查
python scripts/check-ipc.py
```

CI 在 `main` 上跑，见 [.github/workflows/ci.yml](.github/workflows/ci.yml)。

## 分支模型

| 分支 | 用途 |
| --- | --- |
| `main` | 唯一长期分支：日常开发 + 稳定发布 |
| `feat/*` `fix/*` `chore/*` `docs/*` | 短分支，PR 到 main，合并后删除 |

## 维护者如何发布下一版

1. 在 `Cargo.toml`、`ui/package.json` 和 `src-tauri/tauri.conf.json` 同步设置更高的版本号，例如 `2.0.1`，并更新 `Cargo.lock`。将说明保存到 `docs/release-notes/v2.0.1.md`。如需在新版首次启动时展示说明，同步修改[启动公告](docs/startup-announcements.md)，使用新的公告 ID 和版本范围。
2. 完成测试后，在本仓库为验证通过的提交创建对应的 `v2.0.1` 标签。已启用的 Release 工作流会校对版本、打包并创建发行版。手动发布也可以，须将 `SC2Miyin-Launcher-2.0.1-win64.zip` 作为附件，压缩包根目录放 `SC2Miyin-Launcher.exe` 和随附文档。
3. 到[发行页](https://github.com/yinyuhang121-bit/SC2Miyin-Launcher/releases)确认新版已公开，标签和附件版本相符。草稿不会推送给玩家，预发行仅面向开启该选项的用户。请用新版本号发布后续修订，避免同名覆盖已分发的包。

启动器默认在打开时检查一次。只推送提交、只改版本号或只有标签而没有公开 Release，均不会发出更新提示。

## 项目结构

```text
crates/miyin-core/     领域核心：不含任何 GUI 依赖
  sc2/                 安装发现（注册表 / .build.info）
  campaign/            包格式：元数据、预检、归属判定、任意打包形式
  library/             战役库：多版本、补丁合成、启用回滚、导出
src-tauri/             桌面壳：只做状态持有与命令转发
ui/                    React + TypeScript 前端
docs/                  格式规范与发行说明
```

**依赖方向不可违反**：`miyin-core` ← `src-tauri` ← `ui`。
核心层不依赖 GUI、不弹窗、不自己去读配置目录。

## 文档

- [战役包打包指南](docs/package-authoring.md) —— 编写 `metadata.json`、填写简介和声明说明文档的示例
- [战役包 / 补丁包格式规范](docs/package-format.md) —— 兼容 CCM 与枢纽标准，
  扩展放在 `miyin` 命名空间
- [发行说明](docs/release-notes/)
- [AGENTS.md](AGENTS.md) —— 项目约定（含 SC2 领域知识与踩过的坑）

## 授权与合规

代码以 [MIT](LICENSE) 授权。

战役封面、主 Logo 和背景的版权归 Blizzard Entertainment, Inc. 所有，仅用于识别战役。弥音立绘由原项目作者提供。第三方美术与战役资源不属于本项目代码的 MIT 许可范围，详见[第三方素材说明](ui/public/NOTICE.md)。

本项目不提供、不分发游戏本体，不绕过任何授权校验，也不内置盗版资源站。
