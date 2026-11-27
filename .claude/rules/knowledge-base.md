---
description: Knowledge base — write it without being asked, before finishing the work
---

# Knowledge Base

`.knowledge/` is the project's permanent engineering memory, tracked in git and shared by
everyone working in this repo. Keeping it current is **part of the work** — nobody should
have to ask for it.

## Read before you dig

Search `.knowledge/INDEX.md` **before** investigating a bug, choosing an approach, or
asking the user a question. The answer is often already recorded.

## Write before you report the task done

A task is not finished while what it taught is only in the chat. Write an entry whenever
any of these happened — same session, before the summary:

| What happened                                                          | Category                       |
| ---------------------------------------------------------------------- | ------------------------------ |
| A choice with a real alternative                                       | `decisions/`                   |
| The API, a package, Expo or the OS behaved differently than documented | `discoveries/`                 |
| Something I shipped was wrong and the user or a test caught it         | `mistakes/`                    |
| A structure worth repeating on the next screen                         | `patterns/`                    |
| A non-obvious behaviour of a module others will touch                  | `modules/`                     |
| A stub, a workaround, or work blocked on someone else                  | `tech_debt/` (+ `REGISTER.md`) |
| A trap that will bite the next person                                  | `warnings/`                    |
| A concrete fix worth replaying                                         | `solutions/`                   |
| What a working session actually produced                               | `sessions/`                    |

One file per fact, kebab-case name, and a line added to `INDEX.md` in the same change —
an entry no index points at does not exist.

## How an entry reads

- Tag every claim **Fact / Verified conclusion / Assumption / Unknown**. Never record an
  assumption as a fact; say plainly when something is unverified.
- Include the evidence: the request and response, the error text, the file and line.
- Date what is dated, as an absolute date.
- Link related entries with `[[entry-name]]`.
- Record what was rejected and why, not only what was chosen.
- Short enough to read in a minute. Long form belongs in `docs/`.

## Forbidden

- Finishing a task that produced a discovery, decision or mistake without an entry.
- Writing an entry and not indexing it.
- Storing a guess as a fact, or an entry with no evidence.
- Anything secret outside `.knowledge/local/` (gitignored).
- Re-recording what the code, git history, `docs/` or `CLAUDE.md` already states.
