import React from "react";

interface VeditoLogoProps {
  size?: "sm" | "md" | "lg";
  monochrome?: boolean;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 24, text: "text-lg" },
  md: { icon: 30, text: "text-xl" },
  lg: { icon: 42, text: "text-3xl" },
};

export function VeditoMark({
  size = 30,
  monochrome = false,
  className = "",
}: {
  size?: number;
  monochrome?: boolean;
  className?: string;
}) {
  const gradId = monochrome ? undefined : "vedito-mark-gradient";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {!monochrome && (
        <defs>
          <linearGradient
            id={gradId}
            x1="20"
            y1="16"
            x2="108"
            y2="112"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFA21A" />
            <stop offset="55%" stopColor="#FF8A00" />
            <stop offset="100%" stopColor="#F26D00" />
          </linearGradient>
        </defs>
      )}
      <path
        fill={monochrome ? "currentColor" : `url(#${gradId})`}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M36.5 16.8C27.2 13.8 18.6 20.1 17.6 29.8C15.9 46.5 15.9 81.5 17.6 98.2C18.6 107.9 27.2 114.2 36.5 111.2C56.8 104.6 86.4 88.2 103.8 75.8C111.7 70.1 111.7 57.9 103.8 52.2C86.4 39.8 56.8 23.4 36.5 16.8ZM39.8 39.2C37.6 38.4 35.4 39.9 35.1 42.3C34.2 51.6 34.2 76.4 35.1 85.7C35.4 88.1 37.6 89.6 39.8 88.8C53.2 84.0 72.1 73.8 82.6 66.2C84.2 65.1 84.2 62.9 82.6 61.8C72.1 54.2 53.2 44.0 39.8 39.2Z"
      />
    </svg>
  );
}

export function VeditoLogo({
  size = "md",
  monochrome = false,
  showWordmark = true,
  className = "",
}: VeditoLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <VeditoMark size={dims.icon} monochrome={monochrome} />
      {showWordmark && (
        <span className={`${dims.text} font-bold tracking-tight leading-none`}>
          <span
            style={{
              color: monochrome ? "currentColor" : "var(--vp-wordmark)",
            }}
          >
            Vedito
          </span>
          <span style={{ color: monochrome ? "currentColor" : "var(--vp-accent)" }}>
            Play
          </span>
        </span>
      )}
    </span>
  );
}
