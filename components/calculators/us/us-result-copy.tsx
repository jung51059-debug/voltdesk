"use client";

import { useState } from "react";
import { useToast } from "@/components/providers/toast-provider";
import type { CalculationResult } from "@/lib/types";
import { usCopyTextFromResult, usPlainResultCopyText, type UsCopyLine } from "@/lib/us/result-copy";

type Props =
  | {
      mode: "result";
      result: CalculationResult;
      title: string;
      pageUrl: string;
    }
  | {
      mode: "plain";
      title: string;
      pageUrl: string;
      inputs: UsCopyLine[];
      results: UsCopyLine[];
      notes?: string[];
    };

/** US calculator copy control — no analytics or server calls. */
export function UsResultCopy(props: Props) {
  const { push } = useToast();
  const [busy, setBusy] = useState(false);

  async function copy() {
    const text =
      props.mode === "result"
        ? usCopyTextFromResult(props.result, props.title, props.pageUrl)
        : usPlainResultCopyText(props.title, props.pageUrl, props.inputs, props.results, props.notes);
    if (props.mode === "result" && !props.result.ok) {
      push("Nothing to copy yet. Run Calculate with valid inputs.");
      return;
    }
    if (props.mode === "plain" && props.results.length === 0) {
      push("Nothing to copy yet. Run Calculate with valid inputs.");
      return;
    }
    setBusy(true);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard");
      await navigator.clipboard.writeText(text);
      push("Copied results to clipboard.");
    } catch {
      push("Could not copy to clipboard.");
    } finally {
      setBusy(false);
    }
  }

  const disabled =
    busy ||
    (props.mode === "result" ? !props.result.ok : props.results.length === 0);

  return (
    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
      <button
        type="button"
        className="inline-flex h-10 min-h-11 items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        onClick={copy}
        disabled={disabled}
        aria-disabled={disabled}
      >
        Copy results
      </button>
    </div>
  );
}