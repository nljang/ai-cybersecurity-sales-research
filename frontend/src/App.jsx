import { useState } from 'react';
import { AlertCircle, BrainCircuit } from 'lucide-react';

import { generateProspectContent } from './api.js';
import LoadingStatus from './components/LoadingStatus.jsx';
import OutputTabs from './components/OutputTabs.jsx';
import PromptViewer from './components/PromptViewer.jsx';
import ProspectForm from './components/ProspectForm.jsx';
import ResearchSummary from './components/ResearchSummary.jsx';

export default function App() {
  const [prospect, setProspect] = useState('');
  const [stage, setStage] = useState('idle');
  const [research, setResearch] = useState(null);
  const [outputs, setOutputs] = useState(null);
  const [prompts, setPrompts] = useState(null);
  const [error, setError] = useState('');

  const isLoading = stage === 'researching' || stage === 'generating';

  async function handleGenerate() {
    setError('');
    setResearch(null);
    setOutputs(null);
    setPrompts(null);

    try {
      await generateProspectContent(prospect, (event) => {
        if (event.type === 'status') {
          setStage(event.stage);
        }
        if (event.type === 'research') {
          setResearch(event.data);
        }
        if (event.type === 'complete') {
          setResearch(event.data.research);
          setOutputs(event.data.outputs);
          setPrompts(event.data.prompts);
          setStage('complete');
        }
      });
    } catch (caughtError) {
      setError(caughtError.message);
      setStage('idle');
    }
  }

  return (
    <main className="min-h-screen bg-mist text-ink">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-signal">
              <BrainCircuit className="h-4 w-4" aria-hidden="true" />
              AI sales research
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
              AI Sales Research
            </h1>
          </div>
          <p className="max-w-xl text-sm leading-6 text-graphite">
            Research a target account and turn real context into a cold email, discovery questions,
            and objection handling.
          </p>
        </header>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <ProspectForm
            value={prospect}
            onChange={setProspect}
            onSubmit={handleGenerate}
            disabled={isLoading}
          />
        </section>

        {isLoading && <LoadingStatus stage={stage} />}

        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Could not generate content</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {research && <ResearchSummary research={research} />}

        {outputs && <OutputTabs outputs={outputs} />}

        {prompts && <PromptViewer prompts={prompts} />}
      </div>
    </main>
  );
}
