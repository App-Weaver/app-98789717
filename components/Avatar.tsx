const sizes = { sm: "h-8 w-8 text-sm", md: "h-11 w-11 text-lg", lg: "h-24 w-24 text-4xl" } as const;

export default function Avatar({
  name,
  src,
  size = "md",
}: {
  name: string;
  src: string | null;
  size?: keyof typeof sizes;
}) {
  return (
    <div className={`${sizes[size]} deco-octagon shrink-0 bg-gold p-[2px]`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`${name}'s profile picture`} className="deco-octagon h-full w-full object-cover" />
      ) : (
        <div
          aria-hidden
          className="deco-octagon flex h-full w-full items-center justify-center bg-ink-3 font-display text-gold-light"
        >
          {name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
