---
architecture:
  nodes:
    - { id: ui, label: React 19 app, sub: map · answers · wiki, col: 0, row: 0, tone: client }
    - { id: api, label: FastAPI server, sub: sign-in · limits · jobs, col: 1, row: 0 }
    - { id: gh, label: GitHub API, sub: one archive per commit, col: 2, row: 0, tone: ext }
    - { id: cite, label: Citation check, sub: drops what it can't match, col: 0, row: 1 }
    - { id: llm, label: Language models, sub: 'six, each backing the next', col: 1, row: 1, tone: ext }
    - { id: search, label: Search, sub: ranks pieces of code, col: 2, row: 1 }
    - { id: db, label: PostgreSQL, sub: files · imports · pgvector, col: 2, row: 2, tone: data }
  edges:
    - [ui, api]
    - [api, gh, index]
    - [api, search, ask]
    - [db, search]
    - [search, llm, sources]
    - [llm, cite]
    - [cite, ui]
order: 1
accent: ['#14b8a6', '#f59e0b']
shot: /shots/gitlas.webp
demo: site
title: Gitlas
date: 2026-12-18
kind: project
summary: "An atlas for any public GitHub repository: a map of how its files connect, and answers that cite the exact lines of code."
role: Solo, end to end
stack: [Python, FastAPI, PostgreSQL (pgvector), React 19, TypeScript, TanStack Query, Tailwind, Docker, Vite, pytest, Vitest]
facts:
  - Every arrow on the map is an import found in the code. No model draws it, so none can be made up
  - The server resolves each citation itself and drops any it didn't hand to the model
  - On 26 test questions about Express, search puts a right file in the top three 88% of the time
links:
  live: https://gitlas.com
  code: https://github.com/me-adityaraj8/Gitlas
---

## The problem

An unfamiliar codebase raises three questions: what's here, how do the parts connect, and where does this behaviour live? Gitlas answers them from the source and shows its evidence each time.

## Answers you can check

A question goes through search first, and the best pieces of code reach the model as numbered sources. The server turns each number in the reply back into a file and a line range, and removes any it didn't hand out. Click one and the lines open beside the answer. Each answer also says how well the code supports it, and what's missing when it doesn't settle the question.

Up to six models back each other up. If all of them are busy, you get the matching code instead of an error.

## Careful with other people's code

Repositories are read in memory and never run. Files that usually hold credentials are skipped, anything that looks like a secret is redacted before it's stored or sent to a model, and the model is told to ignore any instructions written inside the code.

## Try it

The front page is a working map of Flask, no account needed. Point at a file to see what it imports and what imports it.
