/**
 * A still of the 3D scene's first frame, shown while the real scene loads and
 * compiles — so the section never sits empty and nothing shifts when the live
 * canvas fades in over it. Captured from the scene itself (see public/posters),
 * in a landscape and a portrait framing.
 */
export function ScenePoster({
  name,
  loading,
  hidden,
  eager = false,
  imgClassName = "",
}: {
  name: "hero" | "build";
  loading: boolean;
  hidden: boolean;
  eager?: boolean;
  /** Extra classes for the image, e.g. object-position. */
  imgClassName?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-opacity delay-700 duration-1000 ${hidden ? "opacity-0" : "opacity-100"}`}
    >
      <picture>
        <source media="(orientation: portrait)" srcSet={`/posters/${name}-portrait.webp`} type="image/webp" />
        <img
          src={`/posters/${name}-landscape.webp`}
          alt=""
          decoding="async"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "low"}
          className={`absolute inset-0 size-full object-cover ${imgClassName}`}
        />
      </picture>
      {loading && (
        <div className="absolute left-1/2 top-[38%] flex -translate-x-1/2 items-center gap-3 rounded-full bg-black/40 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/85 ring-1 ring-white/15 backdrop-blur-md lg:left-[62%]">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-magenta/70 motion-reduce:animate-none" />
            <span className="relative size-2 rounded-full bg-magenta" />
          </span>
          preparing 3d view
        </div>
      )}
    </div>
  );
}
