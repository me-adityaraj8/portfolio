---
architecture:
  nodes:
    - { id: tab, label: Current tab, sub: chrome.tabs, col: 0, row: 0, tone: ext }
    - { id: popup, label: Chrome extension, sub: React 19 · Manifest V3, col: 1, row: 0, tone: client }
    - { id: web, label: Website, sub: same code · no install, col: 2, row: 0, tone: client }
    - { id: enc, label: Payload encoder, sub: Wi-Fi · vCard · mailto, col: 1, row: 1 }
    - { id: draw, label: Renderer, sub: one drawing for PNG and SVG, col: 1, row: 2 }
    - { id: out, label: Export, sub: PNG · SVG · clipboard, col: 0, row: 2, tone: data }
    - { id: read, label: Scan check, sub: the website reads it back, col: 2, row: 2 }
  edges:
    - [tab, popup]
    - [popup, enc]
    - [web, enc]
    - [enc, draw]
    - [draw, out]
    - [draw, read]
order: 6
accent: ['#6240db', '#2563eb']
demo: site
shot: /shots/qrgen.webp
title: QRGen
date: 2026-10-18
kind: project
summary: A QR code designer, on the web and in the Chrome toolbar, that keeps styled codes scannable.
role: Solo, end to end
stack: [TypeScript, React 19, Chrome Manifest V3, Vite, Vitest, Puppeteer]
facts:
  - The website reads every code back while you design it, and tells you when it can't
  - Tests decode every style, logo size and export with two independent QR readers
  - Nothing you type leaves your device, and Wi-Fi passwords are never saved
links:
  live: https://qrgen-eight-tau.vercel.app
  code: https://github.com/me-adityaraj8/qrgen
---

## What it does

Open the extension and the QR code for the current tab is already there. The website makes the same codes with nothing to install. Both cover links, Wi-Fi networks, vCard contacts, email, phone numbers and plain text, each in the standard format phone cameras understand.

## Styles that still scan

There are six styles, custom colours and an optional centre logo. Finder and alignment patterns always stay solid, colour pairs without enough contrast are blocked, and adding a logo switches error correction to level H so the code keeps scanning.

The website goes one step further. It reads each code back with a decoder that shares nothing with the encoder, so you know it works before you print it. A sticker test shows how much of a code you can cover before it stops.

## Private by construction

No account and no analytics. What you type goes straight into the code and is never uploaded. History lives on your device, and Wi-Fi passwords are never stored.
