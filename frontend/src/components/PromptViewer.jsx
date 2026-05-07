import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText } from 'lucide-react';

export default function PromptViewer({ prompts }) {
  const [open, setOpen] = useState(false);
  const ToggleIcon = open ? ChevronDown : ChevronRight;

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <button
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-signal" aria-hidden="true" />
          <span className="text-sm font-semibold text-ink">Exact prompt sent to Claude</span>
        </div>
        <ToggleIcon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
      </button>

      {open && (
        <div className="grid gap-4 border-t border-slate-200 p-4 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-normal text-slate-500">
              Research prompt
            </h3>
            <pre className="max-h-96 overflow-auto rounded-md bg-slate-950 p-4 text-xs leading-5 text-slate-100">
              {prompts.research_prompt}
            </pre>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-normal text-slate-500">
              Generation prompt
            </h3>
            <pre className="max-h-96 overflow-auto rounded-md bg-slate-950 p-4 text-xs leading-5 text-slate-100">
              {prompts.generation_prompt}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
