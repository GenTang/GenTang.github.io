---
published: 2026-12-21
updated: 2026-12-21
summary: "—AI-assisted audit of cryptographic code"
seo_description: "Encryption and decryption can work while information still leaks. This introduction outlines an AI-assisted code audit; the full findings and experiment records are on FinShield."
topic: "AI and security"
---

# Encrypted—So Why Is Information Still Leaking?

> This is an introduction. Read the full article on the [FinShield technical blog](https://finshield.finogeeks.club/en/blog/ai-crypto-code-audit.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=intro_top) and see the [experiment record](https://finshield.finogeeks.club/en/reference/ai-crypto-audit-record.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=record_top) for the materials and process.

![Concept illustration: a closed padlock protects a folder, surrounded by document and data symbols](./pic/cover.webp)

## Being unable to decrypt does not mean knowing nothing

A document has been encrypted, and its key is well protected. Even if someone else gets the file, all they see is a string of unreadable characters. It is easy to conclude that the information inside is safe. But this is only the first layer of security.

Suppose two confidential price quotes happen to be for the same amount. If their encrypted results are also identical, someone who receives the data can tell that the two quotes match, even without knowing the exact amount. They have neither obtained the key nor recovered the quotes, but they have already learned something they were not entitled to know.

Functional tests can easily miss this kind of problem. On the surface, the program encrypts normally, someone with the key can decrypt correctly, and someone without it cannot decrypt directly. Tests that check only these functions therefore have a hard time finding the problem.

## What we did in this experiment

We chose the open-source project FATE for the audit. It aims to help institutions compute together or train models while protecting their respective data. Privacy protection is one of its main goals, and its code contains many cryptographic implementations.

We first compiled 20 checking rules from cryptography textbooks and papers, then asked AI to check the code against them. For example, we checked which values must not be reused under the same key, and whether the random numbers used to generate keys were suitable. For the main issues found, we then looked at how the code was called in the actual application, what data it processed, who received the results, and what effects the issues might have. We ended up with analyses of 8 issues. For 2 of them, we also checked the application call paths.

## AI changes the risk posed by vulnerabilities

AI is changing the conditions for finding and analyzing these issues. Analysis that once depended heavily on an individual's knowledge and experience can now be assisted by tools. Maintainers can use these tools, and so can attackers. As finding and analyzing problems becomes easier and takes less time, risks that have not previously emerged may more readily turn into real losses.

The vulnerabilities may be the same ones as before, but the conditions for finding and exploiting them are changing. The fact that nothing went wrong in the past is no reason to leave them unaddressed today.

The detailed analysis of the two main issues, the remaining findings, and the materials and process records are on FinShield:

- [Continue reading: Encrypted—So Why Is Information Still Leaking?](https://finshield.finogeeks.club/en/blog/ai-crypto-code-audit.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=intro_end)
- [View the experiment record and source inventory](https://finshield.finogeeks.club/en/reference/ai-crypto-audit-record.html?utm_source=gentang&utm_medium=referral&utm_campaign=ai_crypto_code_audit&utm_content=record_end)
