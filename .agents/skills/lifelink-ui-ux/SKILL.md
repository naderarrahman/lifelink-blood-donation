---
name: lifelink-ui-ux
description: Design, implement, and review consistent, accessible, responsive UI for the LifeLink Blood Donation Network. Use whenever creating, modifying, or auditing frontend pages, layouts, components, forms, dashboards, navigation, or visual interactions in this project.
---

# LifeLink UI/UX Skill

## 1. Purpose

This skill defines the mandatory UI/UX workflow for the LifeLink Blood Donation Network.

The goal is to create a professional, trustworthy, welcoming, original, accessible, and fully responsive blood donation platform.

Follow the project's approved design decisions. Do not invent new product requirements or silently change established design rules.

## 2. Required Project References

Before designing or modifying a feature, read the relevant sections of:

- `docs/ASSIGNMENT.md`
- `docs/PROJECT_CONTEXT.md`
- `docs/REQUIREMENTS.md`
- `docs/IMPLEMENTATION_TRACKER.md`
- `docs/DESIGN_SYSTEM.md`

Treat `docs/DESIGN_SYSTEM.md` as the authoritative visual reference.

Treat `docs/ASSIGNMENT.md` as the original assignment source of truth.

If instructions conflict, do not silently choose one. Identify the conflict and report it before implementation.

## 3. Brand Identity

Follow the approved LifeLink visual identity:

- Primary: Deep Burgundy `#881337`
- Primary Hover: `#6B0F2B`
- Canvas: Warm Ivory `#FAF8F5`
- Surface: Pure White `#FFFFFF`
- Accent: Muted Coral `#E05263`
- Primary Text: Charcoal `#1C1917`
- Secondary Text: Warm Slate `#57534E`
- Soft Accent: Rose Tint `#FFF1F2`

Typography:

- Manrope for headings and display text.
- Inter for body text, forms, tables, and UI.
- Use tabular numbers for dates, times, counters, and monetary values.

Do not introduce arbitrary colors, fonts, gradients, or decorative effects.

## 4. Component Standards

Use shadcn/ui and the project's established design tokens.

Prefer reusable components for:

- Buttons
- Inputs and form fields
- Selectors
- Cards
- Tables
- Dialogs and confirmation dialogs
- Dropdown menus
- Badges
- Avatars
- Sidebar and responsive navigation
- Loading skeletons
- Empty states and error states

Use shared components for blood groups, donation statuses, user statuses, and role badges.

Avoid duplicating component styles across pages.

## 5. Layout Standards

### Public Website

Maintain a consistent public navbar, content container, section spacing, buttons, and footer.

Follow the approved homepage section structure.

### Dashboard

- Use the approved dashboard sidebar layout.
- Do not introduce a desktop top navbar inside the dashboard.
- Keep navigation role-specific.
- Maintain consistent page headings, content spacing, tables, and cards.
- Use the approved responsive Sheet navigation on smaller screens.

### Responsive Design

Test and design for:

- Mobile: below 768px
- Tablet: 768px–1023px
- Desktop: 1024px and above

Prevent horizontal page overflow.

Tables may use horizontal scrolling when necessary.

Forms, dialogs, cards, and navigation must remain usable on small screens.

## 6. Blood Donation UI Rules

Use the exact supported blood groups:

`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`

Use consistent status labels and semantic colors:

- Pending
- In Progress
- Done
- Canceled
- Active
- Blocked

Never communicate a status using color alone. Always include readable text.

Follow the conditional action rules defined in the requirements and design system.

Do not expose private donor information where the assignment does not permit it.

## 7. Accessibility

Every UI implementation must:

- Use semantic HTML.
- Associate labels with form controls.
- Provide accessible names for icon-only buttons.
- Show visible keyboard focus states.
- Support logical keyboard navigation.
- Maintain sufficient text and interactive-element contrast.
- Use suitable touch target sizes.
- Respect `prefers-reduced-motion`.
- Provide clear validation and error messages.

Do not assume a color combination is accessible without checking its contrast.

## 8. Design Workflow

Before implementing a UI feature:

1. Identify the relevant requirement IDs.
2. Read their acceptance criteria.
3. Review relevant design-system rules.
4. Identify reusable existing components.
5. Plan the smallest necessary UI changes.

During implementation:

1. Reuse existing design tokens and components.
2. Avoid unrelated modifications.
3. Keep components maintainable.
4. Implement loading, empty, error, and success states where relevant.
5. Ensure responsive behavior.

After implementation:

1. Review the page against `DESIGN_SYSTEM.md`.
2. Check relevant acceptance criteria in `REQUIREMENTS.md`.
3. Test mobile, tablet, and desktop layouts.
4. Check accessibility and keyboard interaction.
5. Report any incomplete requirement or design deviation.

## 9. Restrictions

- Do not replace the approved visual identity.
- Do not add unnecessary animations or decorative elements.
- Do not use generic dashboard templates.
- Do not install packages without explicit project approval.
- Do not change backend behavior while performing a UI-only task.
- Do not modify planning documents unless explicitly requested.
- Do not claim a requirement is complete without verification.
- Do not modify unrelated files.

## 10. Task Completion Report

After each UI task, report:

- Feature or page completed.
- Requirement IDs addressed.
- Components created or reused.
- Responsive behavior implemented.
- Accessibility checks performed.
- Files modified.
- Known gaps or pending issues.

The implementation is not considered verified merely because it renders successfully. It must also satisfy the relevant assignment requirements and design rules.