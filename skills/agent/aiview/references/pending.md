# Pending work

**A card at the head of the document, above the title, for each unit of work still running**: its label, one line on what it does, how long it has run. The reader learns what is missing before drawing conclusions from a document with holes.

```sh
ID=$($T aiview pending add "#37" --label "L4 Integration" \
       --note "what breaks around the change: callers, consumers, migrations" --json)
# the agent runs, you write its section into the document
$T aiview pending done "#<id from the json above>"
```

- **The card lives in the index, never in the file**: no "still working" placeholder in the document.
- **Close every card you open**, the work failed or abandoned included; closing means its section is written. `pending clear <doc>` removes a session's leftovers; a card with no news for 30 minutes stops claiming to be live.
- **A section an agent wrote rather than you says so** in the document.
