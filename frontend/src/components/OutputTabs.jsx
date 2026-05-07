import { HelpCircle, Mail, MessageSquareWarning } from 'lucide-react';

const tabs = [
  {
    id: 'coldEmail',
    label: 'Cold email',
    icon: Mail,
  },
  {
    id: 'discoveryQuestions',
    label: 'Discovery questions',
    icon: HelpCircle,
  },
  {
    id: 'objections',
    label: 'Objections',
    icon: MessageSquareWarning,
  },
];

function TextContent({ value }) {
  if (Array.isArray(value)) {
    return (
      <ul className="space-y-3 text-sm leading-6 text-graphite">
        {value.map((item, index) => (
          <li className="rounded-md border border-slate-200 bg-slate-50 p-3" key={`${item}-${index}`}>
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return <pre className="whitespace-pre-wrap text-sm leading-6 text-graphite">{value}</pre>;
}

export default function OutputTabs({ outputs }) {
  const content = {
    coldEmail: outputs.cold_email,
    discoveryQuestions: outputs.discovery_questions,
    objections: outputs.objections,
  };

  return (
    <section className="grid gap-4 lg:grid-cols-3">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <article className="rounded-lg border border-slate-200 bg-white shadow-sm" key={tab.id}>
            <div className="flex min-h-16 items-center gap-2 border-b border-slate-200 p-4">
              <Icon className="h-5 w-5 text-signal" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink">{tab.label}</h2>
            </div>
            <div className="p-4">
              <TextContent value={content[tab.id]} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
