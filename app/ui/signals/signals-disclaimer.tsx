import { InformationCircleIcon } from '@heroicons/react/16/solid';

/** Signals describe what happened; a broker's UI must not read as advice. */
export default function SignalsDisclaimer() {
  return (
    <p className="flex items-center gap-1.5 border-t border-border px-5 py-3 text-xs text-subtle md:px-6">
      <InformationCircleIcon className="size-3.5 shrink-0" aria-hidden />
      Factual events from simulated market data. Not investment advice.
    </p>
  );
}
