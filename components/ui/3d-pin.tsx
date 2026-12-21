"use client";
import React from "react";

interface PinContainerProps {
  children: React.ReactNode;
  title?: string;
  /** Any CSS colour; exposed to Tailwind arbitrary values as --pin */
  accentColor?: string;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * Aceternity-style 3D pin. The wrapper reserves room above the card; on hover
 * the card tilts back and a pill floats in that space, joined to the card's
 * centre by a thin glowing stem, with flat ripples under the dot.
 */
export function PinContainer({
  children,
  title = "Read More",
  accentColor = "#a78bfa",
  onHoverChange,
}: PinContainerProps) {
  return (
    <div
      className="group/pin relative w-full pt-28 [perspective:1000px]"
      style={{ ["--pin" as string]: accentColor }}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      onFocus={() => onHoverChange?.(true)}
      onBlur={() => onHoverChange?.(false)}
    >
      <div className="[transform-style:preserve-3d] transition-transform duration-700 ease-out group-hover/pin:[transform:rotateX(40deg)_scale(0.8)]">
        {children}
      </div>

      {/* pin layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-500 group-hover/pin:opacity-100"
      >
        {/* floating pill */}
        <div className="absolute inset-x-0 top-6 flex justify-center">
          <div className="relative flex items-center rounded-full bg-zinc-950 px-5 py-1.5 ring-1 ring-snow/10">
            <span className="text-xs font-bold text-snow">{title}</span>
            <span className="absolute -bottom-px left-1/2 h-px w-[calc(100%+1rem)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--pin)] to-transparent" />
          </div>
        </div>

        {/* card-plane area: stem, ripples, dot centred on the card */}
        <div className="absolute inset-x-0 bottom-0 top-28">
          {/* stem: from just under the pill down to the dot (height is % of the card area) */}
          <div className="absolute bottom-1/2 left-1/2 h-[calc(50%+3.5rem)] w-px -translate-x-1/2 bg-[var(--pin)]" />
          <div className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--pin)]" />
          <div className="absolute left-1/2 top-1/2 h-0 w-0">
            {/* flat ripples */}
            <div className="[transform:perspective(600px)_rotateX(68deg)]">
              {[0, 2, 4].map((d) => (
                <div
                  key={d}
                  className="absolute -left-20 -top-20 size-40 animate-pin-ripple rounded-full border border-[var(--pin)]/30 opacity-0"
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
