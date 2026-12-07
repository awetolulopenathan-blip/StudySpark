import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StudySpark — make progress, one session at a time',
  description: 'Your calm, clever study companion for assignments, focus sessions, and learning.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
