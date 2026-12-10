---
name: "邱宇作品集 — 2.5D Spatial Portfolio"
description: "基于 Nano Banana 多平面 2.5D 视差叙事、无卡片编辑排版的招聘向个人作品集"
colors:
  obsidian: "#141416"
  travertine: "#ece7dd"
  ivory: "#f3efe7"
  ivory-muted: "#d2ccc1"
  ink: "#181816"
  ink-muted: "#45423c"
  gold-sand: "#e2c799"
  project-violet: "#dcd0f5"
  project-blue: "#bddcf3"
  project-red: "#f2cfd4"
typography:
  cover-display:
    fontFamily: "Noto Sans SC Variable, sans-serif"
    fontSize: "clamp(5.2rem, min(16.5vw, 27dvh), 16.5rem)"
    fontWeight: 760
    lineHeight: 0.94
    letterSpacing: "0.12em"
  headline:
    fontFamily: "Noto Sans SC Variable, sans-serif"
    fontSize: "clamp(2rem, min(3.4vw, 5.3dvh), 3.45rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Noto Sans SC Variable, sans-serif"
    fontSize: "clamp(0.88rem, min(1.04vw, 1.85dvh), 1rem)"
    fontWeight: 400
    lineHeight: 1.66
  label:
    fontFamily: "Manrope Variable, Noto Sans SC Variable, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
---

# Design System: 邱宇作品集 (2.5D Multi-Plane Spatial Portfolio)

## Overview

**Creative North Star: "建筑空间里的编辑式作品档案"**

整站采用固定视口、共享 `16:9` 过扫（overscan）坐标栈的六幕 2.5D 多平面视差叙事，彻底摒弃通用卡片网格、悬浮胶囊导航栏与模板化区块堆叠：

1. **序幕封面 (`cover`, `0.00 - 0.14`)**：零顶部导航开场；巨幅标题「邱宇 / CHITOSE」夹层置于 `z-scene` 与 `z-mid` / `z-near` 前景建筑轮廓之间；左上角留白区直接建立身份（UI / UX 设计师 · 6 年经验 · 惠州）与设计主张。
2. **旗舰案例一：简鹿水印助手 (`watermark`, `0.20 - 0.34`)**：深紫灰建筑光学空间，左文右图非对称编排；真实未变形桌面端界面与三项可切换事实证据联动，可直达 `#/project/watermark`。
3. **旗舰案例二：简鹿人声分离 (`voice`, `0.40 - 0.54`)**：经由实心建筑立柱横向单向划过进入深钴蓝声学空间，翻转构图（左图右文），展示批处理工作流与三项真实界面证据，直达 `#/project/voice-separation`。
4. **旗舰案例三：小红书 AI 创作助手 (`xhs`, `0.60 - 0.72`)**：随顶部声学挡板抬升切入深暖红编辑空间，呈现五步连续 AI 创作流程、商业化闭环与真实截图，直达 `#/project/xhs-ai`。
5. **全部作品与 AI 实践 (`archive`, `0.78 - 0.86`)**：穿越前景门洞进入黑曜石展厅，以瑞士编辑细线台账（零卡片）索引其余 6 款真实产品（`电脑录屏`、`视频大师`、`吾记`、`豌豆便签`、`简鹿多开`、`音频剪辑`，含悬停实时界面预览）、2 个 AI 辅助开发项目（`World Cup Prediction`、`FPS Sensitivity Flight Deck`）与设计工具链。
6. **六年履历与日光终幕 (`finale`, `0.91 - 1.00`)**：对称青铜百叶门合拢切换至暖石灰华日光长廊；深炭墨字高对比度呈现六年三段工作经历、教育背景、无边框本人肖像、`953092385@qq.com`、GitHub 以及原生 `<dialog>` 完整简历与全部作品入口。

## Core Rules

- **Strictly No Card Grids & No Pill Navbars**：全站不使用圆角卡片网格、悬浮胶囊导航条、状态圆点或装饰性数字编号。滚动离开首屏后仅显现无底栏四角锚点（左上品牌回顶，右上「全部作品」与「完整简历」弹窗按钮）。
- **Real UI Never Warps**：所有软件产品截图（`*-showcase.png`、`*-fact-*.webp`、`projects/*`）保持原始比例完整呈现，绝不透视变形或虚构界面。
- **Truthfulness First**：个人背景、6 年工作经验、三段公司履历、教育背景、联系方式、9 个真实产品案例与 2 个 AI 辅助开发仓库严格遵循 `PRODUCT.md`，不虚构商业数据。
- **Natural High Contrast & Height-Aware Scaling**：所有字号与留白同时响应视口宽度与高度（`min(vw, dvh)`），确保 `1440x900`、`1366x768` 与 `390x844` 均无裁切，文本对比度稳定满足 WCAG 2.1 标准。
- **Monograph Detail Pages (`#/project/{slug}`)**：全部 9 个详情页升级为「深玄武岩首屏与设计判断 -> 暖石灰华原比例图集 -> 双向上下案例导航」的连续出版物结构，保持 GitHub Pages Hash 路由兼容。
