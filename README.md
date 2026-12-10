<p align="center">
  <img src="icons/icon-128.png" width="72" height="72" alt="简红扩展图标">
</p>

<h1 align="center">简红</h1>

<p align="center"><strong>小红书评论过滤是简红的第一个功能。</strong></p>

<p align="center">简红可识别推广引流和 @点点 互动请求。默认给疑似评论加标签，折叠高分评论和回复，也可在设置里整串隐藏。</p>

<p align="center">
  <a href="https://github.com/JDChi/jev-rednote/releases/latest"><strong>下载 Chrome 扩展</strong></a>
  ·
  <a href="#安装与配置">安装与配置</a>
</p>

<p align="center">适用于桌面 Chrome · 需 TypeSafe API Key</p>

## 效果展示

<p align="center">
  <a href="docs/images/comments-suspected-promotion.png"><img src="docs/images/comments-suspected-promotion.png" width="100%" alt="小红书评论区中，一条评论上方显示黄色的疑似推广标签，原文和回复仍可阅读"></a>
</p>

<p align="center">疑似推广会标在原文上方，正文和回复照常可读。</p>

<p align="center"><strong>评论与回复展开时</strong>　｜　<strong>整串折叠示例</strong></p>

<p align="center">
  <a href="docs/images/comments-expanded.png"><img src="docs/images/comments-expanded.png" width="48%" align="top" alt="展开的点点互动请求及下方的点点回复"></a>
  <a href="docs/images/comments-folded.png"><img src="docs/images/comments-folded.png" width="48%" align="top" alt="折叠后只显示主评论信息和展开按钮，回复已收起"></a>
</p>

两张图展示不同评论的状态。默认折叠高分命中的主评论和回复，点击「展开」即可查看整串。

设置里的「过滤强度」同时适用于推广引流和 @点点 互动请求。

| 档位 | 高分（≥ 0.95） | 疑似（≥ 0.75 且 < 0.95） |
| --- | --- | --- |
| 不隐藏（默认） | 整串折叠，可展开 | 加标签 |
| 隐藏高分 | 整串隐藏 | 加标签 |
| 隐藏含疑似 | 整串隐藏 | 整串隐藏 |

保存后，已打开的笔记会用已有分数更新显示。升级前开启了隐藏的用户会沿用「隐藏高分」。

## 安装与配置

1. **下载安装包。** 打开 [最新发布](https://github.com/JDChi/jev-rednote/releases/latest)，在 **Assets** 里下载 `jev-rednote-v*.zip` 并解压。
2. **加载扩展。** 在 Chrome 打开 `chrome://extensions`，开启「开发者模式」，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的目录。
3. **填入 Key 并保存。** 按 [TypeSafe 快速入门](https://docs.typesafe.ai/introduction/quickstart) 创建 API Key。点击 Chrome 工具栏里的扩展图标，填入 Key 后即可测试连接，点击「保存设置」后自动分析。

打开小红书网页版笔记即可体验。安装扩展前已打开的笔记需要刷新一次。下滑加载的主评论也会自动分析。清空 Key 并保存即可停止。

## 数据与隐私

保存 Key 后，扩展会把笔记标题和主评论正文发送给 TypeSafe。API Key 保存在本机的扩展设置中，调用时用于验证身份。分析会计入 TypeSafe API 用量，手动测试连接发送一条固定样本，也可能计入用量。详见 [隐私政策](PRIVACY.md)。

成功判定的分数在本机缓存 7 天。重新打开同一条评论时可以复用分数，省去一次 Jev 分析。卸载扩展会清除缓存。

<details>
<summary>工作原理</summary>

```mermaid
flowchart TD
    A["小红书加载主评论"] --> B["扩展读取评论"]
    B --> C["Jev 判断推广和点点请求"]
    C --> D["浏览器按分数标记、折叠或隐藏"]
```

启用评论响应监听时，Chrome 会在小红书标签页显示调试提示。扩展读取网页自己发出的主评论请求的响应，最多额外等待约 2 秒，再把原始响应交给网页。未接管响应时，扩展从页面读取主评论。判定失败或超时时显示原文。

</details>
