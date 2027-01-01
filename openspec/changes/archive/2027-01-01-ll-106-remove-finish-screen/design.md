# Design

## Decisions

The owner chose to remove the summary on 2026-12-23. On 2027-01-01 the owner confirmed the existing safety question, a direct return without a toast or record notice, and the original date for backdated entries. Accidental taps on "Training beenden" led to the safety question. Keep the wide "Weiter trainieren" target in place.

Keep the existing save path through history insertion, date ordering, clearing the day choice and saving. Clear workout state before opening Start through normal navigation. Remove summary rendering and finish-only navigation, styles and markup. Preserve shared helpers and the confirmation sheet. Update the purpose of workout-finish at sync.

## Data and assets

No stored shape changes or migration. No precached asset changes. Leave CACHE unchanged.

## Risks

A stale active workout can block navigation or a due backup. Check both. Keep coverage for first and improved records through "PRs" after the summary is gone.
