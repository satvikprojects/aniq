import React, { useState } from 'react';
import { cn } from '../../lib/utils';

interface TiltIconProps {
  children: React.ReactNode;
  className?: string;
  size?: number;
  animate?: boolean;
  delaySeconds?: number;
}

/**
 * Lightweight hardware-accelerated 3D tilt wrapper for bespoke metallic salon icons.
 * Uses only transform: perspective/rotateX/rotateY (60fps, zero WebGL overhead).
 */
function MetallicTiltFrame({
  children,
  className,
  size = 56,
  animate = false,
  delaySeconds = 0,
}: TiltIconProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 16, ry: x * 16 });
  };

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl transition-transform duration-200 ease-out will-change-transform',
        animate && 'icon3d-float icon3d-sheen',
        size <= 36 && 'rounded-xl',
        className
      )}
      style={{
        width: size,
        height: size,
        animationDelay: animate ? `${delaySeconds}s` : undefined,
        transform:
          tilt.rx !== 0 || tilt.ry !== 0
            ? `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            : undefined,
        boxShadow: '0 14px 26px -14px rgba(10, 53, 48, 0.36), inset 0 1px 0 rgba(245, 224, 168, 0.55)',
      }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      {children}
    </div>
  );
}

function BrassDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-brass`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F4E1AF" />
        <stop offset="48%" stopColor="#C79740" />
        <stop offset="100%" stopColor="#7C5618" />
      </linearGradient>
      <linearGradient id={`${id}-emerald`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1B6D63" />
        <stop offset="100%" stopColor="#082D29" />
      </linearGradient>
      <linearGradient id={`${id}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FAF8F4" />
        <stop offset="55%" stopColor="#C6C9C7" />
        <stop offset="100%" stopColor="#6D7472" />
      </linearGradient>
      <filter id={`${id}-drop`} x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="1.8" floodColor="#082724" floodOpacity="0.45" />
      </filter>
    </defs>
  );
}

export function Scissors3DIcon({
  size = 56,
  className,
  animate = false,
  delaySeconds = 0,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
  delaySeconds?: number;
}) {
  return (
    <MetallicTiltFrame
      size={size}
      animate={animate}
      delaySeconds={delaySeconds}
      className={cn('bg-gradient-to-br from-[#145850] to-[#082B27] border border-[#DFC07D]/30', className)}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <BrassDefs id="sc3d" />
        <g filter="url(#sc3d-drop)">
          {/* Right blade back */}
          <path d="M22 18 L48 52 L44 54 L19 22 Z" fill="url(#sc3d-steel)" opacity="0.92" />
          {/* Left blade brass */}
          <path d="M42 18 L16 52 L20 54 L45 22 Z" fill="url(#sc3d-brass)" />
          {/* Finger rings */}
          <circle cx="19" cy="15" r="7" fill="none" stroke="url(#sc3d-brass)" strokeWidth="4" />
          <circle cx="45" cy="15" r="7" fill="none" stroke="url(#sc3d-brass)" strokeWidth="4" />
          {/* Center pivot screw */}
          <circle cx="32" cy="31" r="3.4" fill="#F4E1AF" stroke="#6E4A12" strokeWidth="1" />
        </g>
      </svg>
    </MetallicTiltFrame>
  );
}

export function ArchLotus3DIcon({
  size = 56,
  className,
  animate = false,
  delaySeconds = 0,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
  delaySeconds?: number;
}) {
  return (
    <MetallicTiltFrame
      size={size}
      animate={animate}
      delaySeconds={delaySeconds}
      className={cn('bg-gradient-to-br from-[#165A51] to-[#0A312D] border border-[#DFC07D]/30', className)}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <BrassDefs id="al3d" />
        <g filter="url(#al3d-drop)">
          {/* Arch mirror frame */}
          <path d="M16 52 V28 C16 17 23 10 32 10 C41 10 48 17 48 28 V52 Z" fill="none" stroke="url(#al3d-brass)" strokeWidth="3.5" />
          <path d="M21 48 V29 C21 21 26 15 32 15 C38 15 43 21 43 29 V48 Z" fill="url(#al3d-emerald)" opacity="0.7" />
          {/* Minimal lotus petals */}
          <path d="M32 23 C36 29 36 37 32 42 C28 37 28 29 32 23 Z" fill="url(#al3d-brass)" />
          <path d="M32 41 C25 39 22 33 23 27 C27 30 30 34 32 41 Z" fill="url(#al3d-steel)" opacity="0.9" />
          <path d="M32 41 C39 39 42 33 41 27 C37 30 34 34 32 41 Z" fill="url(#al3d-steel)" opacity="0.9" />
          <line x1="12" y1="52" x2="52" y2="52" stroke="url(#al3d-brass)" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </MetallicTiltFrame>
  );
}

export function SpaDrop3DIcon({
  size = 56,
  className,
  animate = false,
  delaySeconds = 0,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
  delaySeconds?: number;
}) {
  return (
    <MetallicTiltFrame
      size={size}
      animate={animate}
      delaySeconds={delaySeconds}
      className={cn('bg-gradient-to-br from-[#165A51] to-[#0A312D] border border-[#DFC07D]/30', className)}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <BrassDefs id="sp3d" />
        <g filter="url(#sp3d-drop)">
          {/* Basalt stone base */}
          <ellipse cx="32" cy="48" rx="19" ry="6.5" fill="url(#sp3d-emerald)" stroke="url(#sp3d-brass)" strokeWidth="1.8" />
          {/* Metallic oil drop */}
          <path d="M32 10 C32 10 47 28 47 37 C47 45 40 49 32 49 C24 49 17 45 17 37 C17 28 32 10 32 10 Z" fill="url(#sp3d-brass)" />
          {/* Specular gleam */}
          <path d="M26 30 C23.5 34 24 39 27 42" fill="none" stroke="#FFF6DF" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
        </g>
      </svg>
    </MetallicTiltFrame>
  );
}

export function TattooPen3DIcon({
  size = 56,
  className,
  animate = false,
  delaySeconds = 0,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
  delaySeconds?: number;
}) {
  return (
    <MetallicTiltFrame
      size={size}
      animate={animate}
      delaySeconds={delaySeconds}
      className={cn('bg-gradient-to-br from-[#292C2C] to-[#111313] border border-[#DFC07D]/35', className)}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <BrassDefs id="tt3d" />
        <g filter="url(#tt3d-drop)" transform="rotate(-40 32 32)">
          <rect x="25" y="10" width="14" height="24" rx="4" fill="url(#tt3d-steel)" />
          <rect x="24" y="30" width="16" height="8" rx="2" fill="url(#tt3d-brass)" />
          <path d="M27 38 L37 38 L33.5 49 L30.5 49 Z" fill="url(#tt3d-brass)" />
          <line x1="32" y1="49" x2="32" y2="57" stroke="#F4E1AF" strokeWidth="2" strokeLinecap="round" />
          {/* Tiny ink drop */}
          <circle cx="32" cy="59" r="2.2" fill="#DFC07D" />
        </g>
      </svg>
    </MetallicTiltFrame>
  );
}

export function CrownPass3DIcon({
  size = 56,
  className,
  animate = false,
  delaySeconds = 0,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
  delaySeconds?: number;
}) {
  return (
    <MetallicTiltFrame
      size={size}
      animate={animate}
      delaySeconds={delaySeconds}
      className={cn('bg-gradient-to-br from-[#165A51] to-[#082B27] border border-[#DFC07D]/35', className)}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <BrassDefs id="cp3d" />
        <g filter="url(#cp3d-drop)">
          <rect x="8" y="17" width="48" height="30" rx="6" fill="url(#cp3d-brass)" />
          <rect x="11" y="20" width="42" height="24" rx="4" fill="url(#cp3d-emerald)" opacity="0.22" />
          {/* Minimal 3-point crown emblem */}
          <path d="M21 38 L23 26 L32 32 L41 26 L43 38 Z" fill="#FFF4D8" />
          <rect x="21" y="39" width="22" height="2.4" rx="1" fill="#FFF4D8" />
        </g>
      </svg>
    </MetallicTiltFrame>
  );
}
