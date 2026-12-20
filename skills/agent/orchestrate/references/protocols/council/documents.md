# Council: the documents

**The record**, kind `report`, `YYYY-MM-DD-<topic>-council.report.md`. **Until the close it holds
only masked material**: no viewpoint named, no seat tied to a letter; the key and the roles go in
last. The skeleton:

```markdown
# <Topic>: council record

**Questions**: Q1 <the question> (<the form of its answer>)<; Q2 …>.

## The strategy
<the `field | value` table naming no viewpoint: seats row `c1 … c<n>: councillors; chairman`,
protocol changes without a reason that names one>

## Given research
<each figure and quote with its source and date>

## The council's answers
<`pending` until the close, then from the synthesis as checked:>
### Q1 <the question>
**Answer**: <in its form>. **Confidence**: <high · medium · low>.
**Agreed**: <letters>. **Dissent**: <each minority position, its strongest argument, its letters>.
**Would change it**: <…>.

## 1. Answers
### Q1
#### A
<the masked answer>

## 2. Review, round <n>
### Q1
| letter | mean rank | ranked first by |
|---|---|---|
| A | <…> | <n> of <n> |

#### A
<its critiques, masked>

## 3. Revise, round <n>
### Q1
#### A
<the revised answer, or unchanged>

## 4. Synthesis
<the chairman's post per question>

## 5. Check
### Q1
<the endorsements counted; each note, masked, with your ruling>
### Chairman
<its fix, when a note stood>

## The council, unmasked

| question | letter | seat | role | final mean rank |
|---|---|---|---|---|
```

**A dossier** only when the topic will go to a council again: the strategy, the given research
and the person's feedback move out of the record into `YYYY-MM-DD-<topic>-dossier.reference.md`
(`## The strategy`, `## Given research`, `## Feedback`), as neutral as the record, each new
run's record naming it.

**The sealed file**, `YYYY-MM-DD-<topic>-council.sealed.md`, beside the record (beside the dossier
when there is one, kept across its runs), never indexed in aiview; the key written as each
question is masked:

```markdown
# <Topic>: sealed

## The strategy
<the `field | value` table, the seats row in full: id, role prompt, effort, model>

## Key, run <run id>
| question | letter | seat |
|---|---|---|
```
