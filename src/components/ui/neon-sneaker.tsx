type NeonSneakerProps = {
  className?: string;
  glow?: "cyan" | "pink" | "mixed";
};

export function NeonSneaker({ className = "h-24 w-24", glow = "mixed" }: NeonSneakerProps) {
  const strokeCyan = glow === "pink" ? "#ff00ff" : "#00ffff";
  const strokePink = glow === "cyan" ? "#00ffff" : "#ff00ff";

  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <filter id="glow-cyan">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glow-pink">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Sole */}
      <path
        d="M10 58 Q30 65 60 63 Q90 61 110 55 L108 62 Q85 70 60 70 Q35 70 12 62 Z"
        stroke={strokePink}
        strokeWidth="1.5"
        fill="rgba(255,0,255,0.05)"
        filter="url(#glow-pink)"
      />
      {/* Midsole */}
      <path
        d="M12 50 Q35 56 60 54 Q85 52 108 46 L110 55 Q90 61 60 63 Q30 65 10 58 Z"
        stroke={strokeCyan}
        strokeWidth="1.5"
        fill="rgba(0,255,255,0.05)"
        filter="url(#glow-cyan)"
      />
      {/* Upper */}
      <path
        d="M15 48 Q20 20 45 15 Q60 12 75 18 Q95 25 105 46"
        stroke={strokeCyan}
        strokeWidth="2"
        fill="rgba(0,255,255,0.03)"
        filter="url(#glow-cyan)"
      />
      {/* Toe cap */}
      <path
        d="M15 48 Q12 42 18 38 Q28 32 40 35"
        stroke={strokePink}
        strokeWidth="1.5"
        filter="url(#glow-pink)"
      />
      {/* Swoosh / stripe */}
      <path
        d="M30 42 Q55 38 80 44 Q70 50 45 52 Q30 50 25 46"
        stroke={strokePink}
        strokeWidth="2"
        fill="rgba(255,0,255,0.08)"
        filter="url(#glow-pink)"
      />
      {/* Ankle collar */}
      <path
        d="M75 18 Q82 10 90 15 Q95 22 92 30"
        stroke={strokeCyan}
        strokeWidth="1.5"
        filter="url(#glow-cyan)"
      />
      {/* Lace holes */}
      {[38, 46, 54, 62].map((y) => (
        <circle key={y} cx="68" cy={y} r="2" fill={strokeCyan} filter="url(#glow-cyan)" />
      ))}
      {/* Laces */}
      <path
        d="M66 38 L70 42 M70 38 L66 42 M66 46 L70 50 M70 46 L66 50"
        stroke={strokeCyan}
        strokeWidth="1"
        filter="url(#glow-cyan)"
      />
    </svg>
  );
}

export function NeonJacket({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 100" fill="none" aria-hidden>
      <path
        d="M40 10 L20 25 L15 90 L35 90 L38 55 L42 55 L45 90 L65 90 L60 25 Z"
        stroke="#00ffff"
        strokeWidth="1.5"
        fill="rgba(0,255,255,0.05)"
        style={{ filter: "drop-shadow(0 0 4px #00ffff)" }}
      />
      <path
        d="M40 10 L30 25 L40 40 L50 25 Z"
        stroke="#ff00ff"
        strokeWidth="1.5"
        fill="rgba(255,0,255,0.08)"
        style={{ filter: "drop-shadow(0 0 4px #ff00ff)" }}
      />
      <line x1="40" y1="40" x2="40" y2="88" stroke="#00ffff" strokeWidth="1" />
    </svg>
  );
}
