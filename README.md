# Help desk bot demo

A support bot that answers only from a set of help articles, shows the sentence it used, and refuses when the articles don't cover the question. The store, Wrenfield Electronics, is made up.

**Live demo:** https://zeyadmm.github.io/help-desk-bot-demo/

## Test results

| Run | Score |
| --- | --- |
| First run, 40 questions, before any fixes | 24 of 40 |
| Same 40 questions, after the fixes | 38 of 40 |
| 20 new questions, written before the fixes and run once after them | 17 of 20 |

The last score is the fair one. The page lists every miss.

## How it works

- `engine.js` holds the 12 articles, the search and all 60 test questions. It is plain JavaScript with no dependencies.
- Search is BM25-style keyword scoring on single sentences, with hand-written synonyms and a few rules.
- It refuses when too little of the question is covered by one article.
- Everything runs in the browser. Nothing you type is sent anywhere.

## Limits

- There is no language model and no search by meaning, so unusual wording can miss.
- It quotes one sentence. It can't combine two articles or hold a long conversation.
- The articles and the test questions were written for this demo, so real customer questions will be harder.

For a Python version with embeddings, re-ranking and claim checking, see [rag-eval-pipeline](https://github.com/ZeyadMM/rag-eval-pipeline).

Made with AI coding tools.
