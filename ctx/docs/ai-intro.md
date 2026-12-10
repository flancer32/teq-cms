# AI Introduction

- Path: `ctx/docs/ai-intro.md`
- Template Version: `20260623`
- Changed: `20261210`

## Project Type

TeqCMS is a Node.js ESM package and CLI for a multilingual CMS built around agents and Markdown.

## Problem Space

Agents read, create, maintain, and translate Markdown content directly in Git. Locale variants are explicit Markdown files. TeqCMS publishes raw Markdown for agents and derives localized HTML projections for people.

## Product Role

TeqCMS is a TeqFW plugin and application host integration. It composes TeqFW DI, template, web, logging, configuration, and CLI packages.

## Primary Audience

The primary audience is agents building and maintaining websites, followed by developers and human readers.

## Technology Base

- Node.js 20 or newer.
- Native ESM JavaScript with JSDoc.
- npm package delivery without a build step.
- TeqFW DI 2 and namespace-based composition.

## Distinguishing Characteristics

- Markdown is the primary authored content; HTML pages are derived presentations. Source priority does not select the HTTP response format.
- Locale and representation are independent; see the [product model](product/overview.md) and its [HTTP refinement](architecture/publication.md).
- Agents maintain locale variants in Git; TeqCMS has no translation service or state.
- The CLI is the composition root.
- A finite CLI command generates discovery files; sitemap formats are HTML by default, Markdown, or both, covering distinct source variants without aliases; llms.txt retains neutral Markdown scope; an optional web handler saves agent messages for the owner.

## What This Project Is Not

- It is not a database-backed CMS.
- It is not a browser SPA.

## Reading Angle

Read `product/overview.md`, then `architecture/overview.md`, `environment/dependencies.md`, and `code/verification.md`.

404 delivery is owned by the shared CMS error service and terminal PROCESS handler.
Host `tmpl/web/{locale}/404.html` is optional; errors use URL locale then default,
not publication Accept-Language selection. Read [error responses](architecture/errors.md)
before changing error routing, host policy, representation or cache behavior.

## Boundary

This is an orientation entry point; product, architecture, environment, code, and operational instructions have their own authoritative homes.
