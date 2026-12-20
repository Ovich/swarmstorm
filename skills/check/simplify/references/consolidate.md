# Consolidate

1. **Compare, then stop for the person's yes**: a table of each copy's callers, behaviour differences (found by reading both), test coverage and lines; the survivor recommended, with what the loser does that it does not.
2. **Characterize the differences** the survivor absorbs: one commit of tests pinning the loser's outputs where they differ, green on the old code; a difference the person rules a bug is noted, not pinned.
3. **Move the callers** to the survivor, step 2's tests unchanged.
4. **Delete the loser** as `references/path.md` says, its brief naming the loser's files.

A difference found after step 1 reopens step 1. A survivor grown by absorbing the loser is a finding for the `deepen-module` skill, never a reason to keep both.
