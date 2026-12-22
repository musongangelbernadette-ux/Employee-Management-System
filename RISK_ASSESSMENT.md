# Qualitative Risk Assessment Plan

## Employee Management System (EMS)

| Field | Details |
| --- | --- |
| **Course** | CS 313 – Information Assurance and Security |
| **Deliverable** | Part 2: Qualitative Risk Assessment Plan (20%) |
| **System** | Employee Management System (React + TypeScript + Vite + Chakra UI v3 + Supabase) |
| **Document Owner** | EMS Project Team |
| **Classification** | Internal – Academic |
| **Version** | 1.0 |
| **Date** | 22 December 2026 |
| **Review Cycle** | Quarterly, plus event-driven review after any schema, auth, or integration change |
| **Related Documents** | `README.md` (Tasks & Grading Rubric), `3. Risk Management and Compliance.pdf` (CS 313 Module) |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Purpose, Scope & Methodology](#2-purpose-scope--methodology)
3. [Task 1 — Context & Asset Identification](#3-task-1--context--asset-identification)
4. [Task 2 — Threat & Vulnerability Analysis](#4-task-2--threat--vulnerability-analysis)
5. [Task 3 — 5×5 Risk Scoring & Prioritization](#5-task-3--55-risk-scoring--prioritization)
6. [Task 4 — Justification & Defense](#6-task-4--justification--defense)
7. [Risk Treatment & Residual Risk Roadmap](#7-risk-treatment--residual-risk-roadmap)
8. [Governance, Monitoring & Review](#8-governance-monitoring--review)
9. [Appendices](#9-appendices)
10. [References](#10-references)

---

## 1. Executive Summary

This Qualitative Risk Assessment Plan documents the assets, threats, vulnerabilities, risk scores, and treatment decisions for the Employee Management System (EMS). The assessment follows the CS 313 Risk Management lifecycle: **(1) Context & Asset Identification → (2) Threat & Vulnerability Analysis → (3) Risk Scoring & Prioritization → (4) Risk Treatment Selection → (5) Continuous Monitoring**, using a **5×5 Likelihood–Impact matrix** aligned with ISO 31000 and NIST SP 800-34 Rev. 1, and the Philippine Data Privacy Act of 2012 (RA 10173).

### Current-State Risk Profile (24 scenarios)

| Rating | Score Range | Count | Risk IDs |
| --- | --- | --- | --- |
| **Critical** | 16–25 | 3 | R-01, R-02, R-03 |
| **High** | 10–15 | 12 | R-04 – R-15 |
| **Medium** | 5–9 | 7 | R-16 – R-22 |
| **Low** | 1–4 | 2 | R-23, R-24 |
| **Total** | | **24** | |

### Key Findings

1. **Critical — Privilege escalation through `ems-users` RLS (R-01, score 20).** The documented Row Level Security (RLS) policies permit `anon` and `authenticated` users to read, insert, update, and delete `ems-users` rows. Because the public anon key is shipped to every browser and the `employee-secure` Edge Function trusts `ems-users.is_admin`, any internet user can issue a single REST `PATCH` to set `is_admin = true`, gaining full administrative access and access to decrypted phone numbers.
2. **Critical — Bulk employee data exposure (R-02 and R-03, score 16 each).** Direct PostgREST access to `ems-employees` is allowed by the documented public `SELECT` policy, bypassing the non-admin UI's column hiding. Employee names, emails, and the custom `salary` column are stored in plaintext; only `phone` is encrypted (AES-256-GCM in `employee-secure`).
3. **High — Identity and control gaps (R-05 – R-15, scores 10–12).** Open self-signup allows unaffiliated accounts to reach the employee directory view; direct REST writes bypass phone encryption and validation; no MFA, weak 6-character minimum password, no audit logging, no tested backups or documented DRP, and no RA 10173 privacy governance.

### Risk Posture Statement

The system implements several good controls — authenticated login/logout with protected routes, admin-gated UI and Edge Function authorization, AES-256-GCM phone encryption on create/update, and client/server input validation. However, **access control is enforced mainly in the UI while the database RLS policies remain permissive**, so the controls are bypassable via the public REST API. The three Critical risks share one root cause and must be remediated **immediately (0–72 hours)** before production use. After treatment, the residual profile is **0 Critical, 0 High, 8 Medium, 16 Low**; no Critical or High residual risk is acceptable for go-live.

---

## 2. Purpose, Scope & Methodology

### 2.1 Purpose

This plan exists to:

- Provide a **complete, evidence-based inventory** of EMS assets, including the `email` and `phone` fields and the four custom columns added to `ems-employees` (`department`, `position`, `salary`, `address`).
- Pair each asset with **realistic threats and vulnerabilities** grounded in the actual source code, Supabase configuration, and deployment model.
- Apply a consistent **5×5 Likelihood × Impact** scoring method with explicit action thresholds so remediation is prioritized by risk, not opinion.
- Record **justifications and defensible rationale** for ratings, prioritization, and selected controls.
- Link the assessment to **security audits, compliance (RA 10173), and business continuity/disaster recovery (BIA, RTO/RPO, 3-2-1-1-0)** so controls are verifiable in production.

### 2.2 Scope & Boundaries

**In scope:**

- Frontend SPA (`src/`): `/login`, `/dashboard`, `/employees`, `/users`, protected layout, route guards, tables, dialogs, validation.
- Supabase Auth (email/password), sessions/JWT, signup configuration.
- Supabase Postgres tables `ems-employees` and `ems-users`, the `ems-employees-public` view, and RLS policies.
- Supabase Edge Function `employee-secure` (JWT verification, admin verification, validation, AES-256-GCM phone encryption/decryption, CRUD).
- Secrets and configuration: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PHONE_ENCRYPTION_KEY`.
- Source repository, npm dependencies, and Render static hosting.
- Supporting governance: logging, backups, privacy documentation, incident response and DRP.

**Out of scope:**

- Physical security and internal controls of Supabase and Render data centers (covered by provider SLAs and audit reports).
- Supabase Auth's internal password hashing implementation.
- Unrelated university/host networks or end-user personal devices.

### 2.3 Application & UI Context

The UI was verified against the application source and screenshots in `/documentation`:

| Route | Access | UI Behavior |
| --- | --- | --- |
| `/login` | Public | Email + password sign-in form; show/hide password toggle; error banner; no signup UI (API signup remains enabled by config). |
| `/dashboard` | Authenticated | Welcome banner; Organization Overview cards (Total Employees, Departments, Positions, Recently Added); Department Distribution bars; Quick Actions; Recently Added Employees list. |
| `/employees` | Authenticated | Summary cards; Employee Records table. **Admin** sees all columns (`email`, `phone`, `salary`, `address`, all 10 employee fields) plus Add Employee, Update, and Delete actions. **Non-admin** sees a reduced column set (email, phone, salary, address hidden) and no add/edit/delete controls; data is loaded from `ems-employees-public`. |
| `/users` | **Admin only** | User Management dashboard: Total Users, Administrators, Regular Users cards; System Accounts table (Full Name, Email, Role); Add User dialog with "Grant administrator access" checkbox. Non-admin users are redirected to `/dashboard` and the Users nav item is hidden. |

**Critical observation:** the UI hides fields and actions based on `isAdmin` from `ems-users.is_admin`, and `AdminRoute`/`Header` enforce role-based navigation on the client. These are usability controls, **not a security boundary** — the same Supabase anon key used by the browser can query the REST API directly.

### 2.4 Methodology

1. **Review the README schema and policies**, `supabase/config.jsonc`, Edge Function source, React pages/components, hooks, and types.
2. **Inventory assets** and classify each by sensitivity (Public, Internal, Confidential, Restricted) and CIA priority.
3. **Identify vulnerabilities** through design/code review using OWASP Top 10 categories (A01 Broken Access Control, A02 Cryptographic Failures, A04 Insecure Design, A05 Security Misconfiguration, A07 Identification & Authentication Failures).
4. **Pair assets with realistic threats** (adversarial, accidental, environmental).
5. **Score Likelihood (1–5) × Impact (1–5)** with documented criteria from the CS 313 module.
6. **Prioritize** using action thresholds and root-cause bundling.
7. **Select treatments** (Mitigate, Transfer, Accept, Avoid) and estimate residual risk.
8. **Define verification evidence** to prevent "audit theater" and enable future audits.

Scores represent **current-state residual risk** — the risk remaining after the controls actually implemented in the codebase and configuration. They are not blank-slate/inherent scores.

### 2.5 Key Assumptions (Full list in Appendix D)

- **A-01:** The production Supabase project matches the RLS policies in `README.md` (public `SELECT/INSERT/UPDATE/DELETE` on both tables). If policies have already been tightened, R-01–R-08 and R-17 should be re-scored downward and the SQL evidence attached to the register.
- **A-02:** The `ems-employees-public` view exposes only the non-restricted columns visible to non-admins (name, department, position). Its SQL definition is not in the repository and must be verified. If it exposes `email`, `phone`, `salary`, or `address`, R-08 escalates to **Critical (16)**.
- **A-03:** Observed scale is approximately **22 employee records and 5 user accounts** (from the provided UI screenshots). Impact bands follow the CS 313 module and are adapted to this scale.
- **A-04:** `phone` encryption is implemented as described (AES-256-GCM, 32-byte key from `PHONE_ENCRYPTION_KEY`, random 12-byte IV, `v1:` prefix, applied on create and update).
- **A-05:** No penetration test or formal vulnerability scan has been performed; scores are based on source/config review and should be validated with negative testing.

---

## 3. Task 1 — Context & Asset Identification

### 3.1 System Context & Data Flow

```
User Browser (React SPA on Render, holds public VITE_SUPABASE_ANON_KEY)
   │
   ├── 1. Supabase Auth (signInWithPassword / getSession / signOut)
   │        └── Issues JWT session used by ProtectedLayout
   │
   ├── 2. PostgREST (anon key + RLS)
   │        ├── ems-users          ← read for is_admin; client inserts on "Add User"
   │        ├── ems-employees      ← direct table (should be restricted)
   │        └── ems-employees-public view ← non-admin employee list
   │
   └── 3. Supabase Edge Function `employee-secure` (verify_jwt = true)
            ├── Verifies JWT via Supabase Auth
            ├── Verifies ems-users.is_admin == true
            ├── Validates employee fields
            ├── Encrypts/decrypts `phone` (AES-256-GCM)
            └── Uses SERVICE_ROLE_KEY to read/write ems-employees
```

**Trust boundaries:** (1) Browser ↔ Supabase Auth; (2) Browser ↔ PostgREST (public anon key; RLS is the only enforcement point); (3) Browser ↔ Edge Function (JWT + server-side admin check); (4) Edge Function ↔ Postgres (service role key); (5) GitHub ↔ Render build/deploy pipeline.

### 3.2 Baseline Security Controls Implemented

| Control | Implementation | Assessment |
| --- | --- | --- |
| Login/logout & protected routes | `LoginForm.tsx` uses `signInWithPassword`; `ProtectedLayout.tsx` checks `getSession()` and redirects to `/login`; `Header.tsx` calls `signOut()` | Working, but any valid session (including self-signup) is treated as authenticated |
| Role-based UI gating | `AdminRoute.tsx` guards `/users`; `Header.tsx` hides Users; `Employees.tsx` hides Add; `EmployeeTable.tsx` hides `email`, `phone`, `salary`, `address` for non-admin | Working at UI layer only |
| Server-side admin check | `employee-secure/index.ts` verifies JWT then queries `ems-users.is_admin` | Effective for Edge Function paths |
| Phone encryption | `employee-secure/index.ts`: AES-256-GCM, random 12-byte IV, 32-byte key, `v1:` prefix; encrypts on create and update; decrypts on admin list | Effective on function path; bypassable via direct REST writes; key management gaps |
| Input validation | `EmployeeFormDialog.tsx` (required first/last name, email regex, 11-digit phone, non-negative salary) and `isValidEmployee` in the Edge Function | Effective on form/function path; direct REST and user form not server-validated |
| Secrets separation | `.env` contains only `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` and is gitignored; `SUPABASE_SERVICE_ROLE_KEY` and `PHONE_ENCRYPTION_KEY` live in Edge Function env | Good, but no rotation/scanning evidence |
| RLS | Documented policies in `README.md` allow public `SELECT/INSERT/UPDATE/DELETE` with `using(true)`/`with check(true)` | **Ineffective as an access control**; root cause of most Critical/High risks |

### 3.3 Asset Inventory

**Classification key:** **Public** = intended for unrestricted access; **Internal** = organization-only, low sensitivity; **Confidential** = personal/employee data (PII); **Restricted** = secrets, SPI-designated fields, or security-critical authorization data.

| ID | Asset | Type / Location | Fields / Description | Classification | CIA Priority | Why It Matters |
| --- | --- | --- | --- | --- | --- | --- |
| A-01 | `ems-employees` (base table) | Postgres / Supabase | `id`, `f_name`, `m_name`, `l_name`, `ext_name`, `email`, `phone`, `created_at` | Confidential / Restricted | C: High, I: High, A: High | Core HR system of record; ~22 records observed; direct REST exposure bypasses UI restrictions |
| A-02 | `ems-employees.email` | Field (base schema) | Plaintext email address | Restricted (SPI-designated in project brief) | C: High, I: High, A: Medium | Identity/contact data; enables phishing and cross-system correlation; used for logins/communication |
| A-03 | `ems-employees.phone` | Field (base schema) | AES-256-GCM ciphertext (`v1:` + base64 IV‖ciphertext) | Restricted (SPI-designated) | C: High, I: High, A: Medium | Sensitive contact data; encrypted at rest via Edge Function; decrypted only for admin list |
| A-04 | `ems-employees.department` | Field (**custom column**) | Plaintext department name (e.g., Human Resources) | Internal | C: Medium, I: Medium, A: Medium | Org structure data; shown to all users and in dashboard distribution |
| A-05 | `ems-employees.position` | Field (**custom column**) | Plaintext job title (e.g., HR Officer, Manager) | Internal | C: Medium, I: Medium, A: Medium | Org role data; enables profiling/targeting when combined with email |
| A-06 | `ems-employees.salary` | Field (**custom column**) | Numeric salary (nullable), formatted as PHP in UI | Confidential | C: High, I: High, A: Medium | Financial personal data; high insider curiosity and privacy/trust impact |
| A-07 | `ems-employees.address` | Field (**custom column**) | Plaintext home address | Confidential | C: High, I: Medium, A: Medium | Personal data; disclosure enables targeting/social engineering and physical-safety concerns |
| A-08 | `ems-users` | Postgres table | `id`, `full_name`, `email`, `is_admin`, `created_at` | Restricted | C: High, I: High, A: High | Source of truth for authorization; `is_admin` decides access to Users page and Edge Function |
| A-09 | `ems-employees-public` view | Database view | Non-admin read path for employee list (assumed restricted column subset) | Confidential / Internal | C: High, I: High, A: Medium | Must enforce column least privilege; definition not present in repo (verify) |
| A-10 | `employee-secure` Edge Function | Deno / Supabase Edge | JWT auth, admin verification, validation, AES-GCM crypto, CRUD actions (`list`, `create`, `update`, `delete`) | Restricted | C: High, I: High, A: High | Security enforcement point and only legitimate path for phone crypto and validation |
| A-11 | Supabase Auth & sessions | Managed service | Email/password login, JWT, refresh tokens, signup, logout; config: min password 6, signup enabled, MFA disabled, JWT 3600s, refresh rotation on | Restricted | C: High, I: High, A: High | Identity perimeter; admin account compromise grants data access |
| A-12 | `PHONE_ENCRYPTION_KEY` | Secret (Edge Function env) | 32-byte base64 AES-256-GCM key | Restricted | C: High, I: High, A: High | Compromise decrypts all phone numbers; loss makes all encrypted phones unrecoverable |
| A-13 | `SUPABASE_SERVICE_ROLE_KEY` | Secret (Edge Function env) | Service-role key bypassing RLS | Restricted | C: High, I: High, A: High | Highest-privilege DB credential; leakage equals full database compromise |
| A-14 | `VITE_SUPABASE_ANON_KEY` | Public client credential | Embedded in SPA bundle; used for Auth/PostgREST | Public (capability token) | C: Low (by design), I: High if RLS weak | Public by design, but dangerous because RLS currently grants broad access |
| A-15 | Supabase PostgREST + RLS policies | API & access control | REST endpoints `/rest/v1/*`; row policies on both tables | Restricted (control) | I: High, A: High | Primary data access boundary; current public policies are the root cause of Critical risks |
| A-16 | React SPA | Frontend / Render | Login, Dashboard, Employees, Users, dialogs, tables, hooks | Public / Internal | I: High | Implements UI gating and holds anon key; UI controls are not a security boundary |
| A-17 | Source repo & CI/CD (GitHub → Render) | Supply chain | Source code, `package.json`/lockfile, build scripts, deploy hooks | Internal / Confidential | I: High | Code/deploy integrity; secrets must never enter the repo |
| A-18 | Render static hosting | Infrastructure | Public web origin serving `dist/` | Public | A: High | Delivery of UI; DDoS/defacement affects availability and trust |
| A-19 | Backups / snapshots | Platform data copies | Managed DB backups (frequency/restore not documented in repo) | Restricted | C: High, I: High, A: High | Recovery capability after ransomware/corruption; must be tested (3-2-1-1-0) |
| A-20 | Audit logs & monitoring | Detective evidence | Edge Function console logs only; no application audit trail | Internal | I: High, A: High | Provides detection, forensics, and evidence for RA 10173/NPC inquiries |
| A-21 | Privacy governance records | Organizational asset | Privacy notice, consent records, ROPA, retention schedule, breach runbook | Confidential | C/I/A: High (compliance) | Currently absent; required to demonstrate RA 10173 accountability |

### 3.4 Custom Columns Explicitly Assessed

Per the README requirement, every column added to `ems-employees` is inventoried and assessed:

| Custom Column | Type / UI Exposure | Classification | Sensitivity Rationale | Assessed In |
| --- | --- | --- | --- | --- |
| `department` | text; shown to all authenticated users | Internal | Org structure; low standalone harm but aids phishing/reconnaissance | R-17 |
| `position` | text; shown to all authenticated users | Internal | Job role; org profiling; low standalone harm | R-17 |
| `salary` | numeric; shown to admin; PHP-formatted | Confidential | Financial personal data; high privacy, trust, and insider risk | R-03 |
| `address` | text; shown to admin; full home address | Confidential | Personal data; targeting/social-engineering and physical-safety risk | R-04 |

---

## 4. Task 2 — Threat & Vulnerability Analysis

### 4.1 Threat Actors & Sources Considered

- **Unauthenticated internet attacker** — possesses the public anon key and Supabase URL extracted from the SPA bundle; can call PostgREST and Auth directly.
- **Self-registered / regular authenticated user** — can create an account via enabled API signup (no signup UI required) or is a non-admin employee.
- **Malicious or negligent insider / administrator** — legitimate admin privileges, no separation of duties or audit trail.
- **Automated bots** — credential stuffing, API scraping, enumeration, spray attacks.
- **Supply-chain attacker** — compromised npm dependency, GitHub contributor/token, or build pipeline.
- **Accidental / environmental** — misconfigured RLS, operator error, provider outage, ransomware, accidental deletion.

### 4.2 Vulnerability Findings

| Vuln ID | Asset(s) | Vulnerability (Evidence) | Threat / Actor | Existing Controls | Potential Impact | Related Risks |
| --- | --- | --- | --- | --- | --- | --- |
| V-01 | `ems-employees`, `ems-users` | Documented RLS policies grant `SELECT/INSERT/UPDATE/DELETE` to `anon, authenticated` with `using(true)` / `with check(true)` (`README.md` §3) | Anyone with anon key; bots | None effective | Anonymous read/write/delete; complete bypass of UI RBAC | R-01 – R-08, R-17 |
| V-02 | `ems-users.is_admin` | Public `UPDATE` on `ems-users` with no server-side role-change gate; Edge Function and `ProtectedLayout` trust this column | External attacker or regular user | `AdminRoute` UI only; Edge Function checks `is_admin` but does not protect the column | Self-promotion to admin; full employee CRUD and phone decryption | R-01 |
| V-03 | `ems-employees` fields | `email`, `salary`, `address` stored plaintext; only `phone` encrypted; non-admin column hiding is UI-only | Anonymous attacker, regular user, insider | AES-GCM for phone; UI filter in `EmployeeTable.tsx` | Bulk PII/financial disclosure; Regulator/RA 10173 exposure | R-02 – R-04 |
| V-04 | `ems-employees-public` view, Auth | `enable_signup: true`; no signup UI needed; `ProtectedLayout.tsx` sets `isAuthenticated = true` for any valid session even when no `ems-users` profile exists | Self-registered external user | Login redirect; UI hides columns | Unauthorized access to employee directory subset | R-07, R-08 |
| V-05 | `phone` encryption/validation | AES-256-GCM and 11-digit validation exist only in `employee-secure`; direct REST `INSERT/UPDATE` on `ems-employees` bypasses both | Attacker with anon key; careless admin | Edge Function validation/encryption | Plaintext or malformed phone written; control bypass / data corruption | R-05 |
| V-06 | `ems-employees` integrity | Public `UPDATE`/`DELETE`; no soft delete, approval, versioning, or immutable audit | Attacker, negligent insider | None | Tampering/deletion of HR records; operational and legal harm | R-06, R-11 |
| V-07 | Auth / login | Min password length 6; MFA disabled (`supabase/config.jsonc`); only project-level rate limits; no lockout/CAPTCHA/alerting; no idle timeout | Credential stuffer, brute-force bot, phisher | JWT expiry 3600s; refresh rotation; Supabase default rate limit 30 sign-ins | Account takeover; admin takeover escalates to Catastrophic | R-09, R-21 |
| V-08 | Admin role | Single all-or-nothing `is_admin` flag; admin sees decrypted phone and salary/address; no logging of views/exports; no separation of duties | Malicious/compromised admin | Server-side admin verification in Edge Function | Insider exfiltration; repudiation | R-10, R-18 |
| V-09 | Logging/monitoring | No structured audit logs or alerts for auth, CRUD, admin views, or exports; only `console.error` in Edge Function | Any attacker/insider | None | Breach goes undetected; unable to support NPC 72-hour notification or audit evidence | R-11 |
| V-10 | Keys / secrets | `PHONE_ENCRYPTION_KEY` static `v1:` version, no rotation/recovery/escrow documented; service role key in function env; no secret-scanning evidence | Insider, CI misconfig, repo mistake | Server-only env; `.env` gitignored; anon key only in client | All phones decryptable/unrecoverable; full DB bypass via service role | R-13, R-14, R-20 |
| V-11 | Backups / continuity | No tested restore, BIA, MTD/RTO/RPO, or DRP in repository; single cloud project/static host assumed | Ransomware, provider outage, accidental deletion | Provider-managed backups assumed | Prolonged outage and/or total loss of HR records | R-15, R-16 |
| V-12 | `ems-users` management | `useUsers.ts` inserts users directly from the client with the anon key; "Add User" does not provision Supabase Auth credentials; only HTML `required` validation; no server-side validation | Admin error, attacker with write access | DB unique email constraint | Invalid/orphan profiles, inconsistent onboarding, role tampering | R-01, R-07 |
| V-13 | Edge Function availability | CORS `Access-Control-Allow-Origin: *`; no per-user rate limit/quota; single function handles all admin CRUD | Any valid-token holder/abuser | `verify_jwt: true`; non-admin gets 403 | Invocation flood, cost overrun, availability degradation | R-22 |
| V-14 | Client/session | No CSP visible; Supabase JS persists session client-side by default; no idle logout; UI-only RBAC; React escaping is the main XSS defense | XSS/extension/shared-device attacker | React auto-escaping; HTTPS assumed | Session token theft; UI bypass; data exposure | R-21, R-23 |
| V-15 | Supply chain / repository | Large transitive npm tree; no evidence of `npm audit`/Dependabot/SBOM; Render deploys directly from GitHub without documented branch protection | Malicious package/contributor; repo compromise | Lockfile; `.env` gitignored | Malicious client code, exfiltration of admin session/decrypted phone | R-19, R-20 |
| V-16 | Privacy governance | No privacy notice/consent, retention/disposal schedule, ROPA, DPO contact/procedure, or breach runbook in repo or UI | Regulator/complainant; accidental non-compliance | None | RA 10173 non-compliance, penalties, reputational harm | R-12 |
| V-17 | Data minimization | `salary` and `address` collected without documented business need; phone shown unmasked; no retention limit | Insider, privacy complainant | Optional fields; admin-only display for salary/address | Excess exposure; regulatory challenge | R-03, R-04, R-18 |
| V-18 | Availability | Single Supabase project/region and single Render site; no offline HR fallback | DDoS, provider outage | Provider CDN/SLA assumed | Short-term HR operational disruption | R-16, R-24 |

### 4.3 Asset–Threat Pairing Summary

| Asset Group | Primary Threats | Key Vulnerabilities |
| --- | --- | --- |
| `ems-employees` (all columns) | Anonymous bulk read, tampering/deletion, insider disclosure, encryption bypass | V-01, V-03, V-05, V-06, V-17 |
| `ems-users` / admin role | Privilege self-escalation, credential stuffing, insider abuse | V-02, V-07, V-08, V-12 |
| `ems-employees-public` + Auth | Self-signup abuse, directory harvesting | V-04, V-07 |
| `employee-secure` + keys | Key compromise, DoS, validation bypass, secret leak | V-05, V-10, V-13 |
| Backups / infrastructure | Ransomware, region outage, provider failure, accidental deletion | V-11, V-18 |
| Privacy & audit governance | Undetected breach, regulatory action, unverifiable controls | V-09, V-16 |

---

## 5. Task 3 — 5×5 Risk Scoring & Prioritization

### 5.1 Likelihood Scale (1–5)

| Rating | Label | Approx. Probability (1 year) | EMS-Specific Definition |
| --- | --- | --- | --- |
| 1 | Rare | ≈1% | No credible attack path; strong, verified controls; requires multiple unlikely preconditions |
| 2 | Unlikely | 1–10% | Path exists but requires significant access/time or special conditions; controls reduce but do not eliminate |
| 3 | Possible | 10–50% | Could occur within a year; known exploit path; some controls exist but are incomplete or bypassable |
| 4 | Likely | 50–90% | Strong reason to expect occurrence; exposure is trivial or discoverable (e.g., public anon key + permissive policy) |
| 5 | Almost Certain | ≈90%+ | Occurrence expected or already trivial/public; no effective control |

### 5.2 Impact Scale (1–5)

Adapted from the CS 313 module bands, contextualized to EMS:

| Rating | Label | Approx. Loss / Consequence | EMS-Specific Definition |
| --- | --- | --- | --- |
| 1 | Negligible | < Php 10,000 | Cosmetic or minimal disruption; no personal data; immediate recovery |
| 2 | Minor | Php 10,000 – 100,000 | Internal/org directory data only; short disruption; no regulatory notification |
| 3 | Moderate | Php 100,000 – 500,000 | Limited personal data exposure or temporary outage; internal review/complaint; manageable recovery |
| 4 | Major | Php 500,000 – 2,000,000 or SPI leak | Sensitive/financial employee data exposure; RA 10173 notification/penalties; reputational and legal harm |
| 5 | Catastrophic | > Php 2,000,000 or large-scale RA 10173 breach | Full database/admin compromise, large-scale breach, statutory penalties, loss of trust, inability to operate HR |

### 5.3 Risk Score & Action Thresholds

**Risk Score = Likelihood (L) × Impact (I)**, range 1–25.

| Score | Rating | Required Action | Escalation / Owner | Remediation Target |
| --- | --- | --- | --- | --- |
| 1–4 | **Low** | Monitor / accept (documented sign-off) | Risk Owner; quarterly review | Review quarterly / on change |
| 5–9 | **Medium** | Remediate within **90 days** | Functional Owner + Security/DPO | ≤ 90 days |
| 10–15 | **High** | Remediate within **30 days** | Project Owner + Security/DPO | ≤ 30 days |
| 16–25 | **Critical** | **Immediate executive escalation**; interim containment now, fix before production | Executive Sponsor + DPO + IT Head | Immediate (0–72 hours) |

### 5.4 5×5 Risk Matrix

Rows = Likelihood, Columns = Impact. Cell = Score (Rating).

| Likelihood \ Impact | 1 – Negligible | 2 – Minor | 3 – Moderate | 4 – Major | 5 – Catastrophic |
| --- | --- | --- | --- | --- | --- |
| **5 – Almost Certain** | 5 (Medium) | 10 (High) | 15 (High) | 20 (Critical) | 25 (Critical) |
| **4 – Likely** | 4 (Low) | 8 (Medium) | 12 (High) | 16 (Critical) | 20 (Critical) |
| **3 – Possible** | 3 (Low) | 6 (Medium) | 9 (Medium) | 12 (High) | 15 (High) |
| **2 – Unlikely** | 2 (Low) | 4 (Low) | 6 (Medium) | 8 (Medium) | 10 (High) |
| **1 – Rare** | 1 (Low) | 2 (Low) | 3 (Low) | 4 (Low) | 5 (Medium) |

### 5.5 Risk Register (Current-State Scoring)

| Risk ID | Asset & Threat Scenario | Likelihood (1–5) | Impact (1–5) | Score (L × I) | Rating & Action | Justification / Rationale |
| --- | --- | --- | --- | --- | --- | --- |
| **R-01** | `ems-users` — Privilege escalation: anonymous/regular user updates `is_admin = true` via public REST, then accesses `/users` and admin Edge Function actions | 4 (Likely) | 5 (Catastrophic) | **20** | **Critical** — Immediate executive escalation (fix before production; 0–72 h) | Anon key is public in the SPA; README RLS allows `update` to `anon, authenticated` with `using(true)`/`with check(true)`; `employee-secure` trusts `ems-users.is_admin`. One PATCH grants full admin CRUD and decrypted phone access. L=4 (trivial, public, likely to be found); I=5 (complete compromise + SPI breach). |
| **R-02** | `ems-employees` (base fields: names, `email`, `phone` ciphertext, `created_at`) — Unauthenticated bulk read/exfiltration through PostgREST using public anon key | 4 (Likely) | 4 (Major) | **16** | **Critical** — Immediate executive escalation (0–72 h) | Underlying table RLS grants `SELECT` to `anon, authenticated` (`using(true)`), bypassing the `ems-employees-public` UI path. Direct query returns every row; `email` is plaintext, `phone` is AES-GCM ciphertext (`v1:`). Bulk personal-data exposure is Major (SPI leak, phishing, RA 10173). L=4: anon key public, query trivial. |
| **R-03** | `ems-employees.salary` (**custom column**) — Unauthorized disclosure of compensation data via public read path; insider curiosity | 4 (Likely) | 4 (Major) | **16** | **Critical** — Immediate executive escalation (0–72 h) | `salary` is stored as a plaintext numeric column and inherits the public `SELECT` policy; the non-admin UI filter does not protect the API. Compensation is high-sensitivity financial personal data; disclosure harms trust and invites wage-privacy complaints/regulatory exposure. L=4 (same trivial read path); I=4 (Major financial/privacy harm). |
| **R-04** | `ems-employees.address` (**custom column**) — Unauthorized disclosure of home addresses enabling targeted phishing, social engineering, or physical-safety risk | 4 (Likely) | 3 (Moderate) | **12** | **High** — Remediate within 30 days | `address` is plaintext and publicly readable through the same RLS gap. Standalone harm is Moderate (second-stage targeting required), so I=3; L=4 because exposure is deterministic while the policy remains. Fix bundled with RLS least-privilege work. |
| **R-05** | `ems-employees.phone` — Encryption/validation bypass: direct REST insert/update writes plaintext or malformed phone, bypassing the Edge Function | 3 (Possible) | 4 (Major) | **12** | **High** — Remediate within 30 days | AES-256-GCM and 11-digit validation exist only in `employee-secure`; public `INSERT/UPDATE` policies on `ems-employees` allow direct writes. L=3 (requires crafted request/discoverable API); I=4 (defeats phone protection, writes plaintext SPI, corrupts data). |
| **R-06** | `ems-employees` — Record tampering or destruction: public `UPDATE`/`DELETE` policies allow alteration/deletion of employee records | 3 (Possible) | 4 (Major) | **12** | **High** — Remediate within 30 days | RLS allows writes to `anon`/`authenticated`; no soft delete, approval, or immutable log. L=3 (deliberate attack or careless script); I=4 (integrity/availability loss in HR system of record, operational/legal harm). |
| **R-07** | `ems-users` directory — Public read exposes full names, emails, and admin flags | 4 (Likely) | 3 (Moderate) | **12** | **High** — Remediate within 30 days | Public `SELECT` on `ems-users` reveals the user directory and identifies administrators, enabling targeted phishing. No passwords live in this table (Auth handles credentials), so I=3 (Moderate PII/targeting); L=4 (trivial anonymous read). |
| **R-08** | `ems-employees-public` view + open self-signup — Any self-registered Auth user without an `ems-users` profile is treated as authenticated and can read the employee directory view | 4 (Likely) | 3 (Moderate) | **12** | **High** — Remediate within 30 days | `enable_signup` is true (API, even without UI); `ProtectedLayout` marks any valid session authenticated even when profile lookup fails; non-admin path reads the public view. L=4; I=3 (directory-level PII). **If view includes `email`/`phone`/`salary`/`address`, escalate to Critical (16) — verify (A-02).** |
| **R-09** | Auth/login flow — Credential stuffing or brute force due to weak password minimum (6), no MFA, no app-level lockout/CAPTCHA | 3 (Possible) | 4 (Major) | **12** | **High** — Remediate within 30 days | Min length 6, MFA disabled, only shared project-level Supabase rate limits (30 sign-ins/hour); no lockout/alerting. L=3 (common automated attack, partially throttled); I=4 (Major account takeover; rises to 5/Catastrophic if admin account is compromised). |
| **R-10** | Insider / privileged admin — Misuse of admin access to view decrypted phone and salary/address; no logging, no separation of duties | 3 (Possible) | 4 (Major) | **12** | **High** — Remediate within 30 days | Admin role is all-or-nothing; admin `list` decrypts all phones; no audit trail of views/exports; no dual control. L=3 (privileged insider, low deterrence); I=4 (Major SPI/financial exfiltration). |
| **R-11** | Audit logging & monitoring — No structured CRUD/auth/admin-view logs or alerts; repudiation and undetected breach | 4 (Likely) | 3 (Moderate) | **12** | **High** — Remediate within 30 days | Only `console.error` exists in the Edge Function; no audit trail or SIEM alerts. Given public write exposure, abuse is likely to go undetected; organization cannot produce evidence for NPC inquiries or the 72-hour notification duty. L=4; I=3. |
| **R-12** | Legal / compliance — RA 10173 gaps: no privacy notice/consent, retention/disposal schedule, ROPA, DPO procedure, or breach runbook | 3 (Possible) | 4 (Major) | **12** | **High** — Remediate within 30 days | App collects names, email, phone, address, salary without visible privacy notice/consent or retention policy. L=3 (inspection/complaint possible); I=4 (Major regulatory/legal and reputational exposure under RA 10173). |
| **R-13** | `PHONE_ENCRYPTION_KEY` — Key compromise, loss, or lack of rotation: all phone ciphertexts decryptable or unrecoverable | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days | Single 32-byte key in Edge env; static `v1:` versioning; no rotation/recovery/escrow documented. L=2 (key not shipped to client); I=5 (compromise decrypts all phones; loss destroys data). |
| **R-14** | `SUPABASE_SERVICE_ROLE_KEY` — Exposure through repo misconfiguration, logs, or insider grants full database bypass | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days | Service role bypasses all RLS; currently server-only (good), `.env` has only anon. L=2 (Unlikely with separation); I=5 (full data compromise if leaked). |
| **R-15** | Database & backups — Ransomware, corruption, or accidental deletion with untested restores and no documented BIA/DRP | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days | Managed backups assumed but restore not evidenced; no BIA/MTD/RTO/RPO or 3-2-1-1-0 plan. L=2 (managed platform); I=5 (total loss of HR records is Catastrophic). |
| **R-16** | Supabase / Render infrastructure — Provider outage, region failure, or account suspension; no documented BIA/RTO/RPO/failover | 3 (Possible) | 3 (Moderate) | **9** | **Medium** — Remediate within 90 days | Single cloud project/region and single static host; no continuity plan. L=3 (cloud outages occur); I=3 (temporary operational disruption). |
| **R-17** | `ems-employees.department` and `ems-employees.position` (**custom columns**) — Org-structure reconnaissance via public view/direct read | 4 (Likely) | 2 (Minor) | **8** | **Medium** — Remediate within 90 days | Internal org data, low standalone harm (I=2 Minor) but valuable for targeted phishing/reconnaissance. L=4 while public exposure remains. Fix as part of RLS least-privilege/view harden. |
| **R-18** | Phone plaintext exposure in admin session — Decrypted phone in Edge response, browser DOM/table/dialog, devtools, extensions, or shoulder-surfing | 2 (Unlikely) | 4 (Major) | **8** | **Medium** — Remediate within 90 days | Admin `list` decrypts phone server-side and returns plaintext to the browser; displayed in table/edit dialog; unmasked. L=2 (requires local/client compromise or observation); I=4 (Major SPI exposure). |
| **R-19** | Supply chain — Malicious or vulnerable transitive npm package / build tampering exfiltrates admin session or decrypted phone | 2 (Unlikely) | 4 (Major) | **8** | **Medium** — Remediate within 90 days | Large transitive dependency tree; no evidenced `npm audit`/Dependabot/SBOM; Render builds from repo. L=2; I=4 (Major client-side compromise). |
| **R-20** | GitHub repo / CI-CD — Compromised contributor, token, or branch injects malicious code or pivots to Supabase | 2 (Unlikely) | 4 (Major) | **8** | **Medium** — Remediate within 90 days | Repo drives Render deploys; `.env` gitignored and only anon key is client-side. L=2 (requires repo access compromise); I=4 (Major code/data compromise). |
| **R-21** | Session / JWT — Token theft via XSS, extension, or shared workstation; no idle timeout; session persisted client-side | 2 (Unlikely) | 4 (Major) | **8** | **Medium** — Remediate within 90 days | Supabase JS persists session client-side by default; no idle timeout; React escaping lowers XSS likelihood. L=2; I=4 (Major; admin token theft is severe). |
| **R-22** | `employee-secure` Edge Function — Invocation flood / cost overrun; no per-user rate limiting; CORS `*` | 3 (Possible) | 2 (Minor) | **6** | **Medium** — Remediate within 90 days | `verify_jwt: true` limits to valid tokens, but any logged-in user can invoke repeatedly; no quotas; CORS wildcard. L=3; I=2 (Minor availability/cost impact). |
| **R-23** | Stored/reflected XSS in employee/user fields rendered in admin tables | 1 (Rare) | 4 (Major) | **4** | **Low** — Monitor / accept; add CSP | React JSX auto-escapes; no `dangerouslySetInnerHTML`/rich text. L=1 (Rare); I=4 (Major if admin session captured). Low; monitor and add defense-in-depth CSP. |
| **R-24** | Render static site — Volumetric DDoS or deploy defacement | 2 (Unlikely) | 2 (Minor) | **4** | **Low** — Monitor / accept (provider SLA) | Public static site; provider CDN/DDoS protection assumed; no sensitive data in build except public anon key. L=2; I=2 (Minor disruption). Accept/monitor with integrity checks. |

### 5.6 Risk Profile Summary

| Rating | Count | Risk IDs |
| --- | --- | --- |
| Critical (16–25) | 3 | R-01 (20), R-02 (16), R-03 (16) |
| High (10–15) | 12 | R-04 – R-15 |
| Medium (5–9) | 7 | R-16 – R-22 |
| Low (1–4) | 2 | R-23, R-24 |
| **Total** | **24** | |

**Root-cause analysis:** R-01, R-02, R-03, R-04, R-05, R-06, R-07, R-08, and R-17 all trace to one design flaw — **trusting the UI/client for authorization while database RLS grants broad public access**. A single RLS/auth hardening package eliminates or sharply reduces nine scenarios at once. R-01 is the highest single risk because it converts a read/write exposure into full administrative takeover.

### 5.7 Prioritized Remediation Order

| Priority | Window | Risks | Actions |
| --- | --- | --- | --- |
| **P0 — Emergency** | 0–72 hours | R-01, R-02, R-03, R-04, R-05, R-06, R-07, R-08, R-17 | Revoke `anon`/`authenticated` grants on `ems-employees` and `ems-users`; enable default-deny RLS; restrict users to own-row SELECT; route all writes through admin-verified Edge Function; disable public signup; verify with negative REST tests |
| **P1 — 30 days** | ≤ 30 days | R-09 – R-15, R-18 | MFA for admins, password policy ≥12, lockout/rate limits; immutable audit logging; key management/rotation; secret scanning/branch protection; least privilege + separation of duties; privacy notice/consent/ROPA/retention/breach runbook; BIA + restore test + 3-2-1-1-0 |
| **P2 — 90 days** | ≤ 90 days | R-16, R-19 – R-22 | BIA/DRP/failover documentation; dependency scanning/SBOM; session idle timeout/CSP; Edge rate limits/CORS allowlist; masking of decrypted phone |
| **Monitor / Accept** | Quarterly | R-23, R-24 | CSP and XSS regression checks; provider DDoS/SLA monitoring; documented acceptance sign-off |

---

## 6. Task 4 — Justification & Defense

### 6.1 Why This Risk Assessment Plan Was Created

1. **Prioritize finite resources by measured risk.** The system has limited development time and no dedicated security budget; a 5×5 matrix distinguishes what must be fixed before go-live from what can be monitored, instead of treating all findings equally.
2. **Protect employee data subjects and demonstrate RA 10173 accountability.** The system stores personal and financial data (`email`, `phone`, `salary`, `address`) for real employees. A documented, repeatable assessment with owners, thresholds, and evidence is the basis for lawful processing, breach readiness, and NPC/audit response.
3. **Convert architecture into testable controls.** Each risk maps to a specific asset, vulnerability, treatment, owner, deadline, and verification artifact — closing the gap between "policy on paper" and production reality highlighted in the CS 313 module.
4. **Expose one root cause instead of scattered symptoms.** The assessment shows that nine risks stem from permissive RLS and client-trusted authorization, so remediation effort is concentrated where it produces the largest risk reduction.
5. **Support continuity and recovery.** The register is linked to a BIA, RTO/RPO targets, 3-2-1-1-0 backups, and DRP testing so the team avoids known failure patterns (unverified backups, DRP stored only on the crashed server, unrealistic RTO/RPO promises).

### 6.2 Why a Qualitative 5×5 Method Was Chosen

- **No reliable historical loss data or formal asset valuation exists** for this early-stage system; quantitative ALE would require invented monetary inputs for a 22-record internal dataset.
- **The 5×5 matrix is fast, transparent, and repeatable**, making it suitable for a small student/agile team and easy to defend in a review.
- **It captures intangible impacts** — regulatory exposure, trust, employee safety, reputation — that are hard to price but central to RA 10173.
- **The scales are anchored** (probability bands and PHP impact bands from the CS 313 module) rather than subjective labels, reducing arbitrary scoring.
- **Quantitative CBA can be layered on major controls.** Illustrative sanity check for the top root cause (assumptions stated, not a formal valuation):
  - Assume a full `ems-employees` breach costs **SLE = Php 500,000** in investigation, notification, remediation, and regulatory response.
  - Before fix: **ARO = 0.5** (once every two years) → **ALE_before = 500,000 × 0.5 = Php 250,000/year**.
  - After RLS fix: **ARO = 0.05** (once in 20 years) → **ALE_after = 500,000 × 0.05 = Php 25,000/year**.
  - Safeguard cost: ~16 developer hours at Php 500/hour = **ACS ≈ Php 8,000 one-time**.
  - **CBA = 250,000 − 25,000 − 8,000 = +Php 217,000/year** → strongly justified even before assigning the full score.

### 6.3 Rationale for Likelihood and Impact Assignments

**How L was assigned:** Likelihood reflects the probability of exploitation within one year given the *current* controls. Where exposure is trivial because of the public anon key and a permissive policy, L is 3–4. Where exploitation requires special access (key custody, repo access, device compromise), L is 2. Where technical safeguards (React escaping, provider DDoS protection) make exploitation rare, L is 1–2.

**How I was assigned:** Impact reflects the type of data and consequence, anchored to the module's PHP/SPI bands:
- **5 (Catastrophic):** full database or admin compromise, all phones decryptable, total HR data loss.
- **4 (Major):** SPI/financial employee data exposure, account takeover, major compliance exposure.
- **3 (Moderate):** directory-level PII, temporary operational disruption.
- **2 (Minor):** internal org data only or minor availability/cost impact.

**Specific rating justifications (defense highlights):**

| Risk | Rating | Defense |
| --- | --- | --- |
| R-01 (20) | 4×5 | Only one unauthenticated REST call is required; the Edge Function already trusts `ems-users.is_admin`. Impact is Catastrophic because it yields full CRUD plus phone decryption. This is the single highest-leverage fix. |
| R-02 (16) | 4×4 | Public `SELECT` on the whole table bypasses the UI. Impact is Major (not Catastrophic) because phone is ciphertext and the dataset is ~22 employees; still a reportable SPI/personal-data incident. |
| R-03 (16) vs R-04 (12) | 4×4 vs 4×3 | Both share RLS exposure, but `salary` is financial personal data with direct privacy/trust/regulatory impact (I=4), while `address` requires second-stage targeting to cause harm (I=3). |
| R-09 (12) | 3×4 | Default Supabase rate limits partially throttle attacks (so not L4), but MFA is off and minimum password is 6 (so L3, I4). If the compromised account is admin, impact rises to I=5. |
| R-13/R-14/R-15 (10 each) | 2×5 | Keys/secrets/backups are server-side or managed, so likelihood is Unlikely; but any failure is Catastrophic, keeping them High and requiring 30-day action. |
| R-17 (8) | 4×2 | Department/title are low-sensitivity internal data (I=2 Minor) even though the exposure path is trivial (L=4). |
| R-23 (4) | 1×4 | React auto-escaping makes XSS Rare (L=1); impact would be Major if it happened, yielding Low (4) — monitored, not ignored. |

**Why phone encryption does not remove phone risks:** AES-256-GCM reduces at-rest confidentiality risk on the legitimate Edge Function path, which is why phone is not scored at plaintext-breach severity. However, encryption is not access control: direct REST writes bypass it (R-05), admins still receive plaintext (R-18), and the key is a single point of failure (R-13). The register therefore keeps these scenarios but at more precise, lower scores.

### 6.4 Defense of Prioritization

- **Score-first, then root-cause bundling.** Sorting by score yields R-01, R-02, R-03 as Critical. Because they share the RLS root cause, they are fixed together in a single emergency migration rather than as separate projects.
- **Risk aggregation matters.** R-01–R-08 and R-17 are not independent; one misconfigured policy exposes many fields and functions. The combined exposure justifies an immediate 0–72 hour response even though only three rows reach 16+.
- **Quick wins first.** Revoking grants and enabling default-deny RLS is low effort and reduces many scores simultaneously. MFA, logging, and key rotation follow within 30 days. Structural continuity and compliance work follow within 90 days.
- **Thresholds are enforced, not advisory.** Critical = immediate executive escalation; High = 30 days; Medium = 90 days; Low = monitored with documented acceptance. No Critical or High risk may be accepted without executive and DPO sign-off — directly addressing the "accepting critical risks without sign-off" failure pattern from the module.
- **Priority reflects both exploitability and harm.** R-01 outranks R-02/R-03 because it turns an anonymous read into full admin control; R-15 (backups) outranks R-16 (outage) because data loss is Catastrophic while a short outage is Moderate.

### 6.5 Defense of Chosen Controls

| Risk(s) | Control | Why This Control (and Not Another) | Verification Evidence |
| --- | --- | --- | --- |
| R-01 – R-08, R-17 | **Default-deny RLS; revoke anon grants; column-restricted view or Edge Function for non-admin; server-side admin checks on all writes including `ems-users`** | The current UI-only gating is bypassed by the public anon key. Database/API enforcement is the only reliable boundary; this is Mitigate at the root cause and is cheap compared with breach cost. | SQL policy diff; `anon` negative tests for SELECT/INSERT/UPDATE/DELETE return 0 rows/401/403; regular user cannot self-promote; view column audit |
| R-08, R-09, R-21 | **Disable open signup or make it invite-only; require an active `ems-users` profile in `ProtectedLayout`; MFA for admins; password policy ≥12; lockout/rate limits; session idle timeout and revoke on role change** | "Authenticated" must not mean "authorized." Signup is an unneeded attack surface; MFA and stronger credentials specifically address credential stuffing on admin accounts. | Auth config export; MFA enrollment report; failed-login lockout test; session timeout test; profile-allowlist test |
| R-05, R-06 | **Remove direct INSERT/UPDATE/DELETE privileges; all writes via admin-verified Edge Function; DB CHECK constraint requiring `phone` to match `^v1:` and validation; no client-side trust** | Encryption/validation in only one code path is bypassable. Defense-in-depth at the database prevents plaintext/invalid phone writes and tampering. | Direct anon write fails; unit tests for encrypt/validate; database constraint definition; audit entry per write |
| R-03, R-04, R-17 | **Data minimization and least privilege: drop `salary`/`address` if no documented business need; restrict fields to specific admin roles; mask by default** | Under RA 10173, collecting less data reduces both exposure and compliance burden. Avoid is appropriate where the field's business value does not justify its risk. | Data inventory sign-off with HR owner; revised form/view; access matrix |
| R-10, R-18 | **Least privilege / separation of duties; mask phone by default and require re-authentication to reveal; no plaintext phone logging; admin activity audit** | Administrators legitimately need data but not unlimited, unobserved access. Masking reduces casual and shoulder-surfing exposure; logging creates deterrence and accountability. | UI masking test; access matrix; audit log samples; signed admin policy |
| R-11, R-12 | **Immutable structured audit log (actor, role, action, record ID, timestamp, source IP) with alerts; privacy notice/consent, ROPA, retention/disposal schedule, DPO contact, breach runbook with 72-hour NPC notification** | Without logs, breaches go undetected and cannot be evidenced. Privacy documentation is a legal obligation under RA 10173 and supports audit findings classification. | Log samples and alert test; retention config; privacy notice screenshot; ROPA; breach runbook; tabletop minutes |
| R-13, R-14, R-19, R-20 | **Key/secret management: versioned keys, rotation and recovery procedure, KMS/secret manager where available, secret scanning, branch protection, 2FA, least-privilege deploy hooks** | These secrets can bypass every other control; separating and rotating them limits blast radius. Supply-chain controls prevent malicious client code from stealing sessions or decrypted data. | Key rotation runbook and test; secret-scan report; branch protection settings; dependency scan/SBOM |
| R-15, R-16, R-24 | **BIA (MTD/RTO/RPO), verified restore tests, 3-2-1-1-0 backups (off-site + immutable), documented DRP/IRP with out-of-band contacts, annual tabletop; provider SLA/insurance for residual transfer** | Backups are worthless if restores are unverified, and recovery plans must not live only on the failed system. Transfer (insurance/SLA) is used only for residual risks, not to excuse missing technical controls. | Timestamped restore test log; backup configuration; BIA/DRP documents; tabletop record; SLA/insurance certificate |
| R-22, R-23 | **Per-user Edge rate limits/quotas, CORS allowlist, cost alerts; CSP and continued React escaping/XSS regression checks** | Low-cost defense-in-depth; prevents avoidable availability/cost incidents and adds a second layer against script injection. | Rate-limit test (429); CORS header check; CSP header; XSS test results |

**Why not simply Accept or Transfer?** Under RA 10173, legal accountability for personal data cannot be outsourced, and cyber insurance does not remove the obligation to implement reasonable security. Accept is used only for Low residual risks (R-23, R-24) with documented sign-off; Transfer (provider SLA/insurance) is supplementary for residual infrastructure/continuity risk. Avoid (data minimization) is used for fields/accounts that do not need to exist.

### 6.6 Anticipated Defense Questions & Answers

| # | Question | Defense |
| --- | --- | --- |
| 1 | Why is R-01 scored Critical 20? | A single unauthenticated REST PATCH to `ems-users` sets `is_admin = true` because the documented RLS policy allows public update and the Edge Function trusts that column. No special access or tooling is required beyond the public anon key, and success yields full data control and phone decryption. L=4 × I=5 = 20. |
| 2 | The phone field is already encrypted — why is phone still in the register? | Encryption reduces at-rest confidentiality risk on the legitimate Edge path, but it is not access control. Direct REST writes bypass encryption/validation (R-05), admins still get plaintext in the browser (R-18), and the single key is a catastrophic single point of failure (R-13). Each remaining scenario is scored separately and lower where appropriate. |
| 3 | Why is `salary` 16 but `address` 12 if both are publicly readable? | Both inherit the same public SELECT policy (L=4), but impact differs: salary is financial personal data with direct regulatory/trust/insider consequences (I=4 Major), while address needs a second-stage targeting action to cause harm (I=3 Moderate). Both are fixed by the same RLS remediation. |
| 4 | Why are `department` and `position` only Medium? | They are internal org data with low standalone harm (I=2 Minor). They still matter because combined with email they improve phishing targeting, so they are remediated within 90 days as part of the same least-privilege view fix. |
| 5 | Why qualitative instead of quantitative? | There is no reliable historical loss data or asset valuation for a 22-record internal system; inventing precise ALE figures would create false confidence. The 5×5 matrix is transparent, fast, and captures regulatory/reputational harm. For major controls, an illustrative CBA (+Php 217k/year for the RLS fix) confirms the priority. |
| 6 | Why not assign all RLS issues Catastrophic? | Impact is rated by realistic consequence, not the root cause alone. Full admin takeover (R-01) is Catastrophic; bulk read of non-ciphertext employee data (R-02) is Major; salary exposure is Major; address is Moderate; department/position are Minor. Differentiating impact is what makes prioritization and resource allocation defensible. |
| 7 | Aren't the UI guards (`AdminRoute`, hidden columns, hidden Add button) sufficient? | No. The React SPA ships the public anon key and calls PostgREST directly; any user can replay requests with that key and bypass UI rendering. UI controls are usability features; RLS and server-side checks are the security boundary. |
| 8 | How will you know the controls actually work (avoid audit theater)? | Every risk has a verification artifact: negative RLS tests with the anon key, SQL policy diff, MFA enrollment report, lockout test, restore test log, audit-log samples, CSP/rate-limit header checks, and signed acceptance. Controls are re-tested quarterly and on every auth/schema change. |
| 9 | Why is R-15 (backups) High but only L=2? | Supabase is a managed platform, so an unrecoverable DB loss is Unlikely (L=2); however, because no restore test, BIA, RTO/RPO, or immutable off-site copy is documented, the impact of losing the HR system of record is Catastrophic (I=5). High = 10, remediate within 30 days. |
| 10 | What would change the scores? | If the deployed RLS is already hardened, most Critical/High rows drop sharply and the SQL evidence must be attached. If `ems-employees-public` exposes email/phone/salary/address, R-08 rises to Critical (16). Adding more sensitive fields (government IDs, health data, bank accounts) would raise impact; growth beyond the small dataset could raise large-scale breach impact. |

### 6.7 Limitations & Bias Controls

- Scores are based on **code/config review, not a penetration test**; negative testing should confirm exploitability.
- Qualitative ordinal scales are inherently judgment-based; bias is controlled by anchored definitions, documented rationale per row, peer review, and recalculation when incident data becomes available.
- The assessment assumes the production database matches the documented SQL; this must be verified as the first remediation step.
- The risk register is a living document: schema changes (including new custom columns), auth changes, hosting changes, or incidents trigger reassessment.

---

## 7. Risk Treatment & Residual Risk Roadmap

### 7.1 Treatment Strategy Summary

| Strategy | Count | Application |
| --- | --- | --- |
| **Mitigate** | 21 | R-01 – R-23 (technical/administrative controls to reduce likelihood and/or impact) |
| **Avoid** | 0 standalone (embedded) | Data minimization for optional `salary`/`address`; disable unneeded public signup |
| **Transfer** | 0 standalone (supplementary) | Provider SLA/CDN for R-24; cyber insurance/legal transfer for residual continuity risk — does not replace controls |
| **Accept** | 3 (after treatment) | R-23, R-24 and other Low residuals after documented sign-off |

### 7.2 Remediation Packages

| Package | Risks | Treatment | Controls | Owner | Target | Verification Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| **P-1 Emergency access-control lockdown** | R-01 – R-08, R-17 | Mitigate / Avoid | Revoke `anon`/`authenticated` grants and enable default-deny RLS on `ems-employees` and `ems-users`; users select own row only; remove all public INSERT/UPDATE/DELETE; route all employee writes through `employee-secure`; move user creation/role changes to admin-verified Edge Function; disable open signup; restrict `ems-employees-public` to minimum columns and authorized roles; suspend collection of `salary`/`address` unless business need is approved | Lead Developer + DBA | **0–72 hours** (Critical) / ≤30 days (High) | SQL migration diff; anon negative tests for all verbs; regular user cannot self-promote; view column audit; signed data-need review |
| **P-2 Identity & session hardening** | R-08, R-09, R-21 | Mitigate | Disable public signup or invite-only allowlist tied to pre-created `ems-users`; require active profile in `ProtectedLayout`; enable MFA (TOTP) for admins; password policy ≥12 with breach checks; progressive lockout/IP throttling/CAPTCHA; alert on failures; idle timeout; revoke sessions on role change; refresh token rotation | Lead Developer + Supabase Admin | ≤30 days | Auth config export; MFA enrollment report; failed-login lockout test; idle/logout test; session revocation test |
| **P-3 Privileged access, logging & privacy governance** | R-10, R-11, R-12, R-18 | Mitigate | Least privilege/role split (HR admin vs user admin); immutable audit log (actor, role, action, record, time, IP) with alerts and retention; mask phone by default, reveal on demand with re-auth; prohibit plaintext phone logging; privacy notice/consent; ROPA; retention/disposal schedule; DPO contact; breach runbook incl. 72-hour NPC notification; annual privacy impact assessment | Security/DPO + HR Owner | ≤30 days | Audit log samples and alert test; access matrix; UI masking test; privacy notice; ROPA; retention config; breach runbook; PIA record |
| **P-4 Cryptographic keys & secrets** | R-13, R-14, R-20 | Mitigate | Versioned key IDs (`v1:`, `v2:` …), rotation and recovery/escrow procedure, sealed backup of key, KMS/secret manager where available; least-privilege access to Edge secrets; secret scanning; branch protection; 2FA on GitHub; separate dev/prod credentials; periodic rotation | Supabase Admin + Lead Developer | ≤30 days | Rotation runbook and test log; key recovery test; secret-scan report; branch protection settings; credential inventory |
| **P-5 Resilience, BIA & DR** | R-15, R-16, R-24 | Mitigate / Transfer / Accept | BIA with MTD/RTO/RPO (see Appendix B); verified restore test; 3-2-1-1-0 backups (off-site + immutable/air-gapped); documented DRP/IRP with out-of-band contacts; quarterly restore test and annual tabletop; provider SLA/status monitoring; cyber insurance for residual; accept low DDoS risk with sign-off | IT Owner + DPO | ≤30 days (R-15) / ≤90 days (R-16, R-24) | Timestamped restore test log; backup config; BIA/DRP/IRP documents; tabletop minutes; SLA/insurance certificate; acceptance sign-off |
| **P-6 Supply chain, Edge & client hardening** | R-19, R-22, R-23 | Mitigate | `npm audit`/Dependabot/Dependabot alerts; pinned lockfile; SBOM; review new dependencies; per-user Edge rate limits/quotas; CORS allowlist; cost alerts; Content-Security-Policy; maintain React escaping; XSS regression checks | Lead Developer | ≤90 days | Scan reports; lockfile diff; SBOM; rate-limit 429 test; CORS header check; CSP header; XSS test results |

### 7.3 Residual Risk After Treatment

| Risk ID | Residual L | Residual I | Residual Score | Residual Rating |
| --- | --- | --- | --- | --- |
| R-01 | 1 | 5 | 5 | Medium |
| R-02 | 1 | 4 | 4 | Low |
| R-03 | 1 | 4 | 4 | Low |
| R-04 | 1 | 3 | 3 | Low |
| R-05 | 1 | 4 | 4 | Low |
| R-06 | 1 | 4 | 4 | Low |
| R-07 | 1 | 3 | 3 | Low |
| R-08 | 1 | 3 | 3 | Low |
| R-09 | 1 | 4 | 4 | Low |
| R-10 | 2 | 4 | 8 | Medium |
| R-11 | 2 | 3 | 6 | Medium |
| R-12 | 2 | 3 | 6 | Medium |
| R-13 | 1 | 5 | 5 | Medium |
| R-14 | 1 | 5 | 5 | Medium |
| R-15 | 1 | 5 | 5 | Medium |
| R-16 | 2 | 3 | 6 | Medium |
| R-17 | 1 | 2 | 2 | Low |
| R-18 | 1 | 3 | 3 | Low |
| R-19 | 1 | 4 | 4 | Low |
| R-20 | 1 | 4 | 4 | Low |
| R-21 | 1 | 4 | 4 | Low |
| R-22 | 1 | 2 | 2 | Low |
| R-23 | 1 | 4 | 4 | Low |
| R-24 | 2 | 2 | 4 | Low |

**Residual profile:** 0 Critical, 0 High, **8 Medium**, **16 Low**.

**Risk acceptance criteria:** Residual Medium items (R-01, R-10 – R-16) carry low likelihood but high potential impact and require a named owner, monitoring/verification evidence, and quarterly review; they are retained only because residual impact cannot be eliminated (e.g., key compromise or provider outage remains possible). No Critical or High residual risk is acceptable for production; any acceptance of Medium or above requires documented executive/DPO sign-off with expiry and compensating controls. Low residuals (R-23, R-24) are accepted/monitored with sign-off.

### 7.4 30 / 60 / 90-Day Roadmap

| Window | Milestones |
| --- | --- |
| **0–72 hours** | Emergency RLS lockdown and grant revocation; disable open signup; verify negative tests; check for prior exploitation signs in logs; if a breach is indicated, trigger RA 10173 breach assessment and NPC notification within 72 hours |
| **Days 4–30** | P-2, P-3, P-4 completion: MFA, password/rate policy, audit logging/alerts, key rotation/recovery, secret scanning/branch protection, least privilege, privacy governance package, BIA and first restore test |
| **Days 31–60** | Harden `ems-employees-public` and all views; mask phone/re-auth reveal; CSP and session idle timeout; Edge rate limits and CORS allowlist |
| **Days 61–90** | Dependency scanning/SBOM; DRP/IRP finalization, out-of-band contact sheet, tabletop exercise; residual risk review and acceptance sign-off; update this risk register |
| **Ongoing** | Monthly tracking of open Critical/High; quarterly register review and RLS negative tests; annual full reassessment, tabletop, and privacy impact assessment; event-driven reassessment on schema/auth/provider changes |

---

## 8. Governance, Monitoring & Review

### 8.1 Roles & Responsibilities

| Role | Responsibility |
| --- | --- |
| Executive Sponsor / Project Owner | Approves risk appetite, budgets, and any risk acceptance; receives Critical escalations |
| DPO / Privacy Lead | RA 10173 compliance, privacy notice/consent, ROPA, breach runbook, NPC notification, PIA |
| Security / IT Administrator | Supabase/Render configuration, RLS, keys/secrets, backups, audit logging |
| Lead Developer | Implements controls, negative tests, dependency/build security, evidence collection |
| HR Data Owner | Validates business need for each field (especially `salary`, `address`), approves access matrix |
| Internal Audit / Reviewer | Independent verification of evidence, sampling, findings classification (Conformity, OFI, Minor/Major NC) |

### 8.2 Monitoring & Key Risk Indicators

- Number of Critical/High risks past SLA (target: 0).
- RLS negative-test pass rate (target: 100% on every deploy; automated in CI where possible).
- Admin MFA enrollment rate (target: 100%).
- Audit log coverage of auth/CRUD/admin views (target: 100%) and alert response time.
- Restore test success and elapsed time against RTO/RPO (quarterly).
- Open privacy requests/incidents and breach-notification readiness.
- Dependency/secret scan findings and time-to-remediation.

### 8.3 Change Management Rule

Any new column on `ems-employees` (or any new table, API, integration, or auth change) must trigger: (1) asset inventory update, (2) classification and business-need review, (3) risk re-scoring, (4) privacy review, and (5) RLS/access test evidence. This directly enforces the README note that every added column must be included and assessed.

---

## 9. Appendices

### Appendix A — Current Control Inventory & Implementation Evidence

| Control ID | Control | Evidence (Repository) | Status | Related Risks |
| --- | --- | --- | --- | --- |
| C-01 | Email/password login, logout, session check, protected routes | `src/components/Authentication/LoginForm.tsx`, `src/components/Layout/ProtectedLayout.tsx`, `src/components/Layout/Header.tsx` | **Partial** — any valid session accepted; signup enabled | R-08, R-09, R-21 |
| C-02 | Admin route and nav gating | `src/components/Layout/AdminRoute.tsx`, `Header.tsx` | **Partial** — UI only, not a security boundary | R-01, R-02 |
| C-03 | Non-admin column hiding | `src/components/Employees/EmployeeTable.tsx` filters `email`, `phone`, `salary`, `address` | **Partial** — API bypass | R-02, R-03, R-04 |
| C-04 | Admin CRUD via Edge Function with JWT + `is_admin` verification | `supabase/functions/employee-secure/index.ts` | **Effective for that path** — bypassable via direct REST; `ems-users` written from client | R-01, R-05, R-06, R-07 |
| C-05 | AES-256-GCM phone encryption, random IV, `v1:` prefix, encrypt on create/update, decrypt on admin list | `supabase/functions/employee-secure/index.ts` | **Partial** — key management and direct-write bypass gaps | R-05, R-13, R-18 |
| C-06 | Client/server employee validation | `src/components/dialogs/EmployeeFormDialog.tsx`, `index.ts:isValidEmployee` | **Partial** — user form and direct REST not server-validated | R-05 |
| C-07 | Auth config hygiene (JWT expiry 3600s, refresh rotation, `verify_jwt: true`) | `supabase/config.jsonc` | **Partial** — min length 6, signup enabled, MFA off | R-08, R-09, R-21 |
| C-08 | Secrets separation | `.env` (only public keys, gitignored); Edge Function env | **Partial** — no rotation/scanning evidence | R-13, R-14, R-20 |
| C-09 | RLS policies | `README.md` SQL section | **Ineffective** — public `using(true)`/`with check(true)` | R-01 – R-08, R-17 |
| C-10 | User management | `src/pages/Protected/Users.tsx`, `src/hooks/useUsers.ts`, `UserFormDialog.tsx` | **Partial** — client-side insert, no Auth provisioning, HTML-only validation | R-01, R-07 |
| C-11 | Static hosting / deploy | Render build (`npm install && npm run build`, `dist`) | **Baseline** — no DRP/CSP evidence | R-16, R-24 |
| C-12 | Audit logging & privacy governance | None found | **Gap** | R-11, R-12 |

### Appendix B — Business Impact Analysis & BC/DR Alignment

**Recovery timeline rule applied:** RTO + WRT ≤ MTD (NIST SP 800-34 Rev. 1).

| Business Function / Asset | MTD | RTO | RPO | WRT | Justification | Recovery Strategy |
| --- | --- | --- | --- | --- | --- | --- |
| Authentication & Login (Supabase Auth) | 8 h | 4 h | 15 min | 1 h | Staff must sign in during business hours; session data low loss | Managed multi-AZ Auth (assumed); status monitoring; break-glass admin recovery runbook |
| Employee Directory & CRUD (`ems-employees` + `employee-secure`) | 24 h | 8 h | 1 h | 2 h | Core HR operations; daily updates; 1-hour data loss acceptable | Hourly snapshots/PITR; encrypted off-site backup + immutable copy; warm/cloud standby; documented runbook |
| User Administration (`ems-users`) | 48 h | 24 h | 24 h | 2 h | Infrequent role changes; not customer-facing | Daily backup; manual runbook; break-glass admin |
| Frontend SPA (Render) | 4 h | 1 h | N/A (source in Git) | 1 h | UI rebuildable from repo; no data loss | Git + Render redeploy; status monitoring; DNS fallback |
| Audit Logs | 24 h | 8 h | 1 h | 1 h | Required for investigation and compliance evidence | Append-only/immutable storage with off-site export |

**3-2-1-1-0 backup target:** 3 copies (production + managed backup + off-site export), 2 media types (DB snapshots + object storage export), 1 off-site (different region/provider), 1 immutable/air-gapped copy (object lock/WORM or offline export), 0 errors (quarterly timestamped restore test). **Gap:** current evidence exists only for provider-managed backups; restore has not been tested.

**DRP baseline elements:** (1) activation criteria/escalation (e.g., Severity 1 outage >30 minutes notifies IT Owner and DPO within 15 minutes); (2) out-of-band contact tree; (3) named role leads (Incident Commander, DB Recovery, Network/DNS); (4) step-by-step failover runbooks stored offline; (5) controlled failback. **Testing:** quarterly restore test, annual tabletop exercise, then progressive simulation. These counter the module's failure patterns: no unapproved acceptance of Critical risk, no unverified backups, no DRP stored only on the failed intranet, no temporary "audit theater" compliance, and no RTO/RPO promises unsupported by budget/site tier.

### Appendix C — Audit Evidence & Compliance Mapping

| Requirement / Control Objective | EMS Control | Risks | Evidence to Collect | Finding if Absent |
| --- | --- | --- | --- | --- |
| RA 10173 transparency & lawful basis; ISO/IEC 27001 privacy | Privacy notice/consent, ROPA, DPO contact | R-12 | Screenshot of notice, signed consent process, ROPA | Major Nonconformity |
| RA 10173 security measures; ISO A.5.15/A.8.3; OWASP A01 | Default-deny RLS, least privilege, server-side RBAC | R-01 – R-08, R-17 | SQL policy diff, anon negative tests, access matrix, code review | Major Nonconformity |
| RA 10173 encryption/security; ISO A.8.24; OWASP A02 | AES-256-GCM for phone + key management; consider salary/address | R-03, R-04, R-05, R-13 | Crypto code review, key rotation log, ciphertext sample, constraint definition | Major Nonconformity if bypassable |
| RA 10173 access control; ISO A.8.5; OWASP A07 | MFA, strong passwords, rate limiting, lockout, session timeout | R-09, R-21 | Auth config export, MFA report, lockout test | Minor/Major NC depending on scope |
| RA 10173 accountability; ISO A.8.15/A.8.16 | Immutable audit logging, monitoring/alerts, retention | R-11 | Log samples, alert test, retention config | Major Nonconformity |
| RA 10173 breach response (72-hour NPC notification) | Breach runbook, notification tree, incident log | R-12 | Signed runbook, tabletop minutes, contact sheet | Major Nonconformity |
| NIST SP 800-34 continuity; ISO A.5.30/A.8.13 | BIA, MTD/RTO/RPO, tested backups, DRP/IRP | R-15, R-16 | Timestamped restore log, BIA/DRP, tabletop record | Major Nonconformity |
| OWASP A04/A05/A06 supply chain & configuration | Lockfile, Dependabot/SBOM, branch protection, secret scanning, CSP | R-19, R-20, R-22, R-23 | Scan reports, SBOM, repo settings, CSP header | Opportunity for Improvement / Minor NC |

### Appendix D — Assumptions, Limitations & Verification Items

| ID | Assumption / Limitation | Verification Action |
| --- | --- | --- |
| A-01 | Deployed RLS matches `README.md` public policies | Inspect `pg_policies` and test with anon key; attach evidence; re-score if hardened |
| A-02 | `ems-employees-public` view exposes only non-restricted columns | Export view definition (`pg_get_viewdef`); confirm column list; if restricted fields present, R-08 → Critical (16) |
| A-03 | Dataset is ~22 employees and 5 user accounts | Confirm row counts; recalibrate large-scale breach impact if dataset grows |
| A-04 | Phone crypto implemented as described (`v1:` + base64 IV‖ciphertext) | Review Edge Function source and sample ciphertext; verify both create and update paths |
| A-05 | No penetration test or formal scan performed | Validate critical paths with negative tests and, where possible, an independent review |
| A-06 | No historical incident/loss data available | Adopt conservative assumptions; collect incident metrics over time to calibrate L and I |
| A-07 | Qualitative ordinal scoring is judgment-based | Use anchored scales, per-row rationale, peer review, and periodic recalibration |
| A-08 | Supabase/Render provider controls (SLA, multi-AZ, CDN) are assumed but not audited | Obtain provider security/compliance documentation and SLA terms for the audit binder |

### Appendix E — Glossary

- **ALE (Annualized Loss Expectancy):** SLE × ARO; expected yearly monetary loss.
- **ARO (Annualized Rate of Occurrence):** expected frequency per year.
- **BIA (Business Impact Analysis):** identifies critical functions and MTD/RTO/RPO targets.
- **CBA (Cost-Benefit Analysis):** ALE_before − ALE_after − annual safeguard cost.
- **DRP / BCP / IRP:** Disaster Recovery Plan / Business Continuity Plan / Incident Response Plan.
- **MTD (Maximum Tolerable Downtime):** longest acceptable outage before irreversible harm.
- **RPO (Recovery Point Objective):** maximum acceptable data loss, in time.
- **RTO (Recovery Time Objective):** maximum acceptable time to restore IT systems.
- **WRT (Work Recovery Time):** time after restoration to verify data and resume work.
- **RLS (Row Level Security):** PostgreSQL row-filtering policy enforced by Supabase PostgREST.
- **SPI:** Sensitive Personal Information (project designation for `email` and `phone` fields).
- **SLE (Single Loss Expectancy):** Asset Value × Exposure Factor.
- **3-2-1-1-0:** 3 copies, 2 media, 1 off-site, 1 immutable/air-gapped, 0 restore errors.

---

## 10. References

1. Congress of the Philippines. (2012). *Republic Act No. 10173: Data Privacy Act of 2012*. Official Gazette of the Republic of the Philippines.
2. National Institute of Standards and Technology. (2010). *Contingency Planning Guide for Federal Information Systems* (NIST SP 800-34 Rev. 1). U.S. Department of Commerce.
3. CS 313 Module: *Risk Management and Compliance: Risk Assessment, Security Audits, and Business Continuity Planning*. (Course material, `3. Risk Management and Compliance.pdf`).
4. ISO/IEC 27001:2022 – *Information security, cybersecurity and privacy protection — Information security management systems — Requirements*.
5. ISO 31000:2018 – *Risk management — Guidelines*.
6. OWASP Foundation. (2021). *OWASP Top 10:2021* (A01 Broken Access Control, A02 Cryptographic Failures, A04 Insecure Design, A05 Security Misconfiguration, A07 Identification and Authentication Failures).
7. Supabase Documentation. *Row Level Security*, *Edge Functions*, and *Authentication*.
8. Project Repository. `README.md`, `supabase/config.jsonc`, `supabase/functions/employee-secure/index.ts`, `src/`.
