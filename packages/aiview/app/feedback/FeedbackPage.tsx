import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { FeedbackNote, FeedbackResponse } from "../lib/api.ts";
import { fmtUpdated } from "../lib/utils.ts";

/** The page's address in a tab. */
export const FEEDBACK_HASH = "#feedback";

/** The line a person gives their agent to report a note; click copies it. */
function ReportCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* no clipboard: the line is there to select */
    }
  };
  return (
    <button
      data-component="ReportCommand"
      onClick={copy}
      title="Copy, then give it to your agent"
      className="-ml-2 mt-1.5 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-left font-mono text-[12px] text-muted-foreground hover:bg-surface-2 hover:text-foreground"
    >
      {copied ? <Check size={12} className="shrink-0 text-ok" /> : <Copy size={12} className="shrink-0 opacity-60" />}
      <span className="min-w-0 break-all">{copied ? "Copied: give it to your agent" : command}</span>
    </button>
  );
}

function Note({ note, cli }: { note: FeedbackNote; cli: string }) {
  return (
    <li data-component="FeedbackNote" className="border-t border-border py-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted-foreground">
        <span className="tabular-nums">#{note.n}</span>
        <span className="font-medium text-foreground">{note.kind}</span>
        {note.from && <span>{note.from}</span>}
        <time dateTime={note.at} title={new Date(note.at).toLocaleString()}>
          {fmtUpdated(note.at)}
        </time>
        <span className="ml-auto" title={`${note.platform}, node ${note.node}`}>
          {note.version}
        </span>
      </div>
      <p className="mt-1.5 whitespace-pre-wrap break-words">{note.text}</p>
      {note.closed ? (
        <p className="mt-1.5 break-words text-[12px] text-muted-foreground" title={new Date(note.closed.at).toLocaleString()}>
          Closed: {note.closed.why}
        </p>
      ) : (
        <ReportCommand command={`${cli} feedback report ${note.n}`} />
      )}
    </li>
  );
}

/** The notes agents left about swarmstorm itself, as they wrote them: the open ones, the latest first, then the closed. */
export function FeedbackPage({ feedback }: { feedback: FeedbackResponse | null }) {
  if (feedback === null) return null; // still asking
  const open = feedback.notes.filter((n) => !n.closed);
  const closed = feedback.notes.filter((n) => n.closed);
  return (
    <div data-component="FeedbackPage" className="mx-auto max-w-[820px]">
      <h1 className="text-[20px] font-semibold">Feedback</h1>
      <p className="mt-1 text-muted-foreground">
        What agents noted about swarmstorm itself while working. It stays on this machine; to report a note to its
        maintainers, give your agent the line under it.
      </p>
      <code className="mt-2 block break-all font-mono text-[12px] text-muted-foreground">{feedback.file}</code>
      {open.length === 0 && <p className="mt-8 text-muted-foreground">{closed.length ? "No open note." : "No note yet."}</p>}
      <ol className="mt-6">
        {open.map((n) => (
          <Note key={n.n} note={n} cli={feedback.cli} />
        ))}
      </ol>
      {closed.length > 0 && (
        <details data-component="ClosedNotes" className="mt-4">
          <summary className="cursor-pointer py-2 text-muted-foreground">{closed.length} closed</summary>
          <ol>
            {closed.map((n) => (
              <Note key={n.n} note={n} cli={feedback.cli} />
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
