export function BrandMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="logo-symbol-svg shrink-0"
    >
      {/* Primary Electric Neon Green Orbital Arc */}
      <path
        d="M6.1 28A16 16 0 0 1 31.3 8.7"
        stroke="#39FF14"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* Secondary Turbo Orange Aerodynamic Accent Arc */}
      <path
        d="M33.1 10.8A16 16 0 0 1 35.8 22.8"
        stroke="#FF6A00"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* High-Contrast White Lower Orbital Arc */}
      <path
        d="M34.5 26.8A16 16 0 0 1 8.7 31.3"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      {/* Centered Aerodynamic Lightning Bolt */}
      <path
        d="M24.2 6.5L11.5 21.8H19.4L15.8 33.5L28.5 18.2H20.6L24.2 6.5Z"
        fill="#39FF14"
      />
      {/* Pure White Speed Facet */}
      <path
        d="M24.2 6.5L11.5 21.8H14.6L22.5 12.1L24.2 6.5Z"
        fill="#FFFFFF"
        fillOpacity="0.88"
      />
      {/* Turbo Orange Energy Tip */}
      <path
        d="M15.8 33.5L21.3 26.9H17.9L15.8 33.5Z"
        fill="#FF6A00"
      />
    </svg>
  );
}

export default BrandMark;
