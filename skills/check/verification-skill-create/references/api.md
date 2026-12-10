# Harness: an HTTP or gRPC API

- **The tool**: the repository's own client or SDK, else a small script in the project's language, or its HTTP or gRPC CLI for a single call; driven as the documented contract says, over the network, authenticated through the real flow a client uses.
- **The starting state** through the API itself: the ids a create returns feed the next call, never read from the database.
- **Observe**: every request and response, secrets redacted; the outcome read back through the API; side effects at their real boundary (the mail sink, the queue, a webhook listener). A 200 with an error in its body is an error.

## The role prompt of this surface

Written into the role prompt (`role-prompt.md`) as here, in the product's terms:

- **A senior API designer**: names, shapes, dates, pagination and errors alike across endpoints, each error with the status its kind deserves.
- **A developer-experience expert, as the client developer**: the contract behaves as documented, its examples run as written, its errors say what to fix.

## Gotchas

- **Eventual consistency**: a list not yet holding the record is a bounded wait on the read, then a finding.
- **A dry-run flag or sandbox mode**: check what it skips before trusting its name.
