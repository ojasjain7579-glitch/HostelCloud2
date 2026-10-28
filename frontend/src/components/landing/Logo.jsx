import React from "react";

export default function Logo({ size = 40, showText = true, theme = "dark" }) {
  const textColor = theme === "dark" ? "#FFFFFF" : "#0F1F1C";
  const accentColor = theme === "dark" ? "#7DF9C1" : "#0E9F6E";

  return (
    <div className="flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="HostelCloud logo"
      >
        <rect width="40" height="40" rx="12" fill="#0F1F1C" />
        <path
          d="M8 22 L20 12 L32 22 V31 a2 2 0 0 1 -2 2 H10 a2 2 0 0 1 -2 -2 Z"
          fill="#7DF9C1"
        />
        <rect x="13" y="22" width="5" height="5" rx="1.2" fill="#0F1F1C" />
        <rect x="22" y="22" width="5" height="5" rx="1.2" fill="#0F1F1C" />
        <rect x="18" y="27.5" width="4" height="5.5" rx="1" fill="#0F1F1C" />
        <path
          d="M25 15.5a3 3 0 0 1 .6-5.9 4 4 0 0 1 7.6 1.1 2.6 2.6 0 0 1-.4 4.8z"
          fill="#FFC93C"
        />
      </svg>
      {showText && (
        <span
          className="font-display text-xl font-bold leading-none"
          style={{ color: textColor }}
        >
          Hostel<span style={{ color: accentColor }}>Cloud</span>
        </span>
      )}
    </div>
  );
}
