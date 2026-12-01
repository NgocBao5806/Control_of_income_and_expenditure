# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Control of Income and Expenditure
**Generated:** 2026-12-01 09:03:44
**Category:** Banking / Personal Finance Tracker (Minimalism & Swiss Style)
**Design Dials:** Variance 4/10 (Balanced / Modern) | Density 8/10 (Dense / Dashboard)

---

## Global Rules

### Color Palette (Light Default + Dark Mode Parity)

| Role | Light Hex | Dark Hex | CSS Variable |
|------|-----------|----------|--------------|
| Primary (Trust Navy / Blue) | `#0F172A` | `#3B82F6` | `--color-primary` |
| On Primary | `#FFFFFF` | `#FFFFFF` | `--color-on-primary` |
| Brand Accent (Action Blue) | `#1D4ED8` | `#60A5FA` | `--color-accent` |
| Background (Canvas) | `#F8FAFC` | `#0F172A` | `--color-background` |
| Foreground (Primary Text) | `#020617` | `#F8FAFC` | `--color-foreground` |
| Card Surface | `#FFFFFF` | `#1E293B` | `--color-card` |
| Muted Surface | `#F1F5F9` | `#273449` | `--color-muted` |
| Muted Foreground (>=4.5:1) | `#475569` | `#94A3B8` | `--color-muted-foreground` |
| Border | `#E2E8F0` | `#334155` | `--color-border` |
| Income (Thu nhập) | `#059669` | `#34D399` | `--color-income` |
| Expense / Destructive (Chi tiêu) | `#DC2626` | `#F87171` | `--color-expense` |
| Transfer (Chuyển ví) | `#2563EB` | `#60A5FA` | `--color-transfer` |
| Warning (Cảnh báo) | `#D97706` | `#FBBF24` | `--color-warning` |
| Focus Ring | `#1D4ED8` | `#60A5FA` | `--color-ring` |

**Calendar Heatmap Scale (Daily Expense vs. Daily Threshold):**
- **None (`0`):** Neutral canvas (`#FFFFFF` / `#1E293B`), subtle border.
- **Low (`< 50%`):** Emerald tint (`#ECFDF5` / `rgba(16,185,129,0.14)`), status dot `#059669`.
- **Medium (`50% – 100%`):** Amber tint (`#FFFBEB` / `rgba(245,158,11,0.15)`), status dot `#D97706`.
- **High (`> 100%`):** Rose/Red tint (`#FEF2F2` / `rgba(239,68,68,0.16)`), status dot `#DC2626`.
- **Accessibility:** Never rely on background color alone — every day cell displays numeric `+`/`-` figures (`tabular-nums`) and an intensity indicator dot.

**Color Notes:** Verified Banking/Traditional Finance light palette + Personal Finance semantic green/red/blue tokens. Zero AI purple/pink gradients.

### Icons
- **Library:** `@phosphor-icons/react` (consistent `regular` / `duotone` weights).
- **Strict Rule:** Zero emojis used as structural UI icons. Use `aria-hidden="true"` on decorative icons beside text, and `aria-label` on icon-only controls.

### Typography

- **Heading Font:** IBM Plex Sans
- **Body Font:** IBM Plex Sans
- **Mood:** financial, trustworthy, professional, corporate, banking, serious
- **Google Fonts:** [IBM Plex Sans + IBM Plex Sans](https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap');
```

### Spacing Variables

*Density: 8/10 — Dense / Dashboard*

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `2px` / `0.125rem` | Tight gaps |
| `--space-sm` | `4px` / `0.25rem` | Icon gaps, inline spacing |
| `--space-md` | `8px` / `0.5rem` | Standard padding |
| `--space-lg` | `12px` / `0.75rem` | Section padding |
| `--space-xl` | `16px` / `1rem` | Large gaps |
| `--space-2xl` | `24px` / `1.5rem` | Section margins |
| `--space-3xl` | `32px` / `2rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #8B5CF6;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #F59E0B;
  border: 2px solid #F59E0B;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #0F172A;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #F59E0B;
  outline: none;
  box-shadow: 0 0 0 3px #F59E0B20;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Minimalism & Swiss Style

**Keywords:** Clean, simple, spacious, functional, white space, high contrast, geometric, sans-serif, grid-based, essential

**Best For:** Enterprise apps, dashboards, documentation sites, SaaS platforms, professional tools

**Key Effects:** Subtle hover (200-250ms), smooth transitions, sharp shadows if any, clear type hierarchy, fast loading

### Page Pattern

**Pattern Name:** Trust & Authority + Conversion

- **Conversion Strategy:** Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.
- **CTA Placement:** Contact Sales / Get Quote (primary) + Nav
- **Section Order:** Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path

---

## Anti-Patterns (Do NOT Use)

- ❌ Playful design
- ❌ Unclear fees
- ❌ AI purple/pink gradients

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
