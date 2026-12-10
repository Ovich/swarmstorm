# Red team: the documents

**The record**, kind `report`, `YYYY-MM-DD-<topic>-red-team.report.md`. The skeleton:

```markdown
# <Topic>: red team record

**Target**: <what, where>. **Objective**: <what a landed attack is>.

## The rules of engagement
<the strategy's `field | value` table>

## The register
<`pending` until the close>

| row | weight | impact | likelihood | status | owner | retired by |
|---|---|---|---|---|---|---|

## The proposed changes
<`pending` until the close: each change blue proposed and white closed a row with, in the
target's order, the row ids it answers>

## 1. Recon
### <Seat>
## 2. Attack
### <Seat>
## 3. Defend, round <n>
### <Seat>
## 4. Adjudicate, round <n>
<the judged table>
## 5. Reattack, round <n>
### <Seat>
## 6. Debrief
### <Seat>
```

**A dossier** only when the target will be red-teamed again (a plan before and after its changes,
a feature at each release): the rules of engagement, the given research, the register and the
person's feedback move into `YYYY-MM-DD-<topic>-dossier.reference.md` (`## The rules of
engagement`, `## Given research`, `## The register`, `## Feedback`), each new run's record naming
it. The next run's recon starts from the register: what stood, was accepted, was fixed.
