import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { explainAvailability, type ExplainResult } from '@/explain';

interface Props {
  /** Untrusted input built from the checker result; validated inside explainAvailability. */
  input: Record<string, unknown> | null;
}

/** Shows a short explanation of the checker's decision (mock model, deterministic fallback). */
export default function ExplainPanel({ input }: Props) {
  const [result, setResult] = useState<ExplainResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    setResult(null);
    if (!input) return;
    explainAvailability(input).then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
    };
  }, [input]);

  if (!input || !result) return null;

  return (
    <section className="mt-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
        <Sparkles className="h-4 w-4 text-sky-600" />
        Explanation
      </h3>
      <p className="text-sm text-gray-700">{result.explanation}</p>
      <p className="mt-2 text-xs text-gray-400">
        {result.source === 'model' ? 'Mock model' : 'Fallback'} · the checker decides, not the explanation
      </p>
    </section>
  );
}
