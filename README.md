# UNTify AI

[Live website](https://untify-ai.vercel.app/) · [Landing page](https://untify-ai.vercel.app/landing/) · Basics of Information Systems

UNTify AI helps students prepare for Kazakhstan’s Unified National Testing (UNT) in Kazakh, Russian and English. Students can search by subject, topic or question, take timed tests, review mistakes and track progress. The initial question bank contains 180 questions across five subjects.

Guests can practise without registering. Signed-in learners can save results and bookmarks. Adults can opt into the AI tutor for follow-up questions. Administrators manage questions and user roles.

## Architecture

- React and Vite power the web interface.
- Supabase provides authentication and PostgreSQL storage.
- A Vercel function handles authenticated requests to GPT-OSS 120B via Groq.

[Use case diagram](diagrams/UseCase.png) · [Entity relationship diagram](diagrams/ER.png)

## Configuration

Node.js 24. The environment variables are listed in [.env.example](.env.example). The Groq API key belongs on the server only. For an empty Supabase project, apply `db/01_schema.sql` and `db/02_bank.sql` once, in that order. A project seeded before English was added needs `db/03_english.sql` once instead of re-seeding.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the frontend |
| `npx vercel dev` | Run the frontend and API locally |
| `npm test` | Test the database and tutor with a simulated model response |
| `npm run build` | Build the production frontend |
