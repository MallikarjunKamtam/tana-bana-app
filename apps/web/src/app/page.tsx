import { ApiStatus } from '@/components/api-status';

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Project setup</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        The web app, the API and the shared package are wired together. Product
        screens come next.
      </p>
      <ApiStatus />
    </main>
  );
}
