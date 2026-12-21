---
published: 2026-12-21
updated: 2026-12-21
summary: "——AI 辅助的密码学代码审计"
seo_description: "加密解密正常，信息仍可能泄露。本文介绍 AI 辅助密码学代码审计的思路，完整发现与实验记录见 FinShield。"
topic: "AI 与安全"
---

# 加了密，为什么还会泄密？

> 本文为导读。完整文章已发布在 [FinShield 技术博客](https://finshield.finogeeks.club/zh-CN/blog/ai-crypto-code-audit.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=intro_top)，相关材料和过程见[实验记录](https://finshield.finogeeks.club/zh-CN/reference/ai-crypto-audit-record.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=record_top)。

![概念插图：闭合挂锁保护着文件夹，周围是文件与数据图标](./pic/cover.webp)

## 不能解密，不等于什么都不知道

一份资料已经加密，密钥也保管得很好。别人即使拿到文件，看到的也只是一串读不懂的字符。我们很容易因此认为，里面的信息已经安全了。但是这只是第一层安全。

比如，两份本来要保密的报价，金额恰好相同。如果它们加密后的结果也完全一样，收到这些数据的人虽然不知道具体金额，却能知道两份报价一致。他没有拿到密钥，也没有还原报价，但已经获得了本来无权知道的信息。

这类问题容易被功能测试遗漏，因为从表面上看，程序可以正常加密，持有密钥的人也可以正确解密，而没有密钥的人无法直接解密。所以，单靠这类功能测试，很难发现问题。

## 这次实验做了什么

我们选择 FATE 这个开源项目作为审计对象。它的目标是帮助不同机构在保护各自数据的前提下，协作计算或训练模型。隐私保护是它的重要目标，代码中也有大量密码学相关实现。

具体的做法是，先从密码学教材和论文中整理出 20 条检查规则，再让 AI 对照这些规则检查代码。例如，检查哪些值不能在同一把密钥下重复使用，以及生成密钥所用的随机数是否合适。对发现的重点问题，再继续查看这些代码在实际业务中怎么调用、处理什么数据、结果会发给谁，以及可能造成什么影响。最终整理出 8 项问题分析，其中 2 项还核查了业务调用。

## AI 改变了漏洞的风险

有了 AI，发现和分析这些问题的条件正在变化。原本高度依赖个人知识和经验的分析，现在可以得到工具的帮助。同样的工具，维护者能用，攻击者也能用。当发现、分析问题的门槛降低，所需时间减少，过去没有显现的风险，就可能更容易变成现实损失。

漏洞可能还是原来的漏洞，但发现和利用它的条件已经在变。以前没有出事，不是今天可以继续放着不管的理由。

两项重点问题的展开分析、其余问题的清单，以及材料与过程记录，都放在 FinShield：

- [继续阅读《加了密，为什么还会泄密？》](https://finshield.finogeeks.club/zh-CN/blog/ai-crypto-code-audit.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=intro_end)
- [查看实验记录与材料目录](https://finshield.finogeeks.club/zh-CN/reference/ai-crypto-audit-record.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=record_end)
