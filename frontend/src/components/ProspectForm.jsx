import { Search } from 'lucide-react';

export default function ProspectForm({ value, onChange, onSubmit, disabled }) {
  function handleSubmit(event) {
    event.preventDefault();
    if (!value.trim() || disabled) {
      return;
    }
    onSubmit();
  }

  return (
    <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="prospect-input">
        Company name or LinkedIn URL
      </label>
      <input
        id="prospect-input"
        className="min-h-12 flex-1 rounded-md border border-slate-300 bg-white px-4 text-base text-ink outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/20 disabled:bg-slate-100"
        placeholder="Enter a company name or LinkedIn URL"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      <button
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        type="submit"
        disabled={disabled || !value.trim()}
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        Generate
      </button>
    </form>
  );
}
