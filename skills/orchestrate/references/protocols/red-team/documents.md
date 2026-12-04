# Red team: the documents

**The record**, kind `report`, one per run, `YYYY-MM-DD-<topic>-red-team.report.md`, created
before the dispatch, each seat's `link`; every seat reads it at the start of each phase. The
skeleton to copy:

```markdown
# <Topic>: red team record

**Target**: <what, where>. **Objective**: <what a landed attack is>.

## The rules of engagement
<the strategy's `field | value` table; in the dossier instead when there is one>

## The register
<filled at the close; until then `pending`>

| row | weight | impact | likelihood | status | owner | retired by |
|---|---|---|---|---|---|---|

## The proposed changes
<filled at the close: each change blue proposed and white closed a row with, in the target's
order, the row ids it answers; until then `pending`>

## 1. Recon
### <Seat>
<its surfaces>

## 2. Attack
### <Seat>
<its rows>

## 3. Defend, round <n>
### <Seat>
<its answers>

## 4. Adjudicate, round <n>
<the judged table>

## 5. Reattack, round <n>
### <Seat>
<its rows>

## 6. Debrief
### <Seat>
<its post>
```

**A dossier** only when the target will be red-teamed again (a plan before and after its
changes, a feature at each release): then the rules of engagement, the given research, the
register and the person's feedback move out of the record into
`YYYY-MM-DD-<topic>-dossier.reference.md` (`## The rules of engagement`, `## Given research`,
`## The register`, `## Feedback`), and each new run's record names it. The next run's recon
starts from the register: what stood, what was accepted, what was fixed.
