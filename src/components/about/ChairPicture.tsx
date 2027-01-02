import { CHAIR, TALL, chairFrame, type ChairLight } from "./chairFrames";

/**
 * The still under the canvas. Its first moment where the chair will move, and
 * its last where nothing does: with reduced motion (the opening only, since at
 * the close it is the reader who moves it) and without script.
 */
export function ChairPicture({
  light,
  alt,
  eager = false,
  className,
}: {
  light: ChairLight;
  alt: string;
  eager?: boolean;
  className?: string;
}) {
  const last = CHAIR[light].count - 1;
  const still = light === "day" ? ["(prefers-reduced-motion: reduce)"] : [];
  return (
    <picture>
      {[...still, "(scripting: none)"].flatMap((when) => [
        <source
          key={`${when}-tall`}
          media={`${when} and ${TALL}`}
          srcSet={chairFrame(light, "tall", last)}
        />,
        <source key={when} media={when} srcSet={chairFrame(light, "wide", last)} />,
      ])}
      <source media={TALL} srcSet={chairFrame(light, "tall", 0)} />
      {}
      <img
        src={chairFrame(light, "wide", 0)}
        alt={alt}
        className={className}
        draggable={false}
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
      />
    </picture>
  );
}
