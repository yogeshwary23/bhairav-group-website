import Image from "next/image";
import { site } from "@/lib/content";

type LogoProps = {
  className?: string;
  /** Preload in <head> — use only for the first logo on screen. */
  preload?: boolean;
};

/**
 * The official bhairav group logo, served byte-for-byte (`unoptimized`, no
 * recompression or recolouring). Width comes from the parent; height follows
 * the intrinsic 579×377 ratio so it can never distort.
 *
 * The artwork has a solid white background, so always place it on white —
 * see <LogoPlate>.
 */
export function Logo({ className = "", preload = false }: LogoProps) {
  const { src, width, height, alt } = site.logo;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      unoptimized
      preload={preload}
      loading={preload ? undefined : "eager"}
      draggable={false}
      className={`block h-auto w-full select-none ${className}`}
    />
  );
}

/** White rounded plate that frames the logo's native white ground. */
export function LogoPlate({
  className = "",
  preload,
}: {
  className?: string;
  preload?: boolean;
}) {
  return (
    <span className={`block overflow-hidden rounded-xl bg-white ${className}`}>
      <Logo preload={preload} />
    </span>
  );
}
