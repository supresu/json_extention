# JSON String Formatter

- 选中文本或不选中直接处理整篇，从中提取字符串里的 JSON 并格式化展示
- 尝试标准 JSON 解析失败时，使用 JSON5 宽容解析
- 仍无法解析时，按括号与逗号进行缩进换行的回退格式化

## 使用
- 在 VS Code 中打开任意文本文件
- 选中包含 JSON 的字符串（或不选中直接处理整篇）
- 执行命令：提取并格式化字符串中的 JSON（json-formatter.extractAndFormat）
- 快捷键（macOS）：Cmd+Alt+B；（其他平台默认）：Ctrl+Alt+B
- 将在新文档中展示提取到的 JSON 结构，多个结果以 `---` 分隔

## 功能说明
- 可从原始文本、或被引号包裹并带转义的字符串中提取 JSON
- 对于不完全合法的 JSON（如单引号、尾逗号等），使用 JSON5 尝试解析
- 回退格式化不改变内容，仅通过缩进与换行提升可读性

## 开发
- 核心算法：[formatter.js](file:///Users/bytedance/Documents/trae_projects/json_extention/src/formatter.js)
- VS Code 集成命令：[extension.js](file:///Users/bytedance/Documents/trae_projects/json_extention/src/extension.js)
