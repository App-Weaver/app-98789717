const sizes = { sm: "h-8 w-8 text-sm", md: "h-10 w-10 text-base", lg: "h-24 w-24 text-3xl" } as const;

export default function Avatar({
  name,
  src,
  size = "md",
}: {
  name: string;
  src: string | null;
  size?: keyof typeof sizes;
}) {
  const cls = `${sizes[size]} shrink-0 rounded-full`;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${name}'s profile picture`} className={`${cls} object-cover`} />;
  }
  return (
    <div
      aria-hidden
      className={`${cls} flex items-center justify-center bg-sky-100 font-bold text-sky-700 dark:bg-sky-900 dark:text-sky-200`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
