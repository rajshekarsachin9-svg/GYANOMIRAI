# Architecture and decisions

The client is a standard React single-page app built by Vite. React Router provides URLs; Vercel serves the compiled static assets. Supabase owns authentication and the PostgreSQL database. No app server or paid AI provider is required.

## Journey and themes

Landing → account or explicit device workspace → profile → skills → availability → dashboard → explorer/detail → analysis → roadmap review → confirmation → milestone learning and progress.

Aurora: landing, dashboard and roadmap. Glacier: exploration, comparison and analysis. Sage: profile, library and settings. Shared buttons, cards, spacing and typography keep them cohesive. System sans-serif is used without an external font request, with an editorial serif accent on the hero.

## Data model

`profiles` belongs to `auth.users`. `user_skills` links a profile to `skills`. `career_skills` links careers to weighted skill targets. `roadmaps` belongs to a profile and career; `roadmap_milestones` belongs to a roadmap and the same user through a composite foreign key. `milestone_resources` links milestones to resources. `career_projects` contains the practical tasks. `user_activity` records saved actions.

The application workspace snapshot is stored in `profiles.data`, with relational projections updated in the same PostgreSQL transaction by `save_workspace`. Roadmap snapshots retain historical UI state. A profile revision guard prevents stale tabs from overwriting another device's changes. A failed save does not update the visible persisted state. RLS applies to the RPC because it runs as SECURITY INVOKER, not as an administrator.

The client reads the profile snapshot, while the bundled public catalogue supports anonymous exploration. The SQL seed mirrors that catalogue for foreign keys and reporting. Catalogue edits should update source and rerun the seed together. Direct administrative edits to relational projections do not automatically rebuild the profile snapshot.

## Engine

For each required skill, achievement is min(current / target, 1). The match is the rounded weighted average times 100. Gaps are prioritized by weight × (1 − achievement). Missing skills count as zero; an empty requirement set has no score.

Depth-first prerequisite traversal inserts foundational skills before dependents, detects cycles and avoids duplicates. A required skill uses the greater of its foundation target and career target. Estimated effort = missing levels × editorial hours per level × (1 + weight/20), rounded up. A 30-hour practical project and 12-hour portfolio phase complete the plan. Duration uses remaining estimated effort divided by weekly availability, rounded up. Logged hours reduce the remaining estimate; they do not certify mastery.

Stable milestone keys include the skill and target, or the career-specific project identifier. Regeneration carries matching progress and logged hours into a new UUID version and lists removed milestones as obsolete. Previous versions remain available as read-only snapshots. Profile edits never silently replace a roadmap.

## Engineering boundaries

Authentication and database tests must be performed against the actual Supabase configuration. RLS policies do not make self-assessed proficiency an objective measurement. A user can edit their own data; the app never treats it as certification. No secret admin keys are used in the browser.
