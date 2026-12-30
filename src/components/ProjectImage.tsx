import { useCallback, useState } from "react";
import { shotSources, type Shot } from "@/lib/projects";

/**
 * A real screenshot of our work. The well shimmers until the image has arrived, and always
 * holds the image's shape so nothing moves when it does.
 *
 * `morph` names the image for the page transition. A name may appear only once on a page.
 */
export function ProjectImage({
  shot,
  sizes,
  priority,
  morph,
  ratio,
  className = "",
}: {
  shot: Shot;
  sizes: string;
  priority?: boolean;
  morph?: string | undefined;
  /** Overrides the shape, for places where every image must match. */
  ratio?: string;
  className?: string;
}) {
  const { src, srcSet, width, height } = shotSources(shot);
  const [loaded, setLoaded] = useState(false);
  // An image can finish before React attaches onLoad, so check once it is in the page too.
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setLoaded(true);
  }, []);

  return (
    <div
      className={`shot ${loaded ? "" : "skeleton"} ${className}`}
      style={{ aspectRatio: ratio ?? `${width} / ${height}`, viewTransitionName: morph }}
    >
      <img
        ref={check}
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        width={width}
        height={height}
        alt={shot.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
