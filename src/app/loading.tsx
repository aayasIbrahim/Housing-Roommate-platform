import { PageLoader } from "@/components/shared";

/** Root loading UI shown while a route segment is streaming in. */
export default function RootLoading() {
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center bg-[#eef4ef]">
      <PageLoader label="Loading NestMate..." />
    </main>
  );
}
