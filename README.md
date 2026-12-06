# LEMATRIC — V1 Plan

> From beginner to Matric-ready. No prior knowledge. No other resources. Just LEMATRIC.

## 1. Overview

A free, mobile-first exam-prep platform for **Grade 12 students preparing for the UEE (Matric)**. Students follow structured programs built from real past papers (**2015–2018** in V1, **one paper per year**), answer multiple-choice questions, and learn from step-by-step explanations.

**Programs (V1)**

- English Matric Accelerator
- Aptitude (SAT) Matric Accelerator

**Build order (V1)**

1. **Part A: the application**, built and tested with a hand-made **mock question set** (section 5.1).
2. **Part B: content population**, where an AI coding agent (Codex or Claude Code), run on the laptop in the folder with the papers, populates the database from the past-paper PDFs (section 8). Part B starts only after Part A is done and tested with the mock set.

**Out of scope for V1:** XP and tiers, profile picture upload, file and image storage, graphs and figures, leaderboard, mock exams, several papers per year, payments, access codes, teacher accounts, AI help/tutor, streaks, non-multiple-choice questions, native apps, papers before 2015 (they can be added later as extra modules).

## 2. Users & Roles

| Role      | Can do                                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------------------------- |
| `student` | Sign in with Google, join/continue/retake programs, answer questions, edit name                                      |
| `admin`   | Everything above (all modules unlocked for preview), plus manage users, manage programs, review and edit all content |

Anyone can sign up with Google (default role `student`). Admins are promoted manually.

## 3. User Flow

1. **Landing page** — simple, clean, one call to action: _Continue with Google_.
2. **Sign in** — Google OAuth.
3. **Student dashboard** — Continue Programs (with progress bars), Join Programs.
4. **Program details** — modules (one per paper year) and their lessons; later modules show a lock until the previous one is finished.
5. **Lesson view** — shared passage/table (if any), question, answer choices, previous/next, progress saved on every answer, source tag (e.g. "From 2017 UEE").
6. **After answering** — the explanation is shown, correct or wrong.
7. **Settings** — change name and sign out. The profile picture is always the student's Google photo.
8. **Admin dashboard** — Users, Programs, Content review.

## 4. Content Structure

```
Program → Module (one paper year) → Lesson (one topic group) → Question
```

**Modules = years.** Each program has **4 modules: 2015, 2016, 2017, 2018.** Each year has **one paper**, and that paper feeds the module.

**Lessons = classification of that year's questions.** Within a module, every question from that year's paper is classified by topic (e.g. English: grammar, vocabulary, reading comprehension, analogies; Aptitude: each maths topic, analogies, passages, tables) and each topic group becomes one or more lessons.

- **Lesson** types: `practice` and `quiz` (last lesson of each module).
- **Lesson size:** target **10–15 questions**, hard limit **25**.
- **Lessons per module:** as many as the questions need, but kept tight: target **4–10**, soft cap **12** (including the quiz). To stay under the cap, small related topics are merged into one lesson, and a big topic is split only when it would pass 25 questions.
- **Question groups** let several questions share one stimulus (passage, table). A group is never split across lessons.
- Every question has: body, answer choices, one correct choice, a teaching explanation, an optional video URL, and a **source** label ("From 2017 UEE").

**Ordering:**

- Modules run in year order, 2015 → 2018 (oldest first).
- Lessons inside a module go from foundational topics to harder ones; questions inside a lesson go easy → hard.
- Related questions stay together: a passage and all its questions are always in one lesson.

**Locking:** Module 1 (2015) is open. Module _N+1_ unlocks when every lesson in module _N_ (including its quiz) is completed — completion, not a pass mark. Lessons inside an unlocked module can be done in any order. Finishing the last module completes the program. A retake starts a fresh attempt, so locks reset. Locking is enforced on the server, not just hidden in the UI.

## 5. Rich Content Format

All text fields (stimulus, question body, answer choices, explanations) use **Markdown + LaTeX with a few extensions**, rendered by one shared component used everywhere (lesson view, quizzes, admin preview).

| Need                                                   | How it is written                                                                                                    |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Bold, italic                                           | `**bold**`, `*italic*`                                                                                               |
| Underlined words (English "underlined word" questions) | `++word++`                                                                                                           |
| Blanks                                                 | `_____`                                                                                                              |
| Multi-paragraph passage shared by several questions    | Group `stimulus_md`; use `:::passage{numbered}` to auto-label paragraphs 1, 2, 3… so questions can say "paragraph 3" |
| Multi-paragraph statement for a single question        | `body_md` (any number of paragraphs)                                                                                 |
| Tables together with paragraphs                        | GFM tables inside `stimulus_md` or `body_md`                                                                         |
| Poems, line-by-line text                               | Line breaks preserved                                                                                                |
| Analogies                                              | `:::analogy` block, rendered as `A : B :: C : ?`; answer choices use the same notation                               |
| Multi-statement maths (I, II, III + paragraph text)    | Lists inside `body_md`; choices like "I and II only"                                                                 |
| Maths                                                  | KaTeX `$inline$` / `$$block$$`, also inside answer choices                                                           |
| Video                                                  | `video_url` field, click-to-load YouTube embed                                                                       |

Example:

```md
:::passage{numbered}
First paragraph of the passage…

Second paragraph of the passage…
:::
```

On mobile, a long passage collapses into a pinned "Passage" panel so students can re-read it while answering.

Renderer: `react-markdown` + `remark-gfm` + `remark-math` + `remark-directive` + `rehype-katex`, plus a tiny plugin for `++underline++`.

### 5.1 Mock question set (for building and testing Part A)

A hand-made seed set loaded into a **Sample program** (2 modules, so locking can be tested). It exists only to prove the app and the schema, and it is deleted before real content is loaded. It is visible in dev and staging only, flagged `is_sample` on the program, and uses the same schema, renderer, and explanation template as real content.

| Type to cover                      | Shape in the mock set                                                                                                 | What it proves                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Reading comprehension              | 1 group: numbered 3-paragraph passage + 4 questions (one asks about "paragraph 2", one uses a `++underlined++` word)  | Group stimulus, paragraph numbering, pinned passage panel on mobile, group never split |
| Multi-paragraph question statement | 2 single questions whose `body_md` has 2–3 paragraphs                                                                 | Long `body_md` without a shared group                                                  |
| Table                              | 1 group: a table + a short paragraph + 2 questions                                                                    | GFM tables with text, horizontal scroll on small screens                               |
| Maths (LaTeX)                      | 4 questions: inline `$…$`, block `$$…$$`, LaTeX inside choices, one I / II / III statement question ("I and II only") | KaTeX everywhere, numbered working in explanations                                     |
| Analogies                          | 3 questions using `:::analogy` in both body and choices                                                               | Analogy rendering                                                                      |

Layout of the sample program: **Module 1** (English sample) with 2 practice lessons and a quiz; **Module 2** (Aptitude sample) with 2 practice lessons and a quiz; Roughly 15 questions in total.

**Part A is "done and tested" when,** using only the mock set, a student can: sign in, join the sample program, see Module 2 locked, finish Module 1 and unlock Module 2, answer every question type, read every explanation, retake, and an admin can review and edit every question.

## 6. Explanations (teach, not just explain)

Every question has an explanation written for a student with no prior knowledge. It is **always shown after answering**, correct or wrong. It should feel like a patient teacher talking, so it is **clear and generous in length**, not a terse answer key. Required structure:

1. **Answer** — the correct choice, stated plainly in one line.
2. **Step by step** — the reasoning, explained in full.
   - **English and other non-calculation questions:** short **paragraphs, not a numbered list**. Each paragraph covers one move in the reasoning and says what is done and _why_, quoting the evidence (the passage line, the grammar clue, the analogy relationship). Plain transitions ("First…", "Next…", "So…") are fine.
   - **Maths and calculations:** **numbered steps**, with full working in LaTeX, because order matters there. Each step still explains what is done and why, in a sentence or two.
3. **Concept** — the rule, formula, or definition behind the question, in a full short paragraph. Define each term the first time it appears and, where it helps, add a tiny example.
4. **Why the other choices are wrong** — one entry per wrong choice, written as **one or two full sentences** saying what is wrong and what mistake would lead a student to pick it.
5. **Tip** (optional) — a common mistake or shortcut.

**Length and style rules (defaults, adjustable):**

- Aim for roughly **120–250 words** for English questions and as long as needed for maths working. Explanations under about **100 words** should be flagged `needs_review`.
- Plain, short sentences. No jargon without a definition. Never just restate the answer as the reason.
- Numbered lists are allowed only when the question or the explanation contains LaTeX; otherwise "Step by step" stays as paragraphs.

**Example (English question: "Neither of the boys ___ ready." A. are B. is C. were D. be):**

```md
**Answer:** B. _is_

**Step by step**

Start by finding the real subject of the sentence. It is "Neither of the boys", and the word that matters is _neither_, not "boys". The phrase "of the boys" only tells us which group we are talking about; it does not change the subject.

Next, decide whether _neither_ is singular or plural. _Neither_ means "not one and not the other", so it points to one person at a time. That makes it singular.

A singular subject needs a singular verb. The singular present form of _to be_ is _is_, so the sentence reads "Neither of the boys is ready."

**Concept**

Subject–verb agreement means the verb must match its subject in number. Words such as _each, either, neither, one,_ and _everyone_ are singular even when a plural noun follows them. The common trap is matching the verb to the nearest noun ("boys") instead of the true subject ("neither").

**Why the other choices are wrong**

- **A. are** is a plural verb, so it would only fit a plural subject. It is tempting because "boys" sits right before the blank.
- **C. were** is a past-tense form that normally goes with plural subjects, and nothing in the sentence points to the past.
- **D. be** is not a correct verb form here; "Neither of the boys be ready" is not standard English.
```

`video_url` is optional, added when a good video exists.

## 7. Features

**Learning**

- Modular programs (one module per paper year), multiple-choice questions in UEE style, source tag on every question
- Per-module quizzes; a program is complete when all four modules are finished
- Progress saved automatically; progress bars at lesson, module, and program level
- **Retakes:** a student can restart a program anytime. Previous progress and history are kept; a retake creates a new attempt.

**Settings**

- Simple settings page: change name (defaults to Google name) and sign out
- The profile picture is always the Google photo; there is no upload and no file storage

## 8. Content Population (Part B)

**When:** only after Part A is finished and tested with the mock set (section 5.1), so the schema and renderer are proven before real content is loaded.

**How (kept simple):** on the laptop, open an agentic coding tool (Codex or Claude Code) inside the folder that holds the papers, and tell the AI to analyze them and populate the app's database. That's the whole process: no playbook file, no state file, no separate JSON or import step. The AI reads the schema (section 9), writes straight to the Neon database, and the details get sorted out along the way.

**Input:** a `Papers/` folder with `ENG/` and `SAT/` subfolders, **one PDF per year** for **2015–2018** (e.g. `2017.pdf`). The papers contain **questions only**: no answer keys, no explanations.

**What the AI should produce, year by year:**

- **Questions:** question text, answer choices, and shared passages or tables as groups, each tagged with its source label ("2017 UEE"), topic and difficulty. Maths in LaTeX.
- **Correct answers:** the papers have no keys, so the AI solves each question **twice independently**. If the two answers disagree, the question is marked `needs_review`. Each question ends with exactly one correct choice.
- **Explanations:** written in the template of section 6 (paragraphs for English, numbered steps for maths, clear and generous in length).
- **Module and lessons:** one module per year. Questions are classified by topic into lessons (10–15 questions each, max 25, 4–10 lessons per module, soft cap 12), groups are never split, lessons run foundational → advanced and questions easy → hard, and a slice is reserved for the module quiz.
- **Unpublished by default:** each new module stays in `draft` until an admin has reviewed it.

**Review:** the admin opens any module or lesson in the admin UI, fixes issues, clears the `needs_review` questions, and publishes.

**Important:** since the papers have no answer keys, the correct answers come from AI. Solving twice and the `needs_review` flag reduce errors but don't remove them, so admins should spot-check, especially maths and reading comprehension.

## 9. Data Model

| Table             | Key fields                                                                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`           | id, email, name, avatar_url (Google photo), role (`student`/`admin`), created_at                                                                                                                                                   |
| `programs`        | id, slug, title, description, status (`draft`/`published`), is_sample, order                                                                                                                                                       |
| `modules`         | id, program_id, year, title, order, status                                                                                                                                                                                         |
| `lessons`         | id, module_id, title, topic, type (`practice`/`quiz`), order                                                                                                                                                                       |
| `question_groups` | id, module_id, lesson_id?, stimulus_md                                                                                                                                                                                             |
| `questions`       | id, module_id, source_label, source_number, lesson_id?, group_id?, topic, difficulty, body_md, options (JSON `[{id, text_md}]`), correct_option_id, explanation_md, video_url?, status (`draft`/`needs_review`/`published`), order |
| `enrollments`     | id, user_id, program_id, attempt, status, started_at, completed_at                                                                                                                                                                 |
| `lesson_progress` | enrollment_id, lesson_id, status, last_question_id                                                                                                                                                                                 |
| `answers`         | id, user_id, enrollment_id, question_id, selected_option_id, is_correct, answered_at                                                                                                                                               |

Notes:

- `lesson_id` can stay empty until the AI assigns the question to a lesson.
- Each module's questions come from its year's single paper, so the year lives on the module and there is no separate papers table.
- Module unlock state is **derived** from `lesson_progress` for the current attempt, not stored.

## 10. Tech Stack

| Layer              | Choice                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| Framework          | Next.js (App Router)                                                                              |
| Database           | Neon Postgres (the only data store: no R2, no KV, no file storage)                                |
| Auth               | Google OAuth via NextAuth (v5 beta)                                                               |
| Hosting            | Vercel (or similar)                                                                               |
| Maths              | KaTeX                                                                                             |
| Fonts              | Space Grotesk (700) and Inter (400, 600) via `next/font`                                          |
| Content population | AI coding agent (Codex or Claude Code) run in the papers folder, writing straight to the database |

## 11. Brand & Design

Lematric should feel **focused, encouraging, and easy to read**: warm, quiet surfaces for studying, and one bright accent that shows students what to do next.

### Color

| Color       | Hex       | Use                                                              |
| ----------- | --------- | ---------------------------------------------------------------- |
| Study Paper | `#F7F6EE` | Main background for questions, passages, and answer choices      |
| Exam Ink    | `#171B16` | Primary text, logos on light surfaces, dark brand backgrounds    |
| Step Lime   | `#D9FA55` | Primary actions and campaign highlights; always Ink text on Lime |
| Soft Moss   | `#40583A` | Progress indicators and positive feedback                        |
| Quiet Mist  | `#E9EDE0` | Explanation panels and secondary surfaces                        |
| Muted Text  | `#545D50` | Secondary text on light backgrounds                              |
| Divider     | `#C9CFC0` | Subtle borders, separators, and progress tracks                  |

Rules:

- **Lime is for the next action** (e.g. "Next question", "Continue"), never for marking an answer correct.
- **Feedback is never color alone.** Pair every feedback color with a label or icon (e.g. a check and "Correct", a cross and "Not quite").
- Questions, passages, and choices sit on Study Paper; the explanation panel (section 6) sits on Quiet Mist.
- Progress bars: Divider track, Soft Moss fill.

### Typography

| Style    | Font                     | Use                                                                                                        |
| -------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Display  | Space Grotesk Bold (700) | Headlines, question titles, the wordmark; short, clear statements such as "From beginner to Matric-ready." |
| Body     | Inter Regular (400)      | Body copy, passages, answer choices, explanations; **16 px / 24 px line height** minimum on mobile         |
| UI label | Inter Semi Bold (600)    | Buttons and emphasized UI labels; sentence case, e.g. "Next question"                                      |

### Implementation

- Colors are defined once as design tokens (CSS variables / Tailwind theme) and reused everywhere, including the shared Markdown renderer and the admin preview.
- Fonts load through `next/font` (self-hosted, `font-display: swap`) with only the weights above (Space Grotesk 700; Inter 400 and 600), to keep the bundle small on slow connections.
- The shared renderer (section 5) applies the body style to passages, choices, and explanations so content looks the same in lessons, quizzes, and admin preview. Longer explanations get comfortable paragraph spacing inside the Quiet Mist panel.

## 12. Non-Functional Requirements

- **Mobile-first**, desktop second.
- **Slow connections:** server-rendered pages, small JS bundle, click-to-load video, tiny answer-save requests with retry.
- **Clean, slick design:** minimal UI, one primary action per screen (Step Lime is reserved for that action; see section 11).
- **Security:** role checks on all admin routes and APIs; locks and scoring validated on the server.
