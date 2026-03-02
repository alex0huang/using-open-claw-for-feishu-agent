---
name: company-onepager
description: 获取上市公司实时财报 One Pager（业务、财务、亮点、风险）。使用 AKShare 真实数据，支持 A 股。当用户 @机器人 并提及公司名（如比亚迪、宁德时代、贵州茅台）时使用。
metadata:
  openclaw:
    emoji: 📊
    requires:
      bins: ["mcporter"]
---

# 公司财报 One Pager

获取上市公司**实时财报** One Pager，数据来自 AKShare（东方财富），非模型记忆。

## 何时使用

✅ **必须使用** 当用户：
- @机器人 + 公司名称（比亚迪、宁德时代、贵州茅台等）
- 问「XX 的财报」「XX One Pager」「XX 财务摘要」

❌ **不要使用** 当用户：
- 只是闲聊、不涉及具体公司
- 问的是美股/港股（当前仅支持 A 股）

## 命令

```bash
mcporter call feishu-financial.get_company_onepager company_name="公司名"
```

## 示例

```bash
# 比亚迪
mcporter call feishu-financial.get_company_onepager company_name=比亚迪

# 宁德时代
mcporter call feishu-financial.get_company_onepager company_name=宁德时代

# 贵州茅台
mcporter call feishu-financial.get_company_onepager company_name=贵州茅台
```

## 输出格式

返回 JSON，包含：
- `companyName` / `stockCode`：公司名、股票代码
- `business`：主营业务、核心产品、市场地位
- `financial`：营收、净利润、毛利率、ROE 等（**实时数据**）
- `highlights`：亮点
- `risks`：风险

## 回复用户时

将 JSON 转为易读的飞书消息格式，突出财务数据和亮点/风险。飞书不支持 markdown 表格，用列表呈现。
