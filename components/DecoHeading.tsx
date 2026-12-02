export default function DecoHeading({ children, size = "md" }: { children: React.ReactNode; size?: "md" | "lg" }) {
  return (
    <div className="flex flex-col items-center">
      <div aria-hidden className={`deco-sunburst ${size === "lg" ? "h-24 w-64" : "h-12 w-36"}`} />
      <div aria-hidden className={`h-px bg-gradient-to-r from-transparent via-gold to-transparent ${size === "lg" ? "w-80" : "w-44"}`} />
      <h1 className={`deco-title mt-3 text-center ${size === "lg" ? "text-6xl sm:text-7xl" : "text-3xl"}`}>
        {children}
      </h1>
    </div>
  );
}
