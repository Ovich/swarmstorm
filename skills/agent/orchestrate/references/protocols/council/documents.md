# Council: the documents

**The record**, kind `report`, one per run, `YYYY-MM-DD-<topic>-council.report.md`, created
before the dispatch, each seat's `link`; every seat reads it at the start of each phase. **It
holds only masked material until the close**: no viewpoint named, no seat tied to a letter; the
key and the roles go in last, under their own heading. The skeleton to copy:

```markdown
# <Topic>: council record

**Questions**: Q1 <the question> (<the form of its answer>)<; Q2 …>.

## The strategy
<the `field | value` table naming no viewpoint: its seats row reads `c1 … c<n>: councillors;
chairman`, its protocol row the changes without a reason that names one; in the dossier instead
when there is one>

## Given research
<each figure and quote with its source and date; in the dossier instead when there is one>

## The council's answers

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

`The council's answers` is filled at the close, from the synthesis as checked; until then it
reads `pending`.

**A dossier** only when the person will put the topic to a council again: then the strategy, the
given research and the person's feedback move out of the record into
`YYYY-MM-DD-<topic>-dossier.reference.md` (`## The strategy`, `## Given research`,
`## Feedback`), its strategy as neutral as the record's, and each new run's record names it.

**The sealed file**, `YYYY-MM-DD-<topic>-council.sealed.md`, beside the record (beside the
dossier when there is one, kept across its runs), never indexed in aiview: the full strategy as
the person approved it, every role prompt in full, and per run the key, written as each
question is masked:

```markdown
# <Topic>: sealed

## The strategy
<the `field | value` table, the seats row in full: id, role prompt, effort, model>

## Key, run <run id>
| question | letter | seat |
|---|---|---|
``` A single run keeps them in its record.
