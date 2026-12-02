import React from "react";

/**
 * Simplified, generic pictograms for the tool chips. They evoke each service
 * without reproducing any official logo.
 */
export type IconName =
  | "spark"
  | "knot"
  | "heart"
  | "hash"
  | "burst"
  | "cube"
  | "alice"
  | "disk"
  | "camera"
  | "doc"
  | "bubble"
  | "mail";

const Tile: React.FC<{ fill: string; children: React.ReactNode }> = ({
  fill,
  children,
}) => (
  <>
    <rect x={2} y={2} width={36} height={36} rx={10} fill={fill} />
    {children}
  </>
);

export const Icon: React.FC<{ name: IconName; size: number; id: string }> = ({
  name,
  size,
  id,
}) => {
  const g = `grad-${id}`;
  let body: React.ReactNode = null;

  switch (name) {
    case "spark":
      body = (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4C8DF6" />
              <stop offset="1" stopColor="#9B5CF6" />
            </linearGradient>
          </defs>
          <path
            d="M20 2 C21 12 28 19 38 20 C28 21 21 28 20 38 C19 28 12 21 2 20 C12 19 19 12 20 2Z"
            fill={`url(#${g})`}
          />
        </>
      );
      break;
    case "knot":
      body = (
        <>
          <circle cx={20} cy={20} r={18} fill="#10A37F" />
          <polygon
            points="20,9 29.5,14.5 29.5,25.5 20,31 10.5,25.5 10.5,14.5"
            fill="none"
            stroke="#fff"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <circle cx={20} cy={20} r={3.2} fill="#fff" />
        </>
      );
      break;
    case "heart":
      body = (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FF4F9A" />
              <stop offset="0.6" stopColor="#FF7A3D" />
              <stop offset="1" stopColor="#7A5CFF" />
            </linearGradient>
          </defs>
          <path
            d="M20 35 C8 26 3 19 3 12.5 C3 7 7 3.5 12 3.5 C15.5 3.5 18.5 5.5 20 8.5 C21.5 5.5 24.5 3.5 28 3.5 C33 3.5 37 7 37 12.5 C37 19 32 26 20 35Z"
            fill={`url(#${g})`}
          />
        </>
      );
      break;
    case "hash":
      body = (
        <>
          <rect x={12} y={3} width={6} height={34} rx={3} fill="#36C5F0" />
          <rect x={22} y={3} width={6} height={34} rx={3} fill="#2EB67D" />
          <rect x={3} y={12} width={34} height={6} rx={3} fill="#ECB22E" />
          <rect x={3} y={22} width={34} height={6} rx={3} fill="#E01E5A" />
        </>
      );
      break;
    case "burst":
      body = (
        <g stroke="#D97757" strokeWidth={4} strokeLinecap="round">
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={20 + Math.cos(a) * 5}
                y1={20 + Math.sin(a) * 5}
                x2={20 + Math.cos(a) * (i % 2 ? 14 : 18)}
                y2={20 + Math.sin(a) * (i % 2 ? 14 : 18)}
              />
            );
          })}
        </g>
      );
      break;
    case "cube":
      body = (
        <>
          <polygon points="20,3 35,11.5 20,20 5,11.5" fill="#B9B9BF" />
          <polygon points="5,11.5 20,20 20,37 5,28.5" fill="#6E6E76" />
          <polygon points="35,11.5 20,20 20,37 35,28.5" fill="#3B3B42" />
        </>
      );
      break;
    case "alice":
      body = (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#B04BFF" />
              <stop offset="1" stopColor="#4D5BFF" />
            </linearGradient>
          </defs>
          <circle cx={20} cy={20} r={18} fill={`url(#${g})`} />
          <circle cx={20} cy={20} r={9} fill="none" stroke="#fff" strokeWidth={3.5} />
        </>
      );
      break;
    case "disk":
      body = (
        <Tile fill="#2F7BF5">
          <path
            d="M12 27 C8 27 7 21 11.5 20 C11.5 14.5 18 12.5 21 16.5 C23.5 13.5 29.5 15 29 20 C33 20.5 33 27 28.5 27Z"
            fill="#fff"
          />
        </Tile>
      );
      break;
    case "camera":
      body = (
        <Tile fill="#FC3F1D">
          <rect x={9} y={13} width={16} height={14} rx={3} fill="#fff" />
          <polygon points="26,18 32,14 32,26 26,22" fill="#fff" />
        </Tile>
      );
      break;
    case "doc":
      body = (
        <Tile fill="#3A6DFF">
          <path d="M13 9 H23 L28 14 V31 H13Z" fill="#fff" />
          <rect x={16} y={18} width={9} height={2.2} rx={1} fill="#3A6DFF" />
          <rect x={16} y={23} width={9} height={2.2} rx={1} fill="#3A6DFF" />
        </Tile>
      );
      break;
    case "bubble":
      body = (
        <Tile fill="#7B4DFF">
          <path
            d="M10 12 H30 V25 H19 L13 30 V25 H10Z"
            fill="#fff"
            strokeLinejoin="round"
          />
        </Tile>
      );
      break;
    case "mail":
      body = (
        <Tile fill="#FFCC00">
          <rect x={9} y={12} width={22} height={16} rx={2.5} fill="#fff" />
          <path
            d="M9.5 13 L20 21.5 L30.5 13"
            fill="none"
            stroke="#FC3F1D"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
        </Tile>
      );
      break;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      {body}
    </svg>
  );
};
