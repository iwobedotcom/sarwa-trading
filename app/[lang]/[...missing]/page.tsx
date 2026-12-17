import { notFound } from 'next/navigation';

// Unknown URLs under a language get the localized 404, inside the root layout.
export default function Page() {
  notFound();
}
