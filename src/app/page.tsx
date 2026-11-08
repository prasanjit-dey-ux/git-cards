import Image from "next/image";

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center justify-center">
      <Image
        src="/bg/hero.webp"
        alt="Commit Creatures Hero"
        fill
        priority
        className="object-cover -z-10"
      />
      <h1 className="font-display text-4xl">Commit Creatures</h1>
    </main>
  );
}
