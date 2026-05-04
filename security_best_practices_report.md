# MVCTechBlog Security Audit & Improvement Roadmap

Date: 2026-05-04  
Scope: repository-wide (Express + Sequelize + Handlebars app)

## Executive summary
This app is functional but has multiple security issues that are common in early Express projects: insecure session configuration, missing authz checks, weak request validation, and outdated dependencies.  
Risk today is moderate to high for API abuse (unauthorized edits/deletes), medium for credential/session handling, and high overall from dependency vulnerabilities (`npm audit`).

## Security checks run
- Repository inspection of server/bootstrap, routes, models, helpers, templates, and middleware.
- Manual authz/authn flow review in route handlers and client-side scripts.
- Runtime dependency audit: `npm audit --omit=dev --audit-level=moderate` (executed with escalation to bypass restricted network).

## Findings (prioritized)

### 1) Critical: dependency vulnerabilities via npm dependencies
Evidence:
- `npm audit` reports 26 vulnerabilities (5 low, 3 moderate, 15 high, 3 critical).
- Notable criticals include `mysql2` and `sequelize`, plus `handlebars` and transitive parser packages.

Impact:
- Multiple attack classes including ReDoS, prototype pollution, and potential code injection/exec vectors in transitive dependencies.

Fix:
- Update dependency set (`package.json`) and run a controlled `npm install` + audit remediation.
- Prioritize direct/framework upgrades first (`express`, `sequelize`, `mysql2`, `express-handlebars`, `express-session`) and re-run `npm audit`.

---

### 2) High: broken object-level authorization on edit/delete routes
Evidence:
- Auth middleware only checks `loggedIn` state, not resource ownership.
- Routes that mutate resources (`PUT /api/posts/:id`, `DELETE /api/posts/:id`, `PUT /api/comments/:id`, `DELETE /api/comments/:id`) do not verify that `req.session.user_id` owns the target row.

Impact:
- Any logged-in user can update/delete another user’s post/comment by id.

Fix:
- Add ownership predicates in write queries:
  - include `user_id: req.session.user_id` in `where` for post/comment mutations.
  - return `404`/`403` when resource not owned by caller.

---

### 3) High: hardcoded session secret + weak cookie/session policy
Evidence:
- Session secret is a hardcoded string.
- Session cookie is configured with no explicit `httpOnly`, `secure`, `sameSite`, domain/path policy, and name customization.
- `resave: true` and `saveUninitialized: true`.

Impact:
- Secret disclosure risk and weaker session hardening; predictable settings increase exposure and session abuse risk.

Fix:
- Move secret to env (`SESSION_SECRET`) and rotate immediately.
- Add session flags:
  - `httpOnly: true`
  - `secure: process.env.NODE_ENV === 'production'`
  - `sameSite: 'lax'` (or tighter as needed)
  - `name: 'sessionId'`
- Set `resave: false`, `saveUninitialized: false`.
- Add bounded `cookie.maxAge`.

---

### 4) High: public data exposure and unauthenticated API surface
Evidence:
- Publicly accessible read APIs:
  - `GET /api/users`
  - `GET /api/users/:id`
- This exposes user and content activity metadata to unauthenticated clients.

Impact:
- Account enumeration and behavioral profiling risk.

Fix:
- Restrict user APIs to authenticated admin/applicant context or remove if not required.
- Add pagination + field minimization for public data.

---

### 5) Medium: missing CSRF/malicious form protections for cookie-authenticated writes
Evidence:
- State-changing routes rely on session cookie auth only and do not implement CSRF tokens.

Impact:
- Exposure to CSRF-style request forgery in legacy or mixed-browser conditions.

Fix:
- Add CSRF middleware (e.g., `csurf` or modern framework alternative) and include token in forms or AJAX requests.

---

### 6) Medium: missing HTTP security headers and hardened error handling
Evidence:
- No `helmet` middleware and no explicit error/404 handlers.

Impact:
- Increased XSS/clickjacking/evasion opportunities and noisy default stack behavior in failure paths.

Fix:
- Add `helmet()` plus strict baseline headers.
- Add generic custom 404 and error middleware.
- Disable `X-Powered-By`.

---

### 7) Medium: insufficient input validation and rate control
Evidence:
- `req.params`, `req.body`, and `req.query` flows into DB operations without schema validation.
- No rate limiting on login/sign-up/auth failure paths.

Impact:
- Increased abuse by brute force and easier input manipulation at scale.

Fix:
- Add request schema validation (zod/joi/express-validator).
- Add rate limiting for login/register/comment/post write endpoints.

---

### 8) Low: stored XSS vector in edit template
Evidence:
- Edit post template uses unescaped interpolation for a title placeholder in `edit-post.handlebars`.

Impact:
- Maliciously crafted post title could break attribute context and execute script.

Fix:
- Replace unescaped interpolation with escaped helpers (avoid `{{{`).
- Validate/sanitize user-provided title/content at write time.

---

### 9) Low: `.env` handling hygiene
Evidence:
- Project has an `.env` file in working tree containing DB credentials.

Impact:
- If accidentally committed, immediate credential exposure.

Fix:
- Keep secrets in local environment only.
- Keep `.env` out of version control and add pre-commit check/hooks if needed.

## Progress from requested fix

- Remediated in this branch:
  - Added session hardening in `server.js`:
  - replaced hardcoded session secret with env-driven secret handling (production required + dev fallback)
    - set `httpOnly`, `secure` (prod), `sameSite`, `name`, shorter maxAge, and tightened session flags
    - disabled `X-Powered-By`
    - added security response headers and generic error/404 handlers
  - Enforced ownership checks for mutable post/comment routes:
    - `controllers/api/post-routes.js` (`PUT`/`DELETE /api/posts/:id`)
    - `controllers/api/comment-routes.js` (`PUT`/`DELETE /api/comments/:id`)
  - Added `withAuth` protection for user read APIs (`/api/users`, `/api/users/:id`) and dashboard post editor.
  - Secured `/dashboard/new` with auth middleware.
  - Added basic ID validation for selected route handlers to reject malformed params.
  - Removed unescaped user-content insertion in edit view template (`views/edit-post.handlebars`).
- Remaining items for immediate next iteration:
  - Dependency remediation (`npm audit` critical/high findings).
  - CSRF protection for cookie-authenticated state changes.
  - Request schema validation (e.g., zod/joi/express-validator) and rate limiting.
  - Replace ad hoc CSP string with Helmet configuration and tune policy as needed.

## Suggested roadmap

#### Phase 1: Security stabilization (1–2 weeks)
1. Patch high-impact authz for posts/comments ownership checks.
2. Reconfigure session settings + move secrets to env.
3. Add `helmet`, CSRF, custom errors/404.
4. Add input validation + auth gating for sensitive APIs.

#### Phase 2: Dependency and risk reduction (1 week)
1. Upgrade core dependencies and rerun `npm audit`.
2. Add secure dependency policy (`npm audit` in CI or weekly security check).
3. Add rate limiting and basic abuse monitoring logs.

#### Phase 3: Modernization readiness (2–6 weeks)
1. Refactor templates/routes to enforce stricter server-side authorization patterns.
2. Introduce centralized test/security check suite.
3. Evaluate migration paths:
   - Keep Express but modernize incrementally (current architecture retained).
   - Or migrate to `NestJS` / `Next.js` API routes for better type-safe validation and middleware discipline.

#### Technology question: “new technology is fine?”
Yes. New technology is acceptable for future versions, but the safe approach is:
1. Stabilize current stack first (quick security hardening),
2. Modernize later if team capacity allows.

This avoids breaking current features while still giving you a lower-risk path to a future stack upgrade.
