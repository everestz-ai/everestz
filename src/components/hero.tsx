import Image from "next/image";
import type { ReactNode } from "react";
import { CopyrightYear } from "@/components/copyright-year";
import { DitherShader } from "@/components/dither-shader";
import { Reveal } from "@/components/reveal";
import { WaitlistForm } from "@/components/waitlist-form";
import { ohm, oss, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const textShadow =
  "[text-shadow:0_1px_16px_rgba(0,0,0,0.9),0_0_3px_rgba(0,0,0,0.8)]";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

/**
 * The everestz wordmark as a monochrome SVG source, rendered through
 * DitherShader (inverted) so the letters carry the same ordered-dither
 * edge treatment as the mountain and the ohm tile.
 */
const wordmarkSrc = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 210"><text x="609" y="105" dominant-baseline="central" text-anchor="middle" font-family="monospace" font-size="150" font-weight="600" letter-spacing="18" fill="#000000">everestz</text></svg>`,
)}`;

/**
 * The oss tile glyph (`</>`) as a monochrome SVG source, dithered the
 * same way as the ohm tile.
 */
const ossSrc = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><text x="150" y="150" dominant-baseline="central" text-anchor="middle" font-family="monospace" font-size="150" font-weight="600" fill="#000000">&lt;/&gt;</text></svg>`,
)}`;

interface ProductCardProps {
  headingId: string;
  name: string;
  description: string;
  tileSrc: string;
  tileMode: "bayer" | "halftone";
  tileLabel: string;
  actionLabel?: string;
  actionHref?: string;
  actionAriaLabel?: string;
  children?: ReactNode;
}

function ProductCard({
  headingId,
  name,
  description,
  tileSrc,
  tileMode,
  tileLabel,
  actionLabel,
  actionHref,
  actionAriaLabel,
  children,
}: ProductCardProps) {
  return (
    <aside
      aria-labelledby={headingId}
      className="flex h-full min-w-0 items-center gap-4 border border-white/15 bg-black/85 p-4 text-shadow-none sm:gap-5 sm:p-5"
    >
      <div
        aria-hidden="true"
        className="size-16 shrink-0 overflow-hidden bg-black sm:size-24"
      >
        <DitherShader
          src={tileSrc}
          gridSize={3}
          ditherMode={tileMode}
          colorMode="custom"
          customPalette={["#000000", "#ffffff"]}
          invert
          backgroundColor="#000000"
          ariaLabel={tileLabel}
          className="h-full w-full"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h2
          id={headingId}
          translate="no"
          className="text-base font-semibold tracking-tight text-white sm:text-lg"
        >
          {name}
        </h2>
        <p className="mt-1 line-clamp-3 text-[13px] leading-5 text-zinc-300 sm:line-clamp-none sm:text-sm sm:leading-6">
          {description}
        </p>
        {children ?? (
          <p className="mt-3 sm:mt-4">
            <a
              href={actionHref}
              {...(actionHref?.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              aria-label={actionAriaLabel}
              className={cn(
                "inline-block touch-manipulation bg-white px-4 py-2 text-[13px] font-semibold text-black transition-colors duration-300 hover:bg-zinc-300 sm:px-5 sm:py-2.5 sm:text-sm",
                focusRing,
              )}
            >
              {actionLabel}
            </a>
          </p>
        )}
      </div>
    </aside>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="statement"
      className="relative flex h-full w-full min-w-0 flex-col overflow-hidden bg-black"
    >
      {/* Fullscreen dithered mountain. Static: rendered once, with no
          animation loop, so it is inherently reduced-motion safe. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <DitherShader
          src="/everest-bg.jpg"
          gridSize={5}
          ditherMode="bayer"
          colorMode="custom"
          customPalette={[
            "#000000",
            "#141414",
            "#2b2b2b",
            "#4d4d4d",
            "#7a7a7a",
            "#a8a8a8",
          ]}
          backgroundColor="#000000"
          brightness={-0.24}
          contrast={1.12}
          ariaLabel="A snow-covered Himalayan peak rendered as a grayscale ordered dither"
          className="h-full w-full"
        />
      </div>

      <div
        className={cn(
          "relative z-10 flex min-h-0 w-full min-w-0 flex-1 flex-col",
          textShadow,
        )}
      >
        <div className="min-h-0 flex-[0.38]" />

        <div className="w-full min-w-0 px-5 sm:px-8 lg:px-12">
          <h1 id="statement" className="mx-auto w-[min(88vw,880px)]">
            <span className="sr-only">
              <span translate="no">{site.name}</span>
            </span>
            <span
              aria-hidden="true"
              className="block aspect-1200/210 w-full filter-[drop-shadow(0_2px_12px_rgba(0,0,0,0.85))]"
            >
              <DitherShader
                src={wordmarkSrc}
                gridSize={3}
                ditherMode="bayer"
                colorMode="custom"
                customPalette={["#000000", "#ffffff"]}
                invert
                ariaLabel="everestz wordmark rendered as an ordered dither"
                className="h-full w-full"
              />
            </span>
          </h1>
        </div>

        <div className="min-h-0 flex-1" />

        <div className="flex w-full min-w-0 justify-center px-5 pb-5 sm:px-8">
          <div className="grid w-full max-w-265 min-w-0 gap-4 lg:grid-cols-2">
            <Reveal immediate delay={0.35} className="min-w-0">
              <ProductCard
                headingId="ohm-heading"
                name={ohm.name}
                description={ohm.description}
                tileSrc="/ohm.webp"
                tileMode="halftone"
                tileLabel="The ohm Omega symbol rendered as a black-and-white ordered dither"
              >
                <WaitlistForm />
              </ProductCard>
            </Reveal>
            <Reveal immediate delay={0.45} className="min-w-0">
              <ProductCard
                headingId="oss-heading"
                name={oss.name}
                description={oss.description}
                tileSrc={ossSrc}
                tileMode="bayer"
                tileLabel="The oss code brackets symbol rendered as a black-and-white ordered dither"
                actionLabel="Explore on GitHub"
                actionHref={oss.url}
                actionAriaLabel="Explore everestz open source projects on GitHub"
              />
            </Reveal>
          </div>
        </div>

        <footer className="grid w-full min-w-0 grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-t border-white/15 px-5 py-3 text-xs text-zinc-300 sm:grid-cols-[1fr_auto_1fr] sm:px-8 lg:px-12">
          <p className="col-start-1 row-start-1 shrink-0 justify-self-start">
            © <CopyrightYear />
            <span translate="no">{site.name}</span>
          </p>
          <p className="col-span-2 row-start-2 shrink-0 justify-self-center font-mono text-zinc-400 tabular-nums sm:col-span-1 sm:col-start-2 sm:row-start-1">
            27.9881° N · 86.9250° E
          </p>
          <nav
            aria-label="Social media"
            className="col-start-2 row-start-1 flex shrink-0 items-center gap-4 justify-self-end sm:col-start-3 sm:gap-5"
          >
            <a
              href={site.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="everestz on GitHub (opens in a new tab)"
              className={cn("inline-flex items-center", focusRing)}
            >
              <Image
                src="/github.svg"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="size-4 brightness-0 invert transition-opacity duration-300 opacity-30 hover:opacity-70"
              />
            </a>
            <a
              href={site.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="everestz on X (opens in a new tab)"
              className={cn("inline-flex items-center", focusRing)}
            >
              <Image
                src="/x.svg"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="size-4 brightness-0 invert transition-opacity duration-300 opacity-30 hover:opacity-70"
              />
            </a>
          </nav>
        </footer>
      </div>

      <p className="sr-only">
        Background image: a snow-covered Himalayan peak rendered as a grayscale
        ordered dither.
      </p>
    </section>
  );
}
