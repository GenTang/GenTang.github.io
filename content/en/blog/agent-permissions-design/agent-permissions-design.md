---
published: 2026-12-15
updated: 2026-12-15
summary: "Agent permission design should assume that models can make mistakes. Permissions must remain effective when a model misunderstands a task or is misled by external content."
topic: "Agent security"
---

# How should Agent permissions be designed?

> **Key Takeaways / TL;DR**
>
> **Question**: Do permission controls remain effective when a model misunderstands a task or is misled by external content?
>
> **Method**: Combine input filtering, runtime permission checks, and sandbox isolation. Allow, ask, or deny according to established authorization.
>
> **Conclusion**: After approval, the system must enforce the approved scope and make it possible to check what the user approved, what the system allowed, and what actually happened.

## 1. Start with zero trust

Agent permission design should assume that the model may make mistakes. It may misunderstand the task, or be misled by external content. The permission system needs to remain effective in these situations.

When a user hands a piece of work to an Agent, what is granted is the permission to complete that work. Asking it to analyze the business does not mean allowing it to modify the business. Asking it to make recommendations does not mean allowing it to make commitments on behalf of the enterprise. The stronger the model's capabilities, the more necessary it is to make this distinction clear.

Zero trust provides a suitable starting point. NIST emphasizes that implicit trust should not be granted solely based on the location or ownership of an asset or account, and that resource access needs authentication and authorization. Applied to Agents, this means that an Agent should not be assumed to have the corresponding permissions merely because it was started by a user or deployed inside the enterprise. [NIST "Zero Trust Architecture"](https://csrc.nist.gov/pubs/sp/800/207/final)

In a short post discussing Agent security, Thomas LJ proposes that prompt injection filtering cannot alone serve as a security boundary, and that three layers of protection are needed: input filtering, runtime permission checks, and sandbox isolation. I think this division is worth drawing on. Input filtering may miss things, and the model's subsequent actions still need to be constrained. [Thomas LJ original post](https://x.com/thmslj/status/2123085537754157375)

![Input filtering, runtime permission checks, and sandbox isolation](./pic/figure-1.svg)

*Figure 1. Conceptual layers of protection, each with a distinct responsibility. Figure 2 expands runtime permission checks.*

## 2. Layer one, input filtering

For an Agent to do work, it must come into contact with external information. The documents, web pages, and messages it reads may provide useful facts, but they may also contain attempts to change the task. The system needs to distinguish where the content comes from and whether it is qualified to make these requests.

A document can help the Agent understand the business, but the document's author does not thereby gain the power to authorize on the user's behalf. Input filtering is responsible for identifying this type of risk and reducing the likelihood that external content misleads the Agent.

Filtering may miss things, so "no problem found" must not be treated as "allowed to execute." Even if the model accepts an erroneous instruction, the operation it proposes still needs to pass the next layer of checks.

## 3. Layer two, runtime permission checks

At the execution stage, the system needs to make a decision based on established authorization: allow, ask, or deny. The model can explain why it wants to do something, but a sufficient reason does not mean permission has already been obtained.

Thomas LJ's database example is very direct. For the same access to a database, reading, writing, and exporting have different impacts and cannot be handled with one blanket access permission.

| Action | Example policy |
|---|---|
| Read data | Allow |
| Write data | Require human approval |
| Change the schema or export data | Deny |

Here, "ask" means pausing before execution and obtaining approval from someone with the authority to approve. In the comments on the original post, kim reminds readers that who approves is just as important as what is approved. He suggests specifying the responsible approver for each type of operation and spot-checking approval results; otherwise, "ask" can easily become routine rubber-stamping. [Original post comments](https://x.com/thmslj/status/2123085537754157375)

Approval also has a cost. If confirmations are too frequent, users can easily fall into the habit of clicking mechanically. Without a clear view of the business context and the impact of an operation, users also find it hard to make effective judgments. OWASP likewise points out that the fatigue caused by a large number of approvals weakens reviewers' judgment. [OWASP prompt injection risk explanation](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)

Therefore, operations that have already been explicitly authorized should continue to execute according to the rules. Actions that expand the scope of authorization, change established boundaries, or have a larger impact should be subject to approval based on business risk. Users need to see clearly what is about to be executed, which objects are involved, and the scope and validity period of the approval. Repeatedly putting the same question to the user cannot fill a gap in permission design.

After the user clicks approve, the system still has a responsibility to enforce that authorization. Actions that have not been approved must not be executed first, and approved actions may only be carried out within the approved scope. If these restrictions still depend on the model voluntarily complying, the confirmation box has not solved the problem of execution constraints.

![Allow, ask, and deny in the authorization process](./pic/figure-2.svg)

*Figure 2. Conceptual authorization flow. Allow, ask, and deny follow established rules. Approval covers the action and scope shown. Execution remains subject to sandbox constraints.*

## 4. Layer three, sandbox isolation

Runtime permission checks need to identify actions and understand rules, and these steps may also fail. Sandbox isolation further restricts the resources a program can access, so that the execution environment itself bears part of the constraint.

Accepting a work assignment does not mean obtaining all the organization's authority. Enterprises restrict the materials and systems that employees and partners can access, and Agents need a similar scope. Resources outside the task should not be automatically open merely because they are on the same device or in the same organization.

An Agent can plan autonomously and can complete multiple steps in succession, but the extension of the work process should not expand permissions on its own. When its understanding of the task deviates, resource access must still obey established limits.

## 5. Make the layers work together, and verify them

The easiest confusion is to treat the existence of a layer as proof of overall security. Having input filtering does not mean malicious content will definitely be identified. Being constrained by a sandbox does not mean every business action within scope is reasonable. The design should state what each layer is responsible for and whether other constraints can continue to take effect after one layer misses something.

Acceptance testing should also not look only at whether the Agent completed the task or rejected a dangerous request. The former may be accompanied by unauthorized operations, and the latter may simply mean the model judged correctly this time. Checks should separately verify whether normal work can be completed, whether unauthorized operations are rejected, and whether restrictions remain effective after the execution method changes.

When a problem occurs, the organization should be able to find what the user approved, what the system allowed, and what actually happened. Otherwise, even if a large number of runtime records are retained, it is hard to use them to determine responsibility and improve rules.

For every Agent connected to a business, the same question can be asked: **When it is misled and is about to exceed its authority, who exactly stops it? What evidence do you have?**

## 6. finshield, zero-trust infrastructure for Agents

We position finshield as zero trust infrastructure for Agents. Our focus is whether the user's authorization can be put into effect in actual operation, especially whether constraints remain effective when the model makes a wrong judgment. For this reason, execution restrictions need to be independent of the model's own judgment.

For Agents that support integration, finshield imposes configured runtime constraints on the Agent execution process and its tools. An Agent can work autonomously within the authorized scope, while users leave their attention for matters that truly require a decision. Clarifying resource boundaries and then executing according to rules can reduce repeated questions caused by unclear permissions. When additional authorization is needed, someone with the authority to approve can then make the decision.

Beyond resource access, outbound information also needs to be managed. On configured, integrated request paths, finshield can record supported model interactions and, for sensitive text, remind, ask, or block according to policy. Enterprises can handle the relevant risks before sending, and can also review recorded interactions and handling results afterward. [finshield product description](https://finshield.finogeeks.club/en/overview/)

Business systems still need to be responsible for their own operational permissions and approval responsibilities. finshield works with these mechanisms to constrain the Agent's actual execution and the information flows that have been connected. The specific coverage depends on the platform, configuration, and integration method. We hope that when enterprises hand more work to Agents, they can still grasp what permissions they have granted and how those permissions are used.
