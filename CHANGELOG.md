# Changelog

All notable changes to **Passable Status Summary Card** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-12-02

### Changed
- **M3E Linear Progress Bars**: Upgraded progress rows and gauge progress bars with a 4px gap between active fill and `--m3-secondary-container` inactive track, plus a 4px stop indicator dot (`::after`).
- **Ripples & Touch Targets**: Added `<ha-ripple>` with `position: relative; overflow: hidden;` to interactive stat blocks, progress rows, quick actions, header badges, alerts, rings, and secondary items, with 32–38px+ touch targets and mobile-safe flex shrinking.

## [1.1.0] - 2026-12-01

### Changed
- **Material 3 Expressive (M3E) Design Overhaul**: Adopted full M3E `--m3-*` surface hierarchy, accent roles, harmonized semantic auto-colors, shape scale, spring motion curves, `:focus-visible` focus rings, `tabular-nums` metric readouts, and `@media (prefers-reduced-motion: reduce)` support.
- **Surface Over-Tinting Cleanup**: Replaced `--secondary-background-color` on `.stat-block`, `.quick-action-btn`, `.progress-bar-bg`, `.progress-row-track`, `.ring-bg`, and editor `.list-item` containers with adaptive `--m3-surface` / `--m3-surface-high` / `--m3-surface-highest` containers.
- **Expressive Quick Actions & Badges**: Upgraded `.quick-action-btn` (`38×38px`) and `.header-badge-pill` with pill-to-squircle `:active` corner-radius spring morphs.
- **Resilient Lit Extraction & Grid Options**: Upgraded to 4-element Lit prototype extraction and added `getGridOptions()` (`min_columns: 4`) for Home Assistant Sections view compatibility.

## [1.0.10] - 2026-10-03

### Fixed
- Deterministic sparkline SVG gradient ID and enlarged quick-action buttons (`36×36px`).

## [1.0.9] - 2026-10-02

### Added
- **Modular Section Layout**: Introduced flexible modular layouts with `header_badge`, `stat_blocks`, and `progress_rows` sections matching modern dashboard system cards.
- **Header Badge Pill**: Configurable status badge (e.g. green status dot + "Internet up") positioned in the top row.
- **Stat Blocks Grid**: 2–3 column responsive grid of stat cards displaying metric labels, bold primary values, units, captions, and dual values (e.g. download / upload rates).
- **Progress Bar Rows**: Visual capacity and metric tracking rows with status dot, title, smooth horizontal progress fill bar, percentage label, and optional secondary metrics (e.g. temperature).
- **Blank Section Suppression**: Sections that are unconfigured or empty take up zero space and are completely omitted from rendering.
- **Visual Editor Support**: Added dynamic list management, add/remove, and field binding for `header_badge`, `stat_blocks`, and `progress_rows` in the card editor.

## [1.0.8] - 2026-10-02

### Changed
- **Compact Layout Restored**: Restored compact `.top-row` layout and tightened `.card-content` padding (12px 14px) for optimal dashboard density.
- **Removed Forced Subtitles & Dividers**: Removed automatic fallback subtitle generation ("... Overview") and divider line, displaying subtitle only when explicitly configured by the user.
- **Fixed Top-Right Metric Collision**: Added guaranteed spacing (`gap: 12px; margin-right: 8px; min-width: 130px;`) between status metric labels and values (e.g., "Battery" and "70%").

## [1.0.7] - 2026-10-02

### Changed
- **Design System Alignment**: Rebuilt header into standard horizontal split layout with `.header`, `.header-left`, dynamic header icon, 24px title, 14px subtitle, and bottom divider line (`border-bottom: 1px solid var(--divider-color)`).
- **Hover Pop Elimination**: Removed jarring `ha-card:hover { transform: scale(1.02); }` pop to ensure card elevation consistency across the dashboard.
- **Visual Editor**: Verified static `getConfigElement()` and registered `passable-status-summary-card-editor` with legacy `status-summary-card-editor` alias.
- **Registry Metadata**: Updated `window.customCards` description to a professional standard and added `documentationURL`.

## [1.0.6] - 2026-09-24

### Fixed
- Badge count rendering and multi-entity attribute updates.
