---
name: MINDX LEARN 2026 Design System
version: '2026.1'
sourceOfTruth: DESIGN.md
colors:
  canvas: '#FAFBFC'
  surface: '#FFFFFF'
  surface-panel: '#F6F7F9'
  surface-media: '#F3F4F6'
  ink-primary: '#181C24'
  ink-secondary: '#525866'
  ink-muted: '#6B7280'
  border-hairline: '#E5E7EB'
  border-hover: '#D1D5DB'
  divider-subtle: '#ECEEF2'
  brand-red: '#B83227'
  brand-red-hover: '#9E2A21'
  brand-red-soft: '#FDF2F1'
  brand-red-border: '#F5CFCB'
  teaching-blue: '#3B62D6'
  teaching-blue-hover: '#2F50B5'
  teaching-blue-soft: '#EEF3FE'
  teaching-blue-border: '#CBD9FA'
  system-charcoal: '#1F2430'
  system-charcoal-hover: '#11151C'
  system-charcoal-soft: '#F3F4F6'
  roadmap-basic-bg: '#EBF3FD'
  roadmap-basic-text: '#2E5A88'
  roadmap-basic-border: '#D6E6FB'
  roadmap-advanced-bg: '#FDF3D7'
  roadmap-advanced-text: '#8A5E14'
  roadmap-advanced-border: '#F6E3AD'
  roadmap-intensive-bg: '#EFEAFD'
  roadmap-intensive-text: '#5B38B5'
  roadmap-intensive-border: '#DDD3FA'
  status-success-bg: '#ECFDF3'
  status-success-text: '#0F6B43'
  status-success-border: '#BFEAD2'
  status-warning-bg: '#FEF7E6'
  status-warning-text: '#8F5B0A'
  status-warning-border: '#F6DF9F'
  status-error-bg: '#FEF2F2'
  status-error-text: '#B42318'
  status-error-border: '#F8C9C5'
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

**MINDX LEARN 2026** establishes a calm, modern editorial Tech & AI Learning Space designed for structured 14-session coding and robotics education (`Basic -> Advanced -> Intensive`). Surfaces favor soft alabaster warmth (`#FAFBFC`), crisp pure white cards (`#FFFFFF`), understated `1px solid #E5E7EB` hairlines, and generous whitespace—eliminating loud gradients, decorative `blur-3xl` glow orbs, and rigid dark-navy brutalist framing.

- **Wordmark:** `mindX` (`#B83227`, `font-extrabold`) + `LEARN` (`#181C24`, `font-extrabold`), subtitle `Tech & AI Learning Space` (`11px`, `#6B7280`, `font-medium`), rendered directly without an icon box.
- **Unified Alignment Rail:** `Navbar`, `<main>`, and `AppFooter` share `max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8` so all vertical edges align cleanly from header to footer.

## Color Roles

### Neutrals & Surfaces
- **Canvas (`#FAFBFC`)**: Global `body` backdrop and light table hover fill.
- **Pure White (`#FFFFFF`)**: Primary card faces, dialogs, navigation bars, footer, and input fields.
- **Soft Panel (`#F6F7F9`)**: Role Gateway wrapper, filter bars, table headers (`thead`), and nested sub-panels.
- **Media Frame (`#F3F4F6`)**: Hero 3D illustration studio backdrop and segmented control tracks.
- **Inks & Borders**: Primary Ink `#181C24`, Secondary Ink `#525866`, Muted Ink `#6B7280`, Hairline `#E5E7EB`, Hover Border `#D1D5DB`, Subtle Row Divider `#ECEEF2`.

### Role-Based Accents
- **Student & Brand (`#B83227` / hover `#9E2A21`)**: MindX Terracotta Red for brand identity, Hero CTA, Student active nav, progress bars, selected quiz choices, and destructive confirmation buttons. Soft pill: `#FDF2F1` bg / `#B83227` text / `#F5CFCB` border.
- **Teacher & Curriculum (`#3B62D6` / hover `#2F50B5`)**: Calm Cobalt Blue for Teaching primary CTAs, Teacher active nav, curriculum save/publish actions, Staff Preview banners, and keyboard focus outlines. Soft pill: `#EEF3FE` bg / `#3B62D6` text / `#CBD9FA` border.
- **Admin, Auth & System (`#1F2430` / hover `#11151C`)**: Modern Charcoal for header `Đăng nhập` CTA, Staff login submit, Admin/system actions, and neutral modal confirmations. Soft pill: `#F3F4F6` bg / `#1F2430` text / `#E5E7EB` border.

### Roadmap Pastels (`Basic -> Advanced -> Intensive`, 14 Sessions Each)
- **Basic (`Khởi đầu`)**: bg `#EBF3FD`, accent/text `#2E5A88`, border `#D6E6FB`.
- **Advanced (`Nâng cao`)**: bg `#FDF3D7`, accent/text `#8A5E14`, border `#F6E3AD`.
- **Intensive (`Chuyên sâu`)**: bg `#EFEAFD`, accent/text `#5B38B5`, border `#DDD3FA`.

### Semantic Status Badges (WCAG AA `>= 4.5:1`)
- **Success**: `#ECFDF3` bg / `#0F6B43` text / `#BFEAD2` border (`Đạt`, `Hoàn thành`, `Đã xuất bản`).
- **Warning**: `#FEF7E6` bg / `#8F5B0A` text / `#F6DF9F` border (`Chờ chấm`, `Đang học`, `Bản nháp`, Offline Demo, `>= 700 MB`).
- **Error**: `#FEF2F2` bg / `#B42318` text / `#F8C9C5` border (`Cần làm lại`, `Chưa đạt`, `Lỗi`, `>= 800 MB`).
- **Locked / Neutral**: `#F3F4F6` bg / `#6B7280` text / `#E5E7EB` border.

### Dark IDE Code Block Exception (`.agy-code-*` & `.agy-tok-*`)
- Preserved verbatim (`#0d1117` editor surface, `#161b24` header, `#262f3d` border, `#0b0f16` gutter, Antigravity syntax colors) for lesson code snippets.

## Typography

- **Be Vietnam Pro** (`next/font/google`, subsets `latin` & `vietnamese`, weights `400, 500, 600, 700, 800`, `--font-be-vietnam-pro`) provides clean Vietnamese diacritic readability at every scale.
- Monospace stack (`JetBrains Mono`, `Fira Code`, `ui-monospace`) is reserved for code blocks, PIN values, class codes, and student codes.

## Elevation, Shapes & Motion

1. **Level 0 (Ground)**: `#FAFBFC` canvas.
2. **Level 1 (Card Surface)**: `#FFFFFF` with `1px solid #E5E7EB` and subtle `0 1px 2px rgba(24, 28, 36, 0.04)`.
3. **Level 2 (Interactive Hover)**: `-translate-y-0.5` lift with `0 10px 28px rgba(24, 28, 36, 0.06)` and `#D1D5DB` (or role soft) border.
4. **Level 3 (Modal / Drawer / ConfirmDialog)**: `#FFFFFF` surface with `rounded-2xl`, `1px solid #E5E7EB`, and `0 20px 50px rgba(24, 28, 36, 0.12)` over `bg-[#181C24]/45 backdrop-blur-[2px]`.
5. **Shapes**: Buttons & inputs `rounded-xl` (`12px`), standard cards & dialogs `rounded-2xl` (`16px`), hero frames & feature containers `rounded-3xl` (`24px`), pills `rounded-full`.
6. **Motion**: Subtle `.mindx-enter` fade-up and `150ms–200ms` transitions, strictly respecting `prefers-reduced-motion: reduce`.
