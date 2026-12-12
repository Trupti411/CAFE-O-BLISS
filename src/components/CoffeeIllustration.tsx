import React from 'react';

export const CoffeeIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div className={`relative select-none ${className}`}>
      {/* Soft warm glow behind cup */}
      <div className="absolute inset-0 rounded-full bg-[#B77945]/25 blur-2xl scale-90" />

      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full animate-float-slow drop-shadow-[0_18px_28px_rgba(20,12,8,0.45)]"
        aria-hidden="true"
      >
        {/* Botanical sage sprig accent */}
        <path
          d="M168 154C183 136 191 112 187 92"
          stroke="#78866B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="188"
          cy="108"
          rx="7"
          ry="13"
          transform="rotate(28 188 108)"
          fill="#78866B"
          fillOpacity="0.85"
        />
        <ellipse
          cx="178"
          cy="128"
          rx="6"
          ry="11"
          transform="rotate(42 178 128)"
          fill="#78866B"
          fillOpacity="0.7"
        />

        {/* Animated aromatic steam */}
        <path
          d="M84 56C78 44 90 36 84 24"
          stroke="#FFF7EB"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeOpacity="0.85"
          className="animate-steam-1"
        />
        <path
          d="M106 52C100 38 113 30 107 16"
          stroke="#EADCC8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeOpacity="0.9"
          className="animate-steam-2"
        />
        <path
          d="M128 57C122 45 133 37 128 25"
          stroke="#B77945"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.85"
          className="animate-steam-3"
        />

        {/* Saucer */}
        <ellipse cx="106" cy="170" rx="68" ry="13" fill="#EADCC8" />
        <ellipse cx="106" cy="167" rx="54" ry="8" fill="#FFF7EB" />

        {/* Cup handle */}
        <path
          d="M150 96H162C174.15 96 184 105.85 184 118C184 130.15 174.15 140 162 140H146"
          stroke="#FFF7EB"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M150 96H162C174.15 96 184 105.85 184 118C184 130.15 174.15 140 162 140H146"
          stroke="#EADCC8"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Cup body */}
        <path
          d="M54 84H158L150 138C147.5 154.5 133.5 166 116.8 166H95.2C78.5 166 64.5 154.5 62 138L54 84Z"
          fill="#FFF7EB"
        />
        <path
          d="M125 84H158L150 138C147.8 152 137 162.5 123 165.2C134 156 138 142 140 128L144 84H125Z"
          fill="#EADCC8"
          fillOpacity="0.65"
        />

        {/* Coffee rim & crema */}
        <ellipse cx="106" cy="84" rx="52" ry="12" fill="#FFF7EB" stroke="#EADCC8" strokeWidth="2" />
        <ellipse cx="106" cy="84" rx="44" ry="8.5" fill="#5C3A2E" />
        {/* Latte art heart */}
        <path
          d="M106 89.5C106 89.5 96 84.5 96 79.8C96 77.5 98 76 100.3 76C102.3 76 104.2 77.2 106 79.2C107.8 77.2 109.7 76 111.7 76C114 76 116 77.5 116 79.8C116 84.5 106 89.5 106 89.5Z"
          fill="#FFF7EB"
          fillOpacity="0.92"
        />

        {/* Subtle monogram on cup */}
        <circle cx="106" cy="126" r="14" fill="#EADCC8" fillOpacity="0.55" />
        <text
          x="106"
          y="131"
          textAnchor="middle"
          fill="#5C3A2E"
          fontSize="13"
          fontWeight="700"
          fontFamily="Playfair Display, Georgia, serif"
        >
          O’B
        </text>
      </svg>
    </div>
  );
};
