import { LoaderCircle } from 'lucide-react';

const labels = {
  researching: 'Researching prospect...',
  generating: 'Generating content...',
};

export default function LoadingStatus({ stage }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm text-graphite shadow-sm">
      <LoaderCircle className="h-5 w-5 animate-spin text-signal" aria-hidden="true" />
      <span className="font-medium">{labels[stage] || 'Working...'}</span>
    </div>
  );
}
