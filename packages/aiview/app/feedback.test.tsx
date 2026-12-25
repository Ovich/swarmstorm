// The Feedback page and its entry at the bottom of the menu.
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FeedbackPage } from "./feedback/FeedbackPage.tsx";
import { Sidebar } from "./shell/Sidebar.tsx";
import type { FeedbackResponse } from "./lib/api.ts";

afterEach(cleanup);

const note = (n: number, text: string, from: string | null, why?: string) => ({ n, closed: why ? { at: "2026-12-25T10:00:00Z", why } : null, at: "2026-12-24T10:00:00Z", kind: "bug", from, version: "2.5.10", platform: "win32", node: "24", text });
const LOG: FeedbackResponse = { cli: "npx -y swarmstorm@2", file: "C:/data/feedback.jsonl", notes: [note(2, "the later one\non two lines", "w3"), note(1, "# the first <b>one</b>", null)] };

test("each note as it was written, the latest first, with who, its kind and the version", () => {
  render(<FeedbackPage feedback={LOG} />);
  const notes = [...document.querySelectorAll('[data-component="FeedbackNote"]')];
  expect(notes.map((n) => n.querySelector("p")!.textContent)).toEqual(LOG.notes.map((n) => n.text));
  expect(notes[0].textContent).toMatch(/bugw3.*2\.5\.10/);
});

test("an open note carries the line that reports it; a closed one goes below, folded, with why", () => {
  render(<FeedbackPage feedback={{ ...LOG, notes: [note(3, "handled", "w1", "fixed in 2.5.11"), ...LOG.notes] }} />);
  const command = (n: Element) => n.querySelector('[data-component="ReportCommand"]')?.textContent;
  const notes = [...document.querySelectorAll('[data-component="FeedbackNote"]')];
  expect(notes.map(command)).toEqual(["npx -y swarmstorm@2 feedback report 2", "npx -y swarmstorm@2 feedback report 1", undefined]);
  const folded = document.querySelector<HTMLDetailsElement>('[data-component="ClosedNotes"]')!;
  expect(folded.open).toBe(false);
  expect(folded.contains(notes[2])).toBe(true);
  expect(notes[2].textContent).toContain("Closed: fixed in 2.5.11");
});

test("no note yet says so", () => {
  render(<FeedbackPage feedback={{ ...LOG, notes: [] }} />);
  expect(screen.getByText("No note yet.")).toBeTruthy();
});

test("the menu names it once there is a note, below its own entries, and opens it", () => {
  const onFeedback = vi.fn();
  const menu = (feedbackNotes: number | null) => (
    <Sidebar docs={[]} projects={{ JOBS: "JOBS" }} activeProject="JOBS" connection="live" currentId={null} onOpen={() => {}} feedbackNotes={feedbackNotes} onFeedback={onFeedback} />
  );
  const { rerender } = render(menu(null));
  const entry = () => document.querySelector('[data-component="FeedbackNav"]') as HTMLElement | null;
  expect(entry()).toBeNull();
  rerender(menu(0));
  expect(entry()!.textContent).toBe("Feedback");
  rerender(menu(3));
  expect(entry()!.textContent).toBe("Feedback3");
  expect(entry()!.closest("nav")).toBeNull();
  fireEvent.click(entry()!);
  expect(onFeedback).toHaveBeenCalled();
});
