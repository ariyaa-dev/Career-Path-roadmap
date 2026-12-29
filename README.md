# Pathwork

**Pathwork** is a beginner-friendly web app featuring two separate, step-by-step learning roadmaps for **Cybersecurity** and **AI & Machine Learning**. Each track includes its own tailored foundations built directly into the sequence so you can start from zero without guessing what comes first.

## What's Inside

- **Cybersecurity Roadmap (8 steps)** — 4 built-in foundation steps (General CS, Git & GitHub, Networking/HTTP, Linux & Scripting) followed by 4 core steps (SQL & Cryptography, Blue Team Defense, OWASP Web Security, Docker/Cloud & Career Readiness).
- **AI & Machine Learning Roadmap (8 steps)** — 5 built-in foundation steps (General CS & Logic, Git/GitHub & VS Code, Python & APIs, SQL & Data Analysis, Visual Math Intuition) followed by 3 core steps (Classical ML, PyTorch Deep Learning, LLMs/RAG & Evaluation).
- **Step-by-step clarity** — Every step includes prerequisites, why it comes in that order, **non-negotiable** concepts to learn, how each skill helps later, **required vs. optional** free resources, and linked **YouTube** videos/playlists.
- **Hands-on Projects (16 total)** — One free-tool project at the end of every step with deliverables, tools, and expandable build steps.
- **Free Resource Library** — Searchable directory with track, format, **Required only**, and bookmark filters.
- **Local Progress & Export** — Weekly pace estimator, personal study notes, automatic browser persistence (`localStorage`), and one-click Markdown export.

## Run Locally

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

Run unit tests:

```bash
npx tsx --test src/utils/roadmapMath.test.ts
```

## Tech Stack

- React 19, TypeScript, Vite, Tailwind CSS v4
- `lucide-react` icons
- Node built-in test runner (`node:test`) for roadmap math and filtering logic
