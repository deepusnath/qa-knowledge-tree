# QA Knowledge Tree

An interactive tree for learning software testing from first principles, growing into Cybersecurity and AI.

**Open it:** https://deepusnath.github.io/qa-knowledge-tree/

## How it works

- 32 topics: 5 roots, 7 trunk principles, 9 QA branches, 5 Cybersecurity branches and 6 AI branches.
- Each topic has a core idea, its prerequisites and connections, an example, a misconception and a mastery check.
- Learners write an answer before they can see a strong one. A topic can be marked as mastered once its prerequisites are.
- Progress stays in each learner's browser. **My report** copies progress and answers to share with a lead.

Everything is readable at any time. Mastery controls the learning path, not who may work on what.

## Changing the content

All lessons are in `data.js`. Edit a node there and the page updates; no build step is needed.
When adding a node, also give it a position in `POS` and `FROM` at the top of `app.js`, and a place in `ORDER`.

## Safe practice

Practise security only on deliberately vulnerable training apps, or on systems you have written permission to test.
Security lists such as the OWASP Top 10 change; check owasp.org for the current edition.
