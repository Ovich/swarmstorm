# Harness: a command-line or terminal program

- **The tool**: the built binary as the consumer gets it, in a fresh scratch directory with its own `HOME` and config, nothing reading or writing the person's; a PTY (`node-pty`, `script`, the repository's helper) when it needs a terminal, else a pipe.
- **The starting state**: the files it needs, created in that directory only; arguments as its help or README document them.
- **Observe**: the exit code, stdout and stderr apart, the terminal transcript; what it did beyond its output (files written, the state a second run reads back). A "done" line is checked against what it claims.

## The role prompt of this surface

Written into the role prompt (`role-prompt.md`) as here, in the product's terms:

- **A command-line UX expert, as the newcomer at a terminal**: help, errors and progress that get them through, saying what went wrong and what to type instead.
- **A seasoned scripter**: exit codes a script can rely on, output that parses in a pipe.

## Gotchas

- **Colour and width** differ between a PTY and a pipe: set `NO_COLOR` and a fixed `COLUMNS`, and say so.
- **Windows and POSIX**: line endings and separators; the report says which platform ran.
