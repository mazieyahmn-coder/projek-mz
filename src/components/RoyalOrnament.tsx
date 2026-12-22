import React from 'react';

interface RoyalOrnamentProps {
  className?: string;
  strokeColor?: string;
  size?: number;
}

/**
 * Geometric 12-petal interlocking rosette inspired directly by the emblem
 * printed beside every chapter title in Prof. Asmah Haji Omar's Bahasa Diraja.
 */
export const RoyalOrnament: React.FC<RoyalOrnamentProps> = ({
  className = '',
  strokeColor = '#A87B22',
  size = 64,
}) => {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="52" stroke={strokeColor} strokeWidth="0.9" opacity="0.45" />
      <circle cx="60" cy="60" r="46" stroke={strokeColor} strokeWidth="1.2" opacity="0.85" />
      {petals.map((angle) => (
        <g key={angle} transform={`rotate(${angle} 60 60)`}>
          <path
            d="M60 14 L73 36 L60 58 L47 36 Z"
            stroke={strokeColor}
            strokeWidth="1.05"
            strokeLinejoin="round"
            opacity="0.85"
          />
        </g>
      ))}
      <circle cx="60" cy="60" r="10" stroke={strokeColor} strokeWidth="1.2" fill="none" />
      <circle cx="60" cy="60" r="3" fill={strokeColor} opacity="0.7" />
    </svg>
  );
};
