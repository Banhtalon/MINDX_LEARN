# Design System: MINDX LEARN 2026

> **Single Source of Truth** for the MINDX LEARN visual language, tokens, component primitives, layout grid, and responsive behavior. Synchronized 100% with [`design-system/mindx-learn/MASTER.md`](./design-system/mindx-learn/MASTER.md).

---

## 1. Visual Theme & Atmosphere

**MINDX LEARN 2026** is a calm, warm-minimalist **Tech & AI Learning Space** built for Vietnamese students, teachers, and center administrators across 14-session coding and robotics tracks (`Basic -> Advanced -> Intensive`).

- **Editorial Clarity over Visual Noise:** An airy alabaster canvas (`#FAFBFC`) paired with crisp pure white cards (`#FFFFFF`), soft neutral grouping containers (`#F6F7F9`), and razor-thin `1px solid #E5E7EB` hairline borders. Decorative blurred gradient blobs, neon glows, and heavy brutalist borders are intentionally excluded.
- **Role-Anchored Semantic Accent System:** Every user role has an unmistakable, restrained visual signature:
  - **MindX Terracotta Red (`#B83227`)** anchors the `mindX` brand mark, primary learning CTAs, and Student workspace accents.
  - **Calm Cobalt Blue (`#3B62D6`)** anchors Teaching, class management, grading queues, curriculum editing, and Staff Preview banners.
  - **Modern Charcoal (`#1F2430`)** anchors authentication, Admin/system operations, and neutral primary actions.
- **Friendly Tactile Learning Warmth:** The public landing experience pairs crisp editorial Vietnamese typography with a warm 3D studio learning illustration on a seamless `#F3F4F6` studio backdrop and soft pastel progression cards for the three curriculum tiers (`Basic`, `Advanced`, `Intensive`).
- **Dark IDE Code Island Exception:** Embedded code snippets inside lessons preserve the **Antigravity Dark IDE** aesthetic (`#0d1117` / `#161b24`) so students read Python, JavaScript, HTML, and CSS in an authentic developer environment against the light page canvas.

---

## 2. Color Palette & Roles

### 2.1. Surfaces & Neutrals

| Role | Token / CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **App Canvas** | `--mindx-canvas` | `#FAFBFC` | Global `body` background and subtle table row hover |
| **Pure White** | `--mindx-white` | `#FFFFFF` | Cards, navbar, footer, dialogs, form input interiors |
| **Soft Panel** | `--mindx-panel` | `#F6F7F9` | Nested grouping panels (Role Gateway, filter bars, table `thead`, KPI sub-cards) |
| **Media Studio Frame** | `--mindx-media` | `#F3F4F6` | Hero illustration frame, segmented pill tracks, neutral/locked badges |
| **Primary Ink** | `--mindx-ink` | `#181C24` | Headings, primary labels, `LEARN` wordmark, high-priority data |
| **Secondary Ink** | `--mindx-ink-secondary` | `#525866` | Body paragraphs, descriptions, inactive navigation links, table headers |
| **Muted Ink** | `--mindx-ink-muted` | `#6B7280` | Brand subtitle, timestamps, metadata, placeholders, footer copy |
| **Hairline Border** | `--mindx-border` | `#E5E7EB` | Default `1px` border on cards, navbar/footer dividers, inputs, modals |
| **Hover Border** | `--mindx-border-hover` | `#D1D5DB` | Interactive card/button hover strokes |
| **Subtle Divider** | `--mindx-divider` | `#ECEEF2` | Table row dividers (`divide-[#ECEEF2]`) and nested section borders |

### 2.2. Brand & Role Interactive Accents

| Accent Family | Primary | Hover | Soft Tint BG | Soft Border | Assigned Role / Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MindX Red** | `#B83227` | `#9E2A21` | `#FDF2F1` | `#F5CFCB` | Brand (`mindX`), Hero/Student primary CTA, Student active nav & progress bar, irreversible destructive confirms |
| **Calm Cobalt Blue** | `#3B62D6` | `#2F50B5` | `#EEF3FE` | `#CBD9FA` | Teacher/Teaching primary CTA, Teacher active nav & badge, curriculum save/publish actions, Staff Preview banner, keyboard focus ring |
| **Modern Charcoal** | `#1F2430` | `#11151C` | `#F3F4F6` | `#E5E7EB` | Header `Đăng nhập` CTA, Staff login submit, Admin/system primary CTA, Admin active nav & badge |

### 2.3. Curriculum Roadmap Pastels (Fixed Order: `Basic -> Advanced -> Intensive`, 14 Sessions Each)

| Level | Order | Background | Accent / Text / Icon | Border | Vietnamese Label |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Basic** | 1 (Lowest) | `#EBF3FD` | `#2E5A88` | `#D6E6FB` | `Khởi đầu` · `14 buổi học` |
| **Advanced** | 2 (Intermediate) | `#FDF3D7` | `#8A5E14` | `#F6E3AD` | `Nâng cao` · `14 buổi học` |
| **Intensive** | 3 (Highest) | `#EFEAFD` | `#5B38B5` | `#DDD3FA` | `Chuyên sâu` · `14 buổi học` |

### 2.4. Semantic Status Tokens (WCAG AA `>= 4.5:1`)

| Status | Soft BG | Ink Text | Border | Vietnamese Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `#ECFDF3` | `#0F6B43` | `#BFEAD2` | `Đạt`, `Hoàn thành`, `Đã xuất bản`, `Hoạt động`, Storage healthy |
| **Warning** | `#FEF7E6` | `#8F5B0A` | `#F6DF9F` | `Chờ chấm`, `Đang học`, `Bản nháp`, `Cần đối chiếu`, Offline Demo banner, Storage `>= 700 MB` |
| **Error / Danger** | `#FEF2F2` | `#B42318` | `#F8C9C5` | `Cần làm lại`, `Chưa đạt`, `Lỗi`, `Lưu trữ`, Live bootstrap error, Storage hard limit `800 MB` |
| **Neutral / Locked** | `#F3F4F6` | `#6B7280` | `#E5E7EB` | Locked sessions, archived metadata, disabled states |

### 2.5. Dark IDE Code Block Palette (`.agy-code-*` & `.agy-tok-*`, Preserved Verbatim)

- Container: `#0d1117`, Border: `#262f3d`, Header: `#161b24`, Gutter: `#0b0f16` (line numbers `#556277`), Base Code Text: `#e6edf3`.
- Syntax tokens: Comment `#768396`, Keyword `#c792ea`, Self `#ff7b72`, Class `#ffcb6b`, Function `#82aaff`, String `#c3e88d`, Number `#f78c6c`, Property `#7fdbca`, Tag `#ff7b72`, Operator `#89ddff`, Punctuation `#94a3b8`.

---

## 3. Typography Rules

### 3.1. Font Stack

- **Primary UI & Display Font:** **Be Vietnam Pro** loaded via `next/font/google` (`subsets: ['latin', 'vietnamese']`, weights `400`, `500`, `600`, `700`, `800`, CSS variable `--font-be-vietnam-pro`). Selected specifically for balanced Vietnamese diacritics (e.g., `ệ`, `ổ`, `ữ`, `ắ`) without vertical collision across headlines and compact UI tables.
- **Code & Technical Identifiers:** `'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (used for `.agy-code-*`, student codes, PIN badges, and class codes).

### 3.2. Type Scale

| Token | Desktop Size | Mobile Size | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | `44px` | `34px–36px` | `800` | `1.14` | `-0.025em` | Landing hero headline (`Học hôm nay. Sáng tạo ngày mai.`) |
| **Page Title (H1)** | `28px–32px` | `24px` | `800` | `1.22` | `-0.02em` | Workspace page titles |
| **Section Heading (H2)** | `20px–22px` | `18px–20px` | `700` | `1.3` | `-0.015em` | Section headers (`Bắt đầu hành trình của bạn`, `Lộ trình học tập`) |
| **Card Title (H3)** | `16px–18px` | `16px` | `700` | `1.35` | `-0.01em` | Card titles, dialog headers |
| **Body Default** | `15px–16px` | `14px–15px` | `400` | `1.6` | `0em` | Hero lead, descriptions, lesson prose |
| **Compact UI / Table** | `13px–14px` | `13px` | `400–600` | `1.5` | `0em` | Table cells, form labels, nav links, compact paragraphs |
| **Eyebrow / Table Header** | `11px–12px` | `11px` | `700` | `1.35` | `0.06em–0.08em` | Uppercase section eyebrows (`KHÔNG GIAN HỌC TẬP CÔNG NGHỆ`), `thead th` |
| **Micro / Badge** | `10px–11px` | `10px–11px` | `600–700` | `1.3` | `0.02em` | Role pills, status chips, brand subtitle (`Tech & AI Learning Space`) |

### 3.3. Brand Lockup Typography

- Left-aligned typographic lockup with **no icon box**:
  - `mindX` in `#B83227` (`font-extrabold`, exact mixed casing) + space + `LEARN` in `#181C24` (`font-extrabold`, `tracking-[-0.025em]`).
  - Subtitle directly underneath: `Tech & AI Learning Space` in `#6B7280` (`text-[11px] font-medium`, sentence case).

---

## 4. Component Stylings

### 4.1. Shared Navigation Shell (`Navbar`)

- Sticky `bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]` aligned to `max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8`.
- **Public / Logged-out State:** Brand lockup left; `Trang chủ` (`/`), `Lộ trình` (`/#lo-trinh`), and solid charcoal CTA `Đăng nhập` (`bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl px-4 py-2 text-xs font-bold`) right.
- **Login Page (`/login`):** Brand lockup left; subtle `Trang chủ` text link right.
- **Authenticated State:** Role-specific navigation tabs with a crisp bottom indicator bar (`border-b-2`):
  - Student: `border-[#B83227] text-[#B83227]` + soft red pill `bg-[#FDF2F1] text-[#B83227] border-[#F5CFCB]`.
  - Teacher: `border-[#3B62D6] text-[#3B62D6]` + soft blue pill `bg-[#EEF3FE] text-[#3B62D6] border-[#CBD9FA]`.
  - Admin: `border-[#1F2430] text-[#181C24]` + soft charcoal pill `bg-[#F3F4F6] text-[#1F2430] border-[#E5E7EB]`.
- **System Banners:** Offline Demo warning (`!isLiveMode`) in `#FEF7E6` / `#8F5B0A` and Live Bootstrap Error (`isLiveMode && bootstrapError`) in `#FEF2F2` / `#B42318` sit cleanly above the primary bar.

### 4.2. Shared Footer (`AppFooter`)

- `border-t border-[#E5E7EB] bg-white`, aligned to `max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6`.
- Left: `MINDX LEARN © 2026` (`text-xs text-[#6B7280] font-medium`).
- Right: `Hỗ trợ` button (opens lightweight Vietnamese Help `Modal` covering Student PIN recovery and Staff password reset) `·` `Quản trị` link (`/manage` for signed-in Admin/Teacher, `/login?tab=staff` otherwise).
- Minimal `/login` variant: centered `MINDX LEARN © 2026`.

### 4.3. Buttons

- **Primary Student / Hero CTA:** `bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.22)] active:scale-[0.98] transition-all`
- **Primary Teacher / Curriculum CTA:** `bg-[#3B62D6] hover:bg-[#2F50B5] text-white rounded-xl font-semibold active:scale-[0.98] transition-all`
- **Primary Auth / Admin / System CTA:** `bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl font-semibold active:scale-[0.98] transition-all`
- **Secondary / Neutral Outline:** `bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl font-semibold transition-colors`
- **Destructive Confirm:** `bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl font-semibold`

### 4.4. Cards & Containers

- **Standard Card:** `bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]`
- **Hero / Gateway / Top Banner Panel:** `rounded-3xl` (`bg-white` or soft `#F6F7F9` with `border border-[#ECEEF2]`)
- **Interactive Hover Card:** `hover:border-[#D1D5DB] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(24,28,36,0.06)] transition-all`
- **Roadmap Pastel Cards:** `rounded-2xl p-6` using locked Basic / Advanced / Intensive pastel tokens with minimalist stroke icons (`strokeWidth="1.75"`).

### 4.5. Dialogs (`Modal`, `Drawer`, `ConfirmDialog`)

- Backdrop: `bg-[#181C24]/45 backdrop-blur-[2px]`.
- Surface: `bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_20px_50px_rgba(24,28,36,0.12)]` (Drawer uses `border-l border-[#E5E7EB] shadow-[-12px_0_40px_rgba(24,28,36,0.12)]`).
- Header bar: `bg-[#FAFBFC] border-b border-[#E5E7EB]`.
- Accessibility invariants: `useDialogA11y` focus trap (`Tab` / `Shift+Tab`), `Escape` close using latest callback ref, opener focus restoration, `role="dialog"` / `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby`, and `aria-describedby`.

### 4.6. Forms, Inputs & Tables

- **Inputs / Selects / Textareas:** `bg-white border border-[#E5E7EB] rounded-xl text-[#181C24]` with smooth focus ring (`border-[#3B62D6]` + `0 0 0 3px rgba(59, 98, 214, 0.14)`), never forced with `!important`.
- **Tables:** Light header `bg-[#F6F7F9] border-b border-[#E5E7EB]` (`text-[11px] font-bold uppercase tracking-wider text-[#525866]`), row dividers `divide-y divide-[#ECEEF2]`, gentle hover `hover:bg-[#FAFBFC]`.

---

## 5. Layout Principles

1. **Unified Alignment Rail (`1160px`):** `Navbar`, `<main>`, and `AppFooter` all share `max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8` so left and right vertical edges align cleanly from top to bottom.
2. **Generous Breathing Room:** Main shell uses `py-6 sm:py-8`. Landing page sections breathe with `space-y-10 sm:space-y-12`; workspace dashboards separate filter bars, KPI cards, and tables with `space-y-6`.
3. **Structured Grid Ratios:**
   - Landing Hero: 12-column grid (`lg:grid-cols-12`, 6/6 split) with vertically centered copy and a seamless `4:3` / `16:13` studio visual frame.
   - Role Gateway: 2 equal cards (`grid-cols-1 md:grid-cols-2 gap-5`) inside a soft `#F6F7F9` container.
   - Roadmap: 3 equal pastel cards (`grid-cols-1 md:grid-cols-3 gap-5`) strictly ordered `Basic -> Advanced -> Intensive`.
4. **Domain Structural Invariants:** Every course preserves the fixed **14-session** progression (`X/14`), and role portals remain clearly separated (Public/Auth, Student, Teacher/Manage, Admin).

---

## 6. Depth & Elevation

MINDX LEARN 2026 replaces hard offset block shadows with a restrained 4-tier soft elevation model:

| Level | Surface | Border | Shadow | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Level 0 — Ground** | `#FAFBFC` | None | None | Global app background canvas |
| **Level 1 — Surface** | `#FFFFFF` / `#F6F7F9` | `1px solid #E5E7EB` | `0 1px 2px rgba(24, 28, 36, 0.04)` | Cards, tables, form sections, banners |
| **Level 2 — Hover Lift** | `#FFFFFF` | `1px solid #D1D5DB` (or role soft border) | `0 10px 28px rgba(24, 28, 36, 0.06)` | Hovered role gateway cards, session cards, clickable tiles |
| **Level 3 — Overlay** | `#FFFFFF` | `1px solid #E5E7EB` | `0 20px 50px rgba(24, 28, 36, 0.12)` | Modals, ConfirmDialogs, Drawers over `bg-[#181C24]/45 backdrop-blur-[2px]` |

- **Motion Discipline:** Standard state transitions run `150ms–200ms`. Subtle entrance utility `.mindx-enter` fades up `10px` over `360ms` (`cubic-bezier(0.22, 1, 0.36, 1)`). Global `@media (prefers-reduced-motion: reduce)` collapses all animations and transitions immediately.

---

## 7. Do's and Don'ts

### Do
- Use the locked 2026 hex tokens and CSS variables consistently across all roles and pages.
- Keep `Be Vietnam Pro` for all Vietnamese prose/headings and monospace for codes, PINs, and `.agy-code-*` snippets.
- Preserve exact curriculum order **`Basic -> Advanced -> Intensive`** (14 sessions each) everywhere levels appear.
- Use minimalist monochrome/tinted SVG icons (`strokeWidth="1.75"`–`2`) from `src/components/icons.tsx` or `src/components/home-icons.tsx`.
- Keep interactive touch targets comfortable (`>= 36px`–`44px`), accessible (`aria-label`, focus-visible rings), and keyboard navigable.
- Keep `src/app/globals.css` free of `!important` layout/radius/color overrides so component utility classes work predictably.

### Don't
- Do **not** reintroduce legacy `#1d63ed`, `#154ec2`, `#0b1c30`, `#0f233a`, `#1e40af`, `border-2 border-[#0f233a]`, or `shadow-[4px_4px_0px_#0f233a]`.
- Do **not** add a blue icon box next to the `mindX LEARN` navbar wordmark.
- Do **not** add captions or floating UI overlays beneath/over the hero illustration frame.
- Do **not** clutter the 3 homepage roadmap pastel cards (`Basic`, `Advanced`, `Intensive`) with extra course-code chips.
- Do **not** use raw emojis as UI icons or decorative `blur-3xl` glow orbs.
- Do **not** alter `.agy-code-*` / `.agy-tok-*` dark IDE styles or break `useDialogA11y` in `src/components/modal.tsx`.

---

## 8. Responsive Behavior

| Breakpoint | Viewport Target | Layout & Navigation Rules |
| :--- | :--- | :--- |
| **Mobile** | `390px` (`< 640px`) | Single-column stacks for Hero, Role Gateway, Roadmap, and KPI cards. Logged-out Navbar keeps Brand + `Lộ trình` + `Đăng nhập` on one clean row (`Trang chủ` accessible via brand logo). Logged-in Navbar renders a dedicated horizontally scrollable sub-nav strip below the header so every role tab stays reachable in 1 tap with zero overflow. |
| **Tablet / Compact Laptop** | `768px–1024px` (`sm`–`lg`) | Role Gateway expands to 2 columns; Roadmap expands to 3 columns; logged-out Navbar displays `Trang chủ`, `Lộ trình`, and `Đăng nhập`. Logged-in users retain the clean full-width sub-nav strip below the top bar so 6-tab Admin navigation never crowds or collides with the user block. |
| **Desktop** | `1280×720`, `1440×900`, `1920×1080` (`xl+`) | Single-row sticky Navbar with inline role tabs (compact `gap-3.5` for 6-tab Admin, `gap-6` for Student/Teacher, cleanly capped user name/email widths); 12-column Hero split; all containers centered cleanly within the `1160px` rail (`px-8`). Data tables retain `overflow-x-auto` wrappers for safety on dense admin lists. |

---

## 9. Agent Prompt Guide

Use this reference block when prompting an AI coding agent to build or refine any screen in MINDX LEARN:

```text
Apply the MINDX LEARN 2026 Design System (DESIGN.md & design-system/mindx-learn/MASTER.md):
- Font: Be Vietnam Pro (--font-be-vietnam-pro), Vietnamese-first copy, zero jargon.
- Shared Shell Rail: max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 (Navbar, main, Footer aligned).
- Surfaces: Canvas #FAFBFC, Card bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)], Banner/Hero rounded-3xl, Soft Panel bg-[#F6F7F9] border border-[#ECEEF2] rounded-2xl.
- Inks: Primary #181C24, Secondary #525866, Muted #6B7280.
- Role CTAs & Accents:
  * Student / Brand: #B83227 (hover #9E2A21, soft #FDF2F1 / border #F5CFCB)
  * Teacher / Curriculum: #3B62D6 (hover #2F50B5, soft #EEF3FE / border #CBD9FA)
  * Admin / Auth / System: #1F2430 (hover #11151C, soft #F3F4F6 / border #E5E7EB)
- Roadmap Pastels (strictly Basic -> Advanced -> Intensive, 14 sessions each):
  * Basic: #EBF3FD / text #2E5A88 / border #D6E6FB
  * Advanced: #FDF3D7 / text #8A5E14 / border #F6E3AD
  * Intensive: #EFEAFD / text #5B38B5 / border #DDD3FA
- Semantic Status: Success (#ECFDF3/#0F6B43/#BFEAD2), Warning (#FEF7E6/#8F5B0A/#F6DF9F), Error (#FEF2F2/#B42318/#F8C9C5).
- Tables: thead bg-[#F6F7F9] border-b border-[#E5E7EB], rows divide-y divide-[#ECEEF2] hover:bg-[#FAFBFC].
- Preserve: .agy-code-* / .agy-tok-* dark IDE styles, useDialogA11y in modal.tsx, 14-session invariants, and all existing test contracts.
- Never add !important overrides in globals.css, legacy #1d63ed/#0f233a colors, emojis as icons, or decorative blur-3xl orbs.
```
