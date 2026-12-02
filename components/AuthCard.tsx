import DecoHeading from "./DecoHeading";

export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="deco-panel w-full max-w-sm p-10">
        <DecoHeading>{title}</DecoHeading>
        <div className="deco-rule my-6 text-xs">◆</div>
        {children}
      </div>
    </main>
  );
}
