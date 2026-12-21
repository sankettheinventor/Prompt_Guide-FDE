---
title: Forward-deployed engineering case studies
summary: Real-world system case studies written up as HLD, LLD and TDD, with the Claude prompts used at each step
---

# Forward-deployed engineering case studies

A forward-deployed engineer (FDE) works inside a customer's problem: understanding a messy real system, designing a fix, and shipping it. This section collects case studies written up the way an FDE would hand them over, so anyone learning to lead such projects can follow the reasoning end to end.

## What each case study contains

1. **Problem and context**: who has the problem, what it costs, the constraints.
2. **High-level design (HLD)**: components, data flows, trade-offs.
3. **Low-level design (LLD)**: schemas, APIs, failure handling.
4. **Technical design document (TDD)**: the build plan and test plan.
5. **Prompts used**: the library prompts and run files used at each step, so the work can be reproduced.

## Planned next

A guidebook of FDE fundamentals (one concept per page: what it is, why it's used, when to choose it, how to add it, and a worked example), and per-task Claude instruction files, such as safely copying a live legacy database to study its schema.

## Case studies

| Case study | Status |
|---|---|
| [Cold Chain Logistics AI Assistant](case-studies/cold-chain-logistics-ai-assistant/README.md) | In preparation |
