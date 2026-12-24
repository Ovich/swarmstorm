import type { FeedbackResponse } from "../lib/api.ts";
import { fmtUpdated } from "../lib/utils.ts";

/** The page's address in a tab. */
export const FEEDBACK_HASH = "#feedback";

/** The notes agents left about swarmstorm itself, the latest first, as they wrote them. */
export function FeedbackPage({ feedback }: { feedback: FeedbackResponse | null }) {
  if (feedback === null) return null; // still asking
  return (
    <div data-component="FeedbackPage" className="mx-auto max-w-[820px]">
      <h1 className="text-[20px] font-semibold">Feedback</h1>
      <p className="mt-1 text-muted-foreground">
        What agents noted about swarmstorm itself while working. It stays on this machine.
      </p>
      <code className="mt-2 block break-all font-mono text-[12px] text-muted-foreground">{feedback.file}</code>
      {feedback.notes.length === 0 && <p className="mt-8 text-muted-foreground">No note yet.</p>}
      <ol className="mt-6">
        {feedback.notes.map((n, i) => (
          <li key={`${n.at} ${feedback.notes.length - i}`} data-component="FeedbackNote" className="border-t border-border py-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted-foreground">
              <span className="font-medium text-foreground">{n.kind}</span>
              {n.from && <span>{n.from}</span>}
              <time dateTime={n.at} title={new Date(n.at).toLocaleString()}>
                {fmtUpdated(n.at)}
              </time>
              <span className="ml-auto" title={`${n.platform}, node ${n.node}`}>
                {n.version}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap break-words">{n.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
