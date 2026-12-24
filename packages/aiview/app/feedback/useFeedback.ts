import { useEffect, useState } from "react";
import { fetchFeedback, type FeedbackResponse } from "../lib/api.ts";

/** How often the open Feedback page asks for new notes; the menu's count asks when the tab is looked at again. */
const REFRESH_MS = 10_000;

/** The notes agents left about swarmstorm itself; null until read. */
export function useFeedback(shown: boolean): FeedbackResponse | null {
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  useEffect(() => {
    let gone = false;
    const read = () => void fetchFeedback().then((f) => !gone && setFeedback(f)).catch(() => {}); // the server away: what was read stays
    read();
    window.addEventListener("focus", read);
    const timer = shown ? setInterval(read, REFRESH_MS) : undefined;
    return () => {
      gone = true;
      window.removeEventListener("focus", read);
      clearInterval(timer);
    };
  }, [shown]);
  return feedback;
}
