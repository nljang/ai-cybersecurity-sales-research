import { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';

function ListBlock({ title, items }) {
  const visibleItems = Array.isArray(items) && items.length ? items : ['Unknown'];
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-normal text-slate-500">{title}</h3>
      <ul className="mt-2 space-y-1.5 text-sm leading-6 text-graphite">
        {visibleItems.map((item, index) => (
          <li key={`${title}-${index}`}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ResearchSummary({ research }) {
  const [open, setOpen] = useState(true);
  const ToggleIcon = open ? ChevronDown : ChevronRight;

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <button
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <div>
          <p className="text-sm font-semibold text-ink">Research summary</p>
          <p className="mt-1 text-sm text-graphite">
            {research.company_name || 'Prospect'} · {research.industry || 'Unknown industry'} ·{' '}
            {research.company_size || 'Unknown size'}
          </p>
        </div>
        <ToggleIcon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
      </button>

      {open && (
        <div className="grid gap-5 border-t border-slate-200 p-4 md:grid-cols-2">
          <ListBlock title="Recent news" items={research.recent_news} />
          <ListBlock title="Funding rounds" items={research.funding_rounds} />
          <ListBlock title="Tech stack" items={research.tech_stack} />
          <ListBlock title="Security incidents or risk signals" items={research.security_incidents} />

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-normal text-slate-500">Sources</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {(research.sources || []).length ? (
                research.sources.map((source, index) => (
                  <a
                    className="inline-flex max-w-full items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-sm text-signal hover:bg-slate-50"
                    href={source.url}
                    key={`${source.url}-${index}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <span className="truncate">{source.title || source.url}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ))
              ) : (
                <p className="text-sm text-graphite">No source links returned.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
