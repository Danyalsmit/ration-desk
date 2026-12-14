# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
A web app for a welfare desk in Karachi that gives free monthly ration to families.
Volunteers register families, add stock and give ration. A supervisor checks difficult cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` holds pages and screen code only. `lib/` holds business rules. `tests/` holds automated tests. `specs/` holds spec, plan and tasks for each feature.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read the feature's `spec.md`, `plan.md` and `tasks.md` before touching any file.
- Do one task at a time, then stop and say how to check it.
- Do not write feature code until spec, plan and tasks are committed.
- Do not start the next task until the current task is finished and confirmed.
- If something is unclear or missing in the spec, ask. Do not guess.
- If a request contradicts this file or the spec, stop and ask.

## 5. Code rules
- Keep business rules in `lib/ration-desk.ts`, not in pages.
- Pages and components only call `lib/`; they hold no rules of their own.
- Write small functions with one job and clear, plain names.
- Return `Result` values with clear messages. Do not throw for expected errors.
- No `any`, no `@ts-ignore` and no unused code.
- Do not add a new library without asking.
- Do not add anything that the spec does not ask for. No extra features, no drive-by refactors.

## 6. Testing rules
- Write the test first, run it and see it fail, then write the code.
- Every acceptance criterion has its own test, named with its ID (`R1`, `R2`, ...).
- Never delete or skip a test to make things pass. No `.skip`, `.todo` or commented-out tests.
- Never change an expected answer to fit the code. Fix the code, or ask to fix the spec first.
- Tests use made-up data only and never touch the network or the file system.
- `npm test` must be run before you say a task is done.

## 7. Git rules
- One branch for each feature. Never commit or push straight to `main`.
- Commit after every task with a short, clear message, for example `Task 2: add CNIC check`.
- Do not mix tasks in one commit. Do not commit files you did not change for this task.
- Changes reach `main` only through a pull request.
- Never commit secrets, `.env.local`, `node_modules/` or build output.

## 8. Safety and data
- Use made-up data only. Never use a real CNIC, phone number, name or address.
- Never show a full CNIC on screen. Every CNIC shown must go through the mask.
- Never put secrets, API keys or passwords in Git. Only `.env.example` with fake placeholders is committed.
- Do not log personal data to the console, and no real data in tests, screenshots or commits.
- Ask before deleting a file, resetting saved data, or running a risky command.
- Ask before installing a package or changing configuration outside the current task.

## 9. A task is done when
- Its "Done when" check passes.
- Every test for its rules is written, passing, and none are skipped.
- `npm test` shows no new failures. Tests for later tasks may still be red.
- The task is ticked in `tasks.md` and committed on the feature branch.
- For the last task of a feature, `npm test` and `npm run build` both pass.
- You have said what changed and how the user can check it.


## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
