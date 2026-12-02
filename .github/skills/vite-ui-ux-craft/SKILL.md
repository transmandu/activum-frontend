---
name: vite-ui-ux-craft
description: Designs high-craft UI/UX in Vite apps (React/Vue/TS) with design tokens, accessible interactions, responsive layouts, and complete loading, empty, and error states. Use when building or refining pages, components, layouts, or styling in a Vite project.
---

# Vite UI/UX Craft

Enable deliberate, production-grade UI/UX engineering in Vite projects instead of generic templates.

## When to Use This Skill
- Creating new views, dashboards, forms, modals, or navigation shells in Vite.
- Refactoring visual hierarchy, spacing, typography scale, or motion.
- Auditing responsiveness, keyboard navigation, contrast, or edge states.

## Core Workflow
1. **Define intent and hierarchy:** Identify the primary user task, information hierarchy, and visual rhythm before writing markup.
2. **Use semantic tokens:** Centralize colors, spacing, radii, shadows, and z-index layers via CSS custom properties or theme tokens rather than ad-hoc magic values.
3. **Design all states:** Always implement loading skeletons, empty states with clear next actions, error states with recovery/retry, and hover/focus-visible/disabled states.
4. **Enforce layout and motion discipline:** Build mobile-first responsive layouts (e.g., 390px to 1440px+), keep `tabular-nums` on metrics/tables, and animate transform/opacity smoothly while respecting `prefers-reduced-motion`.
5. **Verify accessibility and bundle impact:** Ensure semantic HTML, keyboard focus order, ARIA labels where needed, and avoid heavy UI/animation imports that bloat Vite chunks.

## Gotchas
- **Never ship data views with only a "happy path":** Always pair tables, lists, and forms with empty, loading, and failure states.
- **Avoid layout shift during async states:** Reserve container dimensions or use matching skeleton placeholders so transitions do not jump.
- **Keep CSS cascade predictable:** Scope component styles or layer utility/token rules cleanly so overrides do not turn into specificity wars.