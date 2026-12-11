# 足迹成片 Footprint Vlog

**AI 旅行 vlog 概念原型：把一次旅行的照片和视频整理成按路线展开的故事，每一处剪辑都说明理由**

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2EA043?logo=github)](https://xi2618zh-s.github.io/footprint-vlog-demo/)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/build-none-lightgrey)
![Product prototype](https://img.shields.io/badge/type-product%20prototype-8250DF)

[English](README.md) | 简体中文

**[▶ 打开在线演示](https://xi2618zh-s.github.io/footprint-vlog-demo/)** · 无需登录

旅行回来，大多数人手机和相机里有几百个照片、实况和视频，却很少真的剪出来。这个可点击原型设计了一个 AI 功能：利用素材自带的拍摄时间和地点，整理出按站排列的故事线，再选一种讲法自动剪成竖屏 vlog，并解释每一个选择，让用户始终掌握主导权。

<p align="center">
  <img src="docs/assets/demo-flow.gif" width="300" alt="完整流程：首页、确认范围、AI 整理、故事线、风格、生成、预览、导出">
  &nbsp;&nbsp;
  <img src="docs/assets/00-overview.png" width="520" alt="故事线页面与演示说明面板">
</p>

## 亮点

- **按路线组织：** 按拍摄时间和地点把素材分成一站一站；没有 GPS 的相机视频按时间戳放到路线上。
- **选择可解释：** 每个镜头都说明为什么入选；视频还说明从原片中截取了哪几秒、为什么。任何选择都能一步替换。
- **同一素材四种讲法：** 路线记录、情绪短片、节奏混剪、主题讲述。切换讲法会同时重建故事线和预览。
- **播放器里展示剪辑理由：** 同一站内硬切，运动方向一致用甩镜，换地点用地图移动，有原声时音乐自动压低。
- **文字有依据：** 感受只用用户自己的话；事实类字幕标注来源并需要确认。没有 AI 配音，也没有生成图像。
- **异常流程是真实流程：** 没检测到旅行、照片无定位、相机时间不准、素材太少、生成中断、存储不足。

> 演示中的“照片”是 SVG 插画，所有 AI 结果都是预设的模拟数据，没有调用真实模型。本作品为概念演示，放在一个虚构的通用视频编辑 App（“Vlog Studio”）界面中呈现使用场景。

| 按站排列的故事线 | 为什么选这段 |
|:---:|:---:|
| <img src="docs/assets/02-story-route.png" width="260" alt="按站排列的故事线"> | <img src="docs/assets/03-why-clip.png" width="260" alt="为什么选这段"> |
| **情绪短片模式** | **带剪辑理由的预览** |
| <img src="docs/assets/04-story-mood.png" width="260" alt="情绪短片模式"> | <img src="docs/assets/08-preview-move.png" width="260" alt="带剪辑理由的预览"> |

## 四种讲法

| 讲法 | 结构 | 文字层 | 用户输入 |
|---|---|---|---|
| 路线记录（默认） | 按时间一站一站 | 地名和日期 | 无 |
| 情绪短片 | 四幕，按情绪选镜头 | 用户自己的一句话；AI 只描述画面 | 一句真实感受 |
| 节奏混剪 | 按节拍和运动强度剪切 | 几乎没有 | 无 |
| 主题讲述 | 每段一个观点，素材作证据 | 带来源的说明字幕 | 确认事实 |

## 用户流程

```mermaid
flowchart LR
    A["首页：旅行卡片"] --> B["确认范围"]
    B --> C["AI 整理素材"]
    C --> D["故事线 + 讲法"]
    D --> E["时长与风格"]
    E --> F["生成"]
    F --> G["预览与调整"]
    G --> H["导出与分享"]
```

故事线是核心页面：用户调整的是故事，而不是时间轴。每一站都可以单独偏向人物或风景，需要逐帧控制的内容交给完整剪辑器。

## 演示场景

在桌面端，手机旁边的演示面板可以切换场景、跳到任意步骤，并显示当前页面的设计说明。也可以在演示地址后加 hash 直接打开某个场景：

| 分组 | 场景 | Hash |
|---|---|---|
| | 正常流程 | （无） |
| 素材问题 | 没检测到旅行 | `#notrip` |
| | 照片没有定位 | `#nogps` |
| | 相机时间不准 | `#clock` |
| | 素材太少 | `#few` |
| 运行问题 | 生成失败 | `#fail` |
| | 存储空间不足 | `#storage` |

## 快速开始

纯静态页面，没有依赖，也不需要构建。

```bash
git clone https://github.com/xi2618zh-s/footprint-vlog-demo.git
cd footprint-vlog-demo
python -m http.server 8765 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8765>。

## 目录结构

```text
index.html        手机外框和演示面板
css/style.css     样式
js/scenes.js      SVG 插画和路线地图
js/data.js        模拟旅行数据、讲法和音乐
js/app.js         页面、交互和预览播放器
docs/assets/      README 中使用的截图和流程 GIF
```

不加载任何外部 CDN、字体或图片，在中国大陆网络下也能打开。
