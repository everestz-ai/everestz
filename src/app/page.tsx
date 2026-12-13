import { Hero } from "@/components/hero";

export default function Home() {
  return (
    <div
      id="top"
      className="relative flex h-svh w-full min-w-0 flex-col overflow-hidden bg-black"
    >
      <main
        id="main-content"
        className="relative min-h-0 w-full min-w-0 flex-1"
      >
        <Hero />
      </main>
    </div>
  );
}
