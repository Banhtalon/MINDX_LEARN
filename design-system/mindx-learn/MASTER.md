---
name: MINDX LEARN 2026 Design System
version: '2026.1'
sourceOfTruth: DESIGN.md
colors:
  canvas: '#EEF2F6'
  surface: '#FFFFFF'
  surface-panel: '#F1F5F9'
  surface-media: '#F3F4F6'
  ink-primary: '#0F172A'
  ink-secondary: '#334155'
  ink-muted: '#475569'
  border-hairline: '#CBD5E1'
  border-hover: '#94A3B8'
  divider-subtle: '#D5DDE8'
  brand-red: '#B83227'
  brand-red-hover: '#9E2A21'
  brand-red-soft: '#FEECEB'
  brand-red-border: '#F5C2BE'
  teaching-blue: '#2F54C6'
  teaching-blue-hover: '#2443A3'
  teaching-blue-soft: '#E8F0FE'
  teaching-blue-border: '#BBD0FA'
  system-charcoal: '#1F2430'
  system-charcoal-hover: '#11151C'
  system-charcoal-soft: '#F3F4F6'
  roadmap-basic-bg: '#E3EFFD'
  roadmap-basic-text: '#1E4E8C'
  roadmap-basic-border: '#9EC5F8'
  roadmap-advanced-bg: '#FCEFC7'
  roadmap-advanced-text: '#7A4F0B'
  roadmap-advanced-border: '#E4BE57'
  roadmap-intensive-bg: '#EAE2FD'
  roadmap-intensive-text: '#512DA8'
  roadmap-intensive-border: '#BCA3F7'
  status-success-bg: '#E8FAEF'
  status-success-text: '#0C5E3A'
  status-success-border: '#9EE0BC'
  status-warning-bg: '#FEF3D6'
  status-warning-text: '#7D4E07'
  status-warning-border: '#EFD07E'
  status-error-bg: '#FEECEB'
  status-error-text: '#A51D14'
  status-error-border: '#F5B7B1'
  ide-bg: '#0d1117'
  ide-header: '#161b24'
  ide-border: '#262f3d'
  ide-gutter: '#0b0f16'
  ide-text: '#e6edf3'
typography:
  fontFamily:
    sans: "Be Vietnam Pro, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    mono: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  hero-display:
    fontFamily: Be Vietnam Pro
    fontSize: 44px
    fontWeight: '800'
    lineHeight: '1.14'
    letterSpacing: -0.025em
  hero-display-mobile:
    fontFamily: Be Vietnam Pro
    fontSize: 36px
    fontWeight: '800'
    lineHeight: '1.16'
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 30px
    fontWeight: '800'
    lineHeight: '1.22'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: '700'
    lineHeight: '1.3'
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '700'
    lineHeight: '1.35'
    letterSpacing: -0.01em
  title-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '700'
    lineHeight: '1.4'
    letterSpacing: 0em
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.55'
    letterSpacing: 0em
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0em
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.35'
    letterSpacing: 0.06em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 11px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: 0.02em
rounded:
  sm: 0.375rem
  md: 0.5rem
  lg: 0.75rem
  xl: 0.75rem
  2xl: 1rem
  3xl: 1.5rem
  full: 9999px
layout:
  containerMaxWidth: 1160px
  horizontalPaddingDesktop: 2rem
  horizontalPaddingTablet: 1.5rem
  horizontalPaddingMobile: 1rem
spacing:
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

# MINDX LEARN 2026 — Master Design System

> Fully synchronized with the 9-section canonical specification in [`DESIGN.md`](../../DESIGN.md).

## Brand & Atmosphere

**MINDX LEARN 2026** establishes a calm, modern editorial Tech & AI Learning Space designed for structured 14-session coding and robotics education (`Basic -> Advanced -> Intensive`). Surfaces favor soft alabaster warmth (`#EEF2F6`), crisp pure white cards (`#FFFFFF`), understated `1px solid #CBD5E1` hairlines, and generous whitespace—eliminating loud gradients, decorative `blur-3xl` glow orbs, and rigid dark-navy brutalist framing.

- **Wordmark:** `mindX` (`#B83227`, `font-extrabold`) + `LEARN` (`#0F172A`, `font-extrabold`), subtitle `Tech & AI Learning Space` (`11px`, `#475569`, `font-medium`), rendered directly without an icon box.
- **Unified Alignment Rail:** `Navbar`, `<main>`, and `AppFooter` share `max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8` so all vertical edges align cleanly from header to footer.

## Color Roles

### Neutrals & Surfaces
- **Canvas (`#EEF2F6`)**: Global `body` backdrop and light table hover fill.
- **Pure White (`#FFFFFF`)**: Primary card faces, dialogs, navigation bars, footer, and input fields.
- **Soft Panel (`#F1F5F9`)**: Role Gateway wrapper, filter bars, table headers (`thead`), and nested sub-panels.
- **Media Frame (`#F3F4F6`)**: Hero 3D illustration studio backdrop and segmented control tracks.
- **Inks & Borders**: Primary Ink `#0F172A`, Secondary Ink `#334155`, Muted Ink `#475569`, Hairline `#CBD5E1`, Hover Border `#94A3B8`, Subtle Row Divider `#D5DDE8`.

### Role-Based Accents
- **Student & Brand (`#B83227` / hover `#9E2A21`)**: MindX Terracotta Red for brand identity, Hero CTA, Student active nav, progress bars, selected quiz choices, and destructive confirmation buttons. Soft pill: `#FEECEB` bg / `#B83227` text / `#F5C2BE` border.
- **Teacher & Curriculum (`#2F54C6` / hover `#2443A3`)**: Calm Cobalt Blue for Teaching primary CTAs, Teacher active nav, curriculum save/publish actions, Staff Preview banners, and keyboard focus outlines. Soft pill: `#E8F0FE` bg / `#2F54C6` text / `#BBD0FA` border.
- **Admin, Auth & System (`#1F2430` / hover `#11151C`)**: Modern Charcoal for header `Đăng nhập` CTA, Staff login submit, Admin/system actions, and neutral modal confirmations. Soft pill: `#F3F4F6` bg / `#1F2430` text / `#CBD5E1` border.

### Roadmap Pastels (`Basic -> Advanced -> Intensive`, 14 Sessions Each)
- **Basic (`Khởi đầu`)**: bg `#E3EFFD`, accent/text `#1E4E8C`, border `#9EC5F8`.
- **Advanced (`Nâng cao`)**: bg `#FCEFC7`, accent/text `#7A4F0B`, border `#E4BE57`.
- **Intensive (`Chuyên sâu`)**: bg `#EAE2FD`, accent/text `#512DA8`, border `#BCA3F7`.

### Semantic Status Badges (WCAG AA `>= 4.5:1`)
- **Success**: `#E8FAEF` bg / `#0C5E3A` text / `#9EE0BC` border (`Đạt`, `Hoàn thành`, `Đã xuất bản`).
- **Warning**: `#FEF3D6` bg / `#7D4E07` text / `#EFD07E` border (`Chờ chấm`, `Đang học`, `Bản nháp`, Offline Demo, `>= 700 MB`).
- **Error**: `#FEECEB` bg / `#A51D14` text / `#F5B7B1` border (`Cần làm lại`, `Chưa đạt`, `Lỗi`, `>= 800 MB`).
- **Locked / Neutral**: `#F3F4F6` bg / `#475569` text / `#CBD5E1` border.

### Dark IDE Code Block Exception (`.agy-code-*` & `.agy-tok-*`)
- Preserved verbatim (`#0d1117` editor surface, `#161b24` header, `#262f3d` border, `#0b0f16` gutter, Antigravity syntax colors) for lesson code snippets.

## Typography

- **Be Vietnam Pro** (`next/font/google`, subsets `latin` & `vietnamese`, weights `400, 500, 600, 700, 800`, `--font-be-vietnam-pro`) provides clean Vietnamese diacritic readability at every scale.
- Monospace stack (`JetBrains Mono`, `Fira Code`, `ui-monospace`) is reserved for code blocks, PIN values, class codes, and student codes.

## Elevation, Shapes & Motion

1. **Level 0 (Ground)**: `#EEF2F6` canvas.
2. **Level 1 (Card Surface)**: `#FFFFFF` with `1px solid #CBD5E1` and subtle `0 1px 2px rgba(24, 28, 36, 0.04)`.
3. **Level 2 (Interactive Hover)**: `-translate-y-0.5` lift with `0 10px 28px rgba(24, 28, 36, 0.06)` and `#94A3B8` (or role soft) border.
4. **Level 3 (Modal / Drawer / ConfirmDialog)**: `#FFFFFF` surface with `rounded-2xl`, `1px solid #CBD5E1`, and `0 20px 50px rgba(24, 28, 36, 0.12)` over `bg-[#0F172A]/45 backdrop-blur-[2px]`.
5. **Shapes**: Buttons & inputs `rounded-xl` (`12px`), standard cards & dialogs `rounded-2xl` (`16px`), hero frames & feature containers `rounded-3xl` (`24px`), pills `rounded-full`.
6. **Motion**: Subtle `.mindx-enter` fade-up and `150ms–200ms` transitions, strictly respecting `prefers-reduced-motion: reduce`.
