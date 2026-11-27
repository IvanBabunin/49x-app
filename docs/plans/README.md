# Plans

One file per non-trivial task, written before the code: `YYYY-MM-DD-NNN-<type>-<slug>-plan.md`
(e.g. `2026-11-13-002-chore-performance-plan.md`). Short tasks need no plan.

## Format

```markdown
---
title: 'feat: Orders list (APP-27)'
type: feat # feat | fix | chore | refactor
status: active # active | done | dropped
date: 2026-11-13
---

# feat: Orders list

**Task:** APP-27 · estimate · branch `Feat/APP-27-orders`

## Overview

What the user gets, in two or three sentences.

## Findings

What is true today, each tagged Fact / Assumption / Unknown, with the evidence
(file and line, request and response).

## Implementation units

1. **Step** — files touched → verify: test or check that proves it.
2. …

## Decisions

Choices with a real alternative: what was chosen, what was rejected, why, who decided.

## Risks

## Not verified

What still needs a device, a backend change or someone else.
```

Decisions and discoveries that outlive the task also go to `.knowledge/` (see
`.claude/rules/knowledge-base.md`).
