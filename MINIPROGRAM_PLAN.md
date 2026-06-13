# 水产动物疫病诊断微信小程序 - 开发计划

**文档版本**: v2.1  
**创建日期**: 2026-06-01  
**最后更新**: 2026-06-01  
**项目状态**: 开发中

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术架构](#2-技术架构)
3. [云开发方案](#3-云开发方案)
4. [AI分析架构](#4-ai分析架构)
5. [云数据库设计](#5-云数据库设计)
6. [云函数清单](#6-云函数清单)
7. [页面清单](#7-页面清单)
8. [咨询表单设计](#8-咨询表单设计)
9. [知识库后台](#9-知识库后台)
10. [开发进度](#10-开发进度)

---

## 1. 项目概述

### 1.1 项目背景

基于鱼虾类水产疫病咨询场景，开发微信小程序 + 知识库后台。客户通过手机端提交咨询（含检测报告PDF、样品照片、水质参数等），AI模型自动分析并生成诊断报告，分析数据积累到知识库供后续诊断参考。

### 1.2 项目目标

| 目标 | 说明 |
|------|------|
| **移动端便捷** | 手机随时上传报告、照片，填写咨询表单 |
| **AI智能分析** | Qwen3.6-plus 多模态模型分析PDF+照片，生成诊断报告 |
| **知识库积累** | 客户数据 → AI分析 → 知识库 → 优化后续诊断 |
| **表单友好** | 大量下拉点选，减少手动输入 |
| **零服务器** | 微信云开发，无需自建服务器 |

### 1.3 技术选型

| 项目 | 选择 |
|------|------|
| 小程序框架 | 微信小程序原生 |
| 后端 | 微信云开发（云函数+云数据库+云存储） |
| AI模型 | Qwen3.6-plus（多模态推理） |
| 知识库后台 | React + shadcn/ui + Vite |
| 部署 | 云函数（微信）+ Vercel（后台前端） |
| AppID | `wxe9bc076d0f1d8c92` |
| 调试工具 | 微信开发者工具 |

---

## 2. 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                        小程序端                              │
│  登录 · 咨询表单 · 文件上传 · 报告查看 · 知识库浏览           │
├─────────────────────────────────────────────────────────────┤
│                        云函数层                              │
│  login · createConsult · uploadFile · aiAnalyze             │
│  getConsultList · getConsultDetail · generateReportPdf      │
│  getKnowledgeList · updateKnowledge · auditKnowledge        │
├─────────────────────────────────────────────────────────────┤
│                        数据存储层                            │
│  云数据库（MongoDB）    云存储（S3兼容）                      │
│  users · consults · diagnoses · knowledge                   │
├─────────────────────────────────────────────────────────────┤
│                        AI服务层                              │
│  Qwen3.6-plus（多模态推理）    DeepSeek-V3（文本生成）        │
│  PDF OCR · 照片识别 · 诊断报告生成                            │
├─────────────────────────────────────────────────────────────┤
│                        知识库后台（Web）                     │
│  React + shadcn/ui · 知识管理 · 审核 · Excel导入             │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. 云开发方案

### 3.1 云数据库集合

#### users（用户）

| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| openid | String | 微信openid，唯一 |
| name | String | 昵称 |
| role | String | employee / admin / superadmin |
| createdAt | Date | 创建时间 |

#### consults（咨询 - 核心）

| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| userId | String | 关联用户 |
| speciesType | String | shrimp / fish |
| species | String | 具体品种 |
| farmingMode | String | 养殖模式 |
| area | String | 养殖面积 |
| stage | String | 养殖阶段 |
| density | String | 存塘密度 |
| symptoms | Array | 客户选择的外部症状ID |
| internalSymptoms | Array | 客户选择的内部症状ID |
| deathDate | String | 发病时间 |
| deathTrend | String | 死亡趋势 |
| dailyMortality | String | 日死亡率 |
| cumulativeMortality | String | 累计死亡率 |
| medications | Array | 用药列表 |
| hasTested | String | yes / no |
| testItems | Array | 检测项目 |
| waterTemp | Number | 水温 |
| ph | String | pH值 |
| dissolvedOxygen | String | 溶氧量 |
| reportFileId | String | PDF云文件ID |
| reportFileName | String | PDF文件名 |
| imageFileIds | Array | 样品照片云文件ID |
| pondImageFileIds | Array | 池塘照片云文件ID |
| status | String | pending / analyzing / completed / failed |
| aiAnalysisResult | Object | AI分析结果 |
| diagnosisPdfFileId | String | 诊断报告PDF云文件ID |
| diagnosisPdfUrl | String | 诊断报告PDF下载URL |
| createdAt | Date | 提交时间 |
| analyzedAt | Date | AI分析完成时间 |

#### diagnoses（诊断结果）

| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| consultId | String | 关联咨询 |
| disease | String | 确诊疫病 |
| diseaseName | String | 疫病名称 |
| severity | String | high / medium / low |
| ctResults | Array | Ct值检测结果 |
| visualSymptoms | Array | 视觉模型识别的症状 |
| advice | String | 处置建议 |
| reportHtml | String | HTML格式报告 |
| diagnosedBy | String | 人工诊断管理员 |
| diagnosedAt | Date | 诊断时间 |
| savedToKnowledge | Boolean | 是否已入库 |

#### knowledge（知识库）

| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| name | String | 疫病代号 |
| fullName | String | 完整名称 |
| category | String | virus / bacteria / parasite / other |
| ctRules | Object | Ct值判定规则 |
| hazardLevel | String | high / medium / low |
| symptoms | Array | 累计症状列表 |
| recommendations | Array | 累计处置建议列表 |
| source | String | ai / manual / official |
| status | String | pending / approved / rejected |
| analysisCount | Number | 分析次数 |
| lastAnalysisAt | Date | 最后分析时间 |
| createdAt | Date | 创建时间 |
| updatedAt | Date | 更新时间 |

### 3.2 云函数清单

| 云函数名 | 功能 | 状态 |
|----------|------|:----:|
| `login` | 微信登录 | ✅ |
| `createConsult` | 创建咨询 | ✅ |
| `uploadFile` | 上传文件到云存储 | ✅ |
| `getConsultList` | 咨询列表 | ✅ |
| `getConsultDetail` | 咨询详情 | ✅ |
| `downloadReport` | 获取诊断报告下载URL | ✅ |
| `aiAnalyze` | AI分析（核心） | ✅ |
| `generateReportPdf` | 生成HTML报告 | ✅ |
| `getKnowledgeList` | 知识库列表 | ✅ |
| `getKnowledgeDetail` | 知识详情 | ✅ |
| `createKnowledge` | 创建知识（小程序管理） | ✅ |
| `updateKnowledge` | 编辑知识（小程序管理） | ✅ |
| `auditKnowledge` | 审核知识（小程序管理） | ✅ |
| `importKnowledge` | 导入知识（后台） | ✅ |

---

## 4. AI分析架构

### 4.1 模型选型

| 分析内容 | 模型 | 原因 |
|----------|------|------|
| PDF文本提取（OCR） | Qwen3.6-plus | 强OCR能力，准确提取Ct值 |
| 照片症状识别 | Qwen3.6-plus | 多模态推理，识别体色/鳃部/甲壳异常 |
| 综合诊断报告 | Qwen3.6-plus | 统一模型，简化架构 |

### 4.2 AI分析流程

```
客户提交咨询
    ↓
aiAnalyze 云函数（异步触发）
    ↓
步骤1：PDF文本提取
    ├─ 从云存储下载PDF
    ├─ Qwen3.6-plus OCR提取：检测项目、Ct值、检测日期
    └─ 结构化输出
    ↓
步骤2：照片视觉分析
    ├─ 从云存储下载样品照片+池塘照片
    ├─ Qwen3.6-plus 视觉分析：
    │   Prompt: "识别水质异常、鱼虾外观症状..."
    └─ 提取识别到的症状
    ↓
步骤3：RAG检索知识库
    ├─ 从PDF提取疫病关键词
    ├─ 从照片识别的关键词检索知识库
    ├─ 获取历史数据：症状、处置建议、Ct规则
    └─ 组合为上下文
    ↓
步骤4：生成诊断报告
    ├─ 输入所有数据到 Qwen3.6-plus
    ├─ Prompt: "你是水产疫病诊断专家..."
    └─ 输出JSON：疫病、严重程度、处置建议
    ↓
步骤5：生成PDF报告
    ├─ 生成HTML报告模板
    ├─ Puppeteer渲染为PDF
    ├─ 上传到云存储
    └─ 更新consults状态
    ↓
步骤6：知识库自我学习
    ├─ 新疫病 → 创建知识条目（pending）
    ├─ 已有疫病 → 追加症状和建议
    └─ 更新分析次数
```

---

## 5. 页面清单

### 5.1 小程序端

| # | 页面 | 路径 | 角色 | 说明 |
|---|------|------|------|------|
| 1 | 登录 | `/pages/login/index` | 所有 | 微信授权登录 |
| 2 | 首页 | `/pages/index/index` | 所有 | 快捷入口 |
| 3 | 新建咨询-基础 | `/pages/consult/create-step1` | 客户 | 品种+养殖信息 |
| 4 | 新建咨询-症状 | `/pages/consult/create-step2` | 客户 | 症状多选 |
| 5 | 新建咨询-上传 | `/pages/consult/create-step3` | 客户 | 水质+上传资料 |
| 6 | 咨询列表 | `/pages/consult/list` | 所有 | 我的咨询记录 |
| 7 | 咨询详情 | `/pages/consult/detail` | 所有 | 诊断结果+处置建议 |
| 8 | 待诊断列表 | `/pages/admin/diagnosis/list` | 管理员 | 表格形式，待人工诊断 |
| 9 | 诊断录入 | `/pages/admin/diagnosis/input` | 管理员 | 输入诊断结果+入库 |
| 10 | 知识库管理 | `/pages/admin/knowledge/list` | 管理员 | 查看所有知识条目 |
| 11 | 知识编辑 | `/pages/admin/knowledge/edit` | 管理员 | 编辑知识条目 |
| 12 | 待审核知识 | `/pages/admin/knowledge/pending` | 管理员 | AI生成的知识，审核通过/拒绝 |
| 13 | 新增知识 | `/pages/admin/knowledge/add` | 管理员 | 手动创建知识条目 |
| 14 | 个人中心 | `/pages/profile/index` | 所有 | 用户信息 |

### 5.2 知识库后台（Web）

| # | 页面 | 路径 | 说明 |
|---|------|------|------|
| 1 | 登录 | `/login` | 管理员登录 |
| 2 | 仪表盘 | `/dashboard` | 数据概览 |
| 3 | 知识库列表 | `/knowledge` | 查看所有知识条目 |
| 4 | 知识编辑 | `/knowledge/edit/[id]` | 编辑知识条目 |
| 5 | 待审核 | `/knowledge/pending` | AI创建的知识，审核通过/拒绝 |
| 6 | Excel导入 | `/knowledge/import` | 批量导入 |
| 7 | 咨询管理 | `/consults` | 查看所有咨询 |

---

## 6. 咨询表单设计

### 6.1 交互流程（混合模式 - 3大步）

```
步骤1：基础信息 ──→ 步骤2：症状选择 ──→ 步骤3：水质+上传 ──→ 提交
  品种/模式/阶段      外观症状+内部症状     水温/pH/溶氧
  面积/存塘密度       (多选点选)            检测报告(PDF)
                      死亡情况             样品照片(最多9张)
                      用药历史             池塘照片(最多9张)
```

### 6.2 步骤1：基础信息

| 字段 | 控件 | 选项 |
|------|------|------|
| 养殖品种 | 二级联动选择器 | **虾类**：南美白对虾、斑节对虾、日本对虾<br>**鱼类**：草鱼、鲤鱼、鲫鱼、鲈鱼、石斑鱼、罗非鱼、大黄鱼、金鲳鱼 |
| 养殖模式 | 单选 | 土塘、高位池、工厂化、网箱、稻虾共作 |
| 养殖面积 | 下拉 | <1亩、1-5亩、5-10亩、10-30亩、30-50亩、>50亩 |
| 养殖阶段 | 下拉 | 苗期(0-20天)、幼虾/鱼种期、中期、后期、上市期 |
| 存塘密度 | 下拉 | 低密度、中密度、高密度、超高密度 |

### 6.3 步骤2：症状选择

详见 `data/shrimp-symptoms.js` 和 `data/fish-symptoms.js`

### 6.4 步骤3：水质+上传

| 字段 | 控件 | 选项 |
|------|------|------|
| 水温 | 数字输入 | ℃ |
| pH | 下拉 | <6.0、6.0-6.5、6.5-7.0、7.0-7.5、7.5-8.0、8.0-8.5、>8.5 |
| 溶氧 | 下拉 | <2mg/L、2-4mg/L、4-6mg/L、6-8mg/L、>8mg/L |
| 检测报告 | 文件选择器 | 支持PDF，可上传1个 |
| 样品照片 | 图片选择器 | 支持JPG/PNG，可上传最多9张 |
| 池塘照片 | 图片选择器 | 支持JPG/PNG，可上传最多9张 |

---

## 7. 知识库后台

### 7.1 技术栈

| 项目 | 方案 |
|------|------|
| 前端 | React + shadcn/ui + Vite |
| 后端 | 云函数（与小程序共享） |
| 数据库 | 云数据库（与小程序共享） |
| 部署 | Vercel（免费） |

### 7.2 功能说明

| 功能 | 说明 |
|------|------|
| 知识列表 | 查看所有知识条目，搜索/筛选/分页 |
| 知识编辑 | 编辑疫病名称、Ct规则、处置建议、危害等级 |
| 待审核 | AI自动创建的知识条目，审核通过/拒绝 |
| Excel导入 | 批量导入官方标准数据 |
| 统计 | 知识使用统计、分析次数统计 |

---

## 8. 开发进度

| 阶段 | 内容 | 状态 |
|------|------|:----:|
| 小程序基础 | 页面结构、数据文件、工具类 | ✅ |
| 云函数基础 | login、createConsult、uploadFile | ✅ |
| 云函数查询 | getConsultList、getConsultDetail | ✅ |
| AI分析 | aiAnalyze（PDF+照片+Qwen3.6-plus） | ✅ |
| 报告生成 | generateReportPdf | ✅ |
| 知识库云函数 | getKnowledgeList、getKnowledgeDetail | ✅ |
| 管理云函数 | updateKnowledge、auditKnowledge、importKnowledge、createKnowledge | ✅ |
| 小程序改造 | request → cloud.callFunction | ✅ |
| 症状页面修复 | 状态保留问题修复 | ✅ |
| 知识库页面调整 | 移除客户知识库，改为管理员知识库管理 | ✅ |
| 知识库管理页面 | list、edit、pending、add | ✅ |
| 知识库后台（Web） | React项目 + 页面 | ⏳ |
| 知识库后台 | React项目 + 页面 | ⏳ |
| 症状页面修复 | 流程栏样式 + 点选反馈 | ⏳ |

---

**文档结束**
