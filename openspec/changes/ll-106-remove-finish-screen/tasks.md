# Tasks

## 1. Review
- [ ] 1.1 Obtain owner approval for the spec and README wording. Commit the spec separately before implementation.

## 2. Implementation
- [ ] 2.1 Update the shared finish helper and affected tests. Confirm the new direct return fails on the previous app. Keep unrelated regression coverage.
- [ ] 2.2 Remove the summary and its exclusive code. Preserve confirmation, session saving, cleanup and normal Start navigation.
- [ ] 2.3 Update README and both story map sources. Regenerate the map image. Check for stale navigation references.

## 3. Verification
- [ ] 3.1 Inspect confirmation and Start at 375 px for current and past sessions. Check the history, records, day choice, backup reminder and cancel path.
- [ ] 3.2 Run the full tests, check scenario mapping and validate strictly. Verify the change against the app.
- [ ] 3.3 Sync and archive after verification. Update the capability purpose and rerun checks.

## Owner gates

Separate approval for each push and merge. Test on iPhone after deployment.
