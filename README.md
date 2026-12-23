# WorkFlow AI – Workplace Productivity Assistant

An AI-powered web application that helps students and professionals write emails, summarise meetings, plan tasks, research topics and get quick answers, all from one clean dashboard.

> Submitted as a project for the **CAPACITI AI Skills Accelerator**.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Project Objectives](#project-objectives)
4. [Key Features](#key-features)
5. [Technologies Used](#technologies-used)
6. [How to Use the Application](#how-to-use-the-application)
7. [Installation and Setup](#installation-and-setup)
8. [Responsible AI](#responsible-ai)
9. [Project Author](#project-author)

---

## Project Overview

WorkFlow AI is a workplace productivity assistant that brings five AI tools together in a single, easy-to-use application. Instead of switching between different apps, a user can draft a professional email, turn rough meeting notes into a clear summary, prioritise a to-do list, explore a research topic and chat with an assistant in one place.

A dashboard gives quick access to every tool and shows recent activity and an estimate of the time saved during the current visit. Every result is streamed to the screen as it is written, and can be edited and copied before it is used. The application has a lavender and white design and works on desktop and mobile screens.

## Problem Statement

Students and professionals lose a large part of their day to routine communication and organisation rather than to meaningful work. Common pain points include:

- **Writing emails** – finding the right wording and tone takes time, especially for formal or persuasive messages.
- **Meetings** – notes are often long and unstructured, so decisions, action items and deadlines get lost.
- **Task overload** – it is difficult to decide what to do first when several tasks compete for attention.
- **Research** – getting a structured first overview of an unfamiliar topic is slow.
- **Scattered tools** – each of these jobs usually needs a different application.

WorkFlow AI addresses this by using generative AI to handle the first draft of these tasks, so the user can spend their time reviewing, refining and deciding.

## Project Objectives

- Reduce the time spent on repetitive workplace tasks such as writing, summarising and planning.
- Provide five practical AI tools in one consistent, easy-to-navigate interface.
- Produce clear, structured output that the user can edit and copy.
- Promote responsible use of AI by reminding users to review and verify generated content.
- Deliver a modern, accessible design that works on desktop and mobile devices.

## Key Features

### 1. Smart Email Generator
Drafts a complete, ready-to-send email with a subject line, greeting, body and sign-off. The user chooses the tone (**formal**, **friendly** or **persuasive**) and the length (**short**, **medium** or **long**).

### 2. Meeting Notes Summarizer
Turns pasted notes or a transcript into a structured summary with **key decisions**, an **action items** table (action, owner, due date), **deadlines** and **open questions**. It uses only what the notes say.

### 3. AI Task Planner
Takes a list of tasks with deadlines and importance levels and returns a **priority order**, a **schedule for today**, a **plan for the week** and **watch-outs** for deadline risks or overload.

### 4. AI Research Assistant
Gives a **brief** or **detailed** answer on a topic with an overview, key insights, recommendations and suggested types of sources. Claims that should be checked are tagged **[Verify]** and listed under "Needs fact-checking". The assistant answers from general knowledge and does not search the web.

### 5. AI Chatbot
A conversational assistant for general questions and follow-ups, with replies formatted for easy reading.

### Also included
- **Dashboard** with shortcuts to every tool, recent activity and estimated time saved (for the current visit).
- **Live streaming** of AI responses, with a Stop button.
- **Editable and copyable** results on every tool.
- **Responsible AI notice** shown alongside generated content.
- **Responsive** lavender and white interface with a collapsible sidebar.

## Technologies Used

| Area | Technology |
| --- | --- |
| Language | TypeScript |
| UI library | React 19 |
| Framework | TanStack Start (with TanStack Router file-based routing and TanStack Query) |
| Build tool | Vite |
| Styling | Tailwind CSS v4, `@tailwindcss/typography`, `tw-animate-css` |
| UI components | shadcn/ui components built on Radix UI |
| Icons | Lucide React |
| AI | Lovable AI Gateway (`@lovable.dev/ai-gateway`), called from a server route |
| Input validation | Zod |
| Markdown rendering | `react-markdown` with `remark-gfm` |
| Notifications | Sonner |
| Testing | Vitest, Testing Library, jsdom |
| Code quality | ESLint, Prettier |
| Development platform | [Lovable](https://lovable.dev) |
| Version control | Git and GitHub |

### How it works

All AI requests go through a single server route (`src/routes/api/ai.ts`). The request is validated (`src/lib/ai-schema.ts`), the instructions for the chosen tool are built on the server (`src/lib/ai.server.ts`), and the reply is streamed back to the browser. The AI key and the prompts stay on the server and are never exposed to the browser.

### Project structure

```text
src/
├── components/       Shared interface parts (sidebar, tool page layout, output panel, UI components)
├── hooks/            Reusable logic (AI streaming, recent activity)
├── lib/              Tool list, request validation and server-side AI logic
├── routes/           One file per page, plus the AI server route in routes/api/
├── test/             Automated tests
└── styles.css        Colour theme and global styles
```

## How to Use the Application

Open the application and choose a tool from the dashboard or the sidebar.

**Smart Email Generator**
1. Describe what the email should say.
2. Optionally add the recipient's name and your own name.
3. Choose a tone and a length.
4. Select the generate button, then review, edit and copy the email.

**Meeting Notes Summarizer**
1. Paste your meeting notes or transcript (or select **Try an example**).
2. Select **Summarise notes**.
3. Review the summary, decisions, action items and deadlines, then edit or copy them.

**AI Task Planner**
1. Add each task with its deadline and importance (high, medium or low).
2. Set how many hours you can work per day.
3. Generate the plan to see your priority order, today's schedule and the week ahead.

**AI Research Assistant**
1. Enter a topic or question.
2. Choose **Brief** or **Detailed**.
3. Select **Research this**.
4. Check every point tagged **[Verify]** against a reliable source before using it.

**AI Chatbot**
1. Type a question or pick one of the suggested prompts.
2. Send it and continue the conversation with follow-up questions.

## Installation and Setup

### Prerequisites

- [Node.js](https://nodejs.org) (version 20 or newer recommended) with npm, or [Bun](https://bun.sh)
- Git

### Steps

```sh
# 1. Clone the repository
git clone <this-repository-url>
cd <repository-name>

# 2. Install dependencies
npm install        # or: bun install

# 3. Start the development server
npm run dev        # or: bun run dev
```

Then open the local address shown in the terminal.

### AI key

The AI tools use the Lovable AI Gateway, which needs a `LOVABLE_API_KEY` on the server. When the project runs in Lovable, this key is provided automatically. When running locally, the pages load but the AI tools will show an error unless `LOVABLE_API_KEY` is available as an environment variable. Never commit the key to the repository.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run test` | Run the automated tests |
| `npm run lint` | Check the code with ESLint |
| `npm run format` | Format the code with Prettier |

### Editing in Lovable

The project can also be edited in the [Lovable editor](https://lovable.dev/projects/aab6d55d-093f-4a07-ba31-7a34e36f0ed4). Changes made in Lovable are committed to this repository, and changes pushed to the synced branch on GitHub appear in Lovable.

## Responsible AI

WorkFlow AI is designed to support human work, not to replace human judgement. AI-generated content can be **wrong, incomplete, biased or out of date**, even when it sounds confident. Users should therefore:

- **Review everything** before sending, sharing or acting on it. Every result in the app can be edited for this reason.
- **Verify important facts** such as statistics, dates, names and quotations against trusted sources. The Research Assistant tags uncertain claims with **[Verify]** and never provides invented citations or links.
- **Protect privacy** by not entering confidential, personal or sensitive information.
- **Stay accountable** – the person using the tool remains responsible for the final email, summary, plan or decision.

The application supports this with a Responsible AI notice next to generated content, clearly marked `[placeholders]` where information is missing instead of made-up details, and summaries that use only what the user's notes actually say.

## Project Author

**Sandipa Tikanath**

CAPACITI AI Skills Accelerator
