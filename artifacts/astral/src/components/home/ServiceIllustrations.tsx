/** Inline SVG illustrations for the 3 homepage service cards. */

export function LaptopRepairIllustration() {
  return (
    <svg viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Desk surface */}
      <rect x="20" y="160" width="240" height="6" rx="3" fill="#e2e8f0" />

      {/* Laptop base */}
      <rect x="55" y="148" width="170" height="12" rx="4" fill="#64748b" />
      <rect x="120" y="154" width="40" height="4" rx="2" fill="#94a3b8" />

      {/* Laptop screen bezel */}
      <rect x="65" y="42" width="150" height="110" rx="8" fill="#1e293b" />
      {/* Screen */}
      <rect x="73" y="50" width="134" height="90" rx="4" fill="#0f172a" />

      {/* Screen content - code lines */}
      <rect x="82" y="60" width="50" height="4" rx="2" fill="#38bdf8" opacity="0.9" />
      <rect x="82" y="70" width="80" height="4" rx="2" fill="#a78bfa" opacity="0.7" />
      <rect x="92" y="80" width="60" height="4" rx="2" fill="#34d399" opacity="0.8" />
      <rect x="92" y="90" width="45" height="4" rx="2" fill="#fbbf24" opacity="0.7" />
      <rect x="82" y="100" width="70" height="4" rx="2" fill="#38bdf8" opacity="0.6" />
      <rect x="92" y="110" width="55" height="4" rx="2" fill="#f472b6" opacity="0.7" />
      <rect x="82" y="120" width="35" height="4" rx="2" fill="#a78bfa" opacity="0.5" />

      {/* Checkmark on screen */}
      <circle cx="180" cy="90" r="16" fill="#22c55e" opacity="0.15" />
      <path d="M172 90 L177 95 L188 84" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Wrench tool */}
      <g transform="translate(200, 55) rotate(25)">
        <rect x="0" y="12" width="6" height="30" rx="2" fill="#f59e0b" />
        <circle cx="3" cy="10" r="10" fill="none" stroke="#f59e0b" strokeWidth="4" />
        <rect x="-1" y="0" width="8" height="10" fill="#fef3c7" />
      </g>

      {/* Screwdriver */}
      <g transform="translate(32, 70) rotate(-15)">
        <rect x="4" y="0" width="5" height="40" rx="2" fill="#94a3b8" />
        <rect x="2" y="38" width="9" height="16" rx="3" fill="#f59e0b" />
        <rect x="5" y="-6" width="3" height="8" rx="1" fill="#cbd5e1" />
      </g>

      {/* Gear icon */}
      <g transform="translate(225, 130)">
        <circle cx="0" cy="0" r="10" fill="none" stroke="#94a3b8" strokeWidth="3" />
        <circle cx="0" cy="0" r="4" fill="#94a3b8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <rect
            key={angle}
            x="-2"
            y="-14"
            width="4"
            height="6"
            rx="1"
            fill="#94a3b8"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    </svg>
  );
}

export function SmartphoneRepairIllustration() {
  return (
    <svg viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Phone body */}
      <rect x="95" y="16" width="90" height="168" rx="14" fill="#1e293b" />
      {/* Phone screen */}
      <rect x="101" y="30" width="78" height="140" rx="6" fill="#0f172a" />

      {/* Screen UI elements */}
      {/* Status bar */}
      <rect x="108" y="36" width="20" height="3" rx="1.5" fill="#64748b" />
      <rect x="155" y="36" width="16" height="3" rx="1.5" fill="#64748b" />

      {/* App grid icons */}
      <rect x="112" y="55" width="16" height="16" rx="4" fill="#3b82f6" opacity="0.8" />
      <rect x="133" y="55" width="16" height="16" rx="4" fill="#22c55e" opacity="0.8" />
      <rect x="154" y="55" width="16" height="16" rx="4" fill="#f59e0b" opacity="0.8" />

      <rect x="112" y="78" width="16" height="16" rx="4" fill="#ef4444" opacity="0.8" />
      <rect x="133" y="78" width="16" height="16" rx="4" fill="#8b5cf6" opacity="0.8" />
      <rect x="154" y="78" width="16" height="16" rx="4" fill="#06b6d4" opacity="0.8" />

      <rect x="112" y="101" width="16" height="16" rx="4" fill="#ec4899" opacity="0.8" />
      <rect x="133" y="101" width="16" height="16" rx="4" fill="#14b8a6" opacity="0.8" />
      <rect x="154" y="101" width="16" height="16" rx="4" fill="#f97316" opacity="0.8" />

      {/* Bottom nav bar on phone */}
      <rect x="108" y="145" width="64" height="4" rx="2" fill="#334155" />
      <rect x="125" y="155" width="30" height="4" rx="2" fill="#475569" />

      {/* Home indicator */}
      <rect x="125" y="172" width="30" height="3" rx="1.5" fill="#475569" />

      {/* Camera notch */}
      <circle cx="140" cy="23" r="3" fill="#334155" />

      {/* Cracked screen effect */}
      <path d="M130 45 L145 80 L125 100 L150 130" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" strokeDasharray="3 2" />
      <path d="M145 80 L165 95" stroke="#ef4444" strokeWidth="1" strokeLinecap="round" opacity="0.4" strokeDasharray="2 2" />

      {/* Repair shield badge */}
      <g transform="translate(195, 40)">
        <path d="M0 6 L18 0 L36 6 L36 22 C36 32 18 40 18 40 C18 40 0 32 0 22 Z" fill="#3b82f6" opacity="0.15" />
        <path d="M4 8 L18 3 L32 8 L32 21 C32 29 18 36 18 36 C18 36 4 29 4 21 Z" fill="none" stroke="#3b82f6" strokeWidth="2" />
        <path d="M12 20 L16 24 L26 14" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Screwdriver left */}
      <g transform="translate(42, 50) rotate(-20)">
        <rect x="3" y="0" width="4" height="50" rx="2" fill="#94a3b8" />
        <rect x="1" y="48" width="8" height="20" rx="3" fill="#3b82f6" />
        <polygon points="3,0 7,0 5,-8" fill="#cbd5e1" />
      </g>

      {/* Battery icon */}
      <g transform="translate(210, 120)">
        <rect x="0" y="4" width="28" height="16" rx="3" fill="none" stroke="#94a3b8" strokeWidth="2" />
        <rect x="28" y="8" width="4" height="8" rx="1" fill="#94a3b8" />
        <rect x="4" y="8" width="10" height="8" rx="1" fill="#22c55e" opacity="0.7" />
      </g>

      {/* Small components */}
      <circle cx="55" cy="150" r="6" fill="#f59e0b" opacity="0.3" />
      <circle cx="55" cy="150" r="3" fill="#f59e0b" opacity="0.6" />
      <rect x="220" y="155" width="14" height="8" rx="2" fill="#64748b" opacity="0.4" />
      <rect x="222" y="157" width="10" height="4" rx="1" fill="#94a3b8" opacity="0.5" />
    </svg>
  );
}

export function WebAppDevIllustration() {
  return (
    <svg viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Browser window */}
      <rect x="30" y="20" width="220" height="150" rx="10" fill="#1e293b" />
      {/* Title bar */}
      <rect x="30" y="20" width="220" height="28" rx="10" fill="#334155" />
      <rect x="30" y="38" width="220" height="10" fill="#334155" />
      {/* Traffic lights */}
      <circle cx="46" cy="34" r="5" fill="#ef4444" opacity="0.8" />
      <circle cx="62" cy="34" r="5" fill="#fbbf24" opacity="0.8" />
      <circle cx="78" cy="34" r="5" fill="#22c55e" opacity="0.8" />
      {/* URL bar */}
      <rect x="94" y="28" width="140" height="12" rx="6" fill="#1e293b" />
      <rect x="100" y="32" width="60" height="4" rx="2" fill="#64748b" />

      {/* Page content area */}
      <rect x="36" y="50" width="208" height="114" fill="#0f172a" />

      {/* Sidebar */}
      <rect x="36" y="50" width="50" height="114" fill="#1e293b" />
      <rect x="42" y="58" width="38" height="5" rx="2" fill="#3b82f6" opacity="0.6" />
      <rect x="42" y="68" width="30" height="4" rx="2" fill="#64748b" opacity="0.5" />
      <rect x="42" y="78" width="34" height="4" rx="2" fill="#64748b" opacity="0.5" />
      <rect x="42" y="88" width="28" height="4" rx="2" fill="#64748b" opacity="0.5" />
      <rect x="42" y="98" width="32" height="4" rx="2" fill="#64748b" opacity="0.5" />
      <rect x="42" y="112" width="38" height="5" rx="2" fill="#22c55e" opacity="0.4" />
      <rect x="42" y="122" width="26" height="4" rx="2" fill="#64748b" opacity="0.5" />

      {/* Main content — dashboard cards */}
      <rect x="92" y="56" width="66" height="36" rx="4" fill="#1e293b" />
      <rect x="98" y="62" width="24" height="4" rx="2" fill="#94a3b8" />
      <rect x="98" y="72" width="40" height="8" rx="2" fill="#3b82f6" opacity="0.3" />
      <text x="100" y="79" fill="#3b82f6" fontSize="7" fontWeight="bold" fontFamily="system-ui">1,240</text>

      <rect x="164" y="56" width="66" height="36" rx="4" fill="#1e293b" />
      <rect x="170" y="62" width="24" height="4" rx="2" fill="#94a3b8" />
      <rect x="170" y="72" width="40" height="8" rx="2" fill="#22c55e" opacity="0.3" />
      <text x="172" y="79" fill="#22c55e" fontSize="7" fontWeight="bold" fontFamily="system-ui">$8.5K</text>

      {/* Chart area */}
      <rect x="92" y="98" width="138" height="60" rx="4" fill="#1e293b" />
      {/* Bar chart */}
      <rect x="104" y="134" width="10" height="16" rx="2" fill="#3b82f6" opacity="0.6" />
      <rect x="120" y="124" width="10" height="26" rx="2" fill="#3b82f6" opacity="0.7" />
      <rect x="136" y="118" width="10" height="32" rx="2" fill="#3b82f6" opacity="0.8" />
      <rect x="152" y="128" width="10" height="22" rx="2" fill="#3b82f6" opacity="0.6" />
      <rect x="168" y="112" width="10" height="38" rx="2" fill="#3b82f6" opacity="0.9" />
      <rect x="184" y="120" width="10" height="30" rx="2" fill="#22c55e" opacity="0.8" />
      <rect x="200" y="108" width="10" height="42" rx="2" fill="#22c55e" opacity="0.9" />
      {/* Chart label */}
      <rect x="100" y="104" width="30" height="4" rx="2" fill="#64748b" opacity="0.6" />

      {/* Code brackets floating */}
      <text x="18" y="185" fill="#8b5cf6" fontSize="18" fontWeight="bold" fontFamily="monospace" opacity="0.3">&lt;/&gt;</text>

      {/* Mobile phone preview */}
      <g transform="translate(218, 85)">
        <rect x="0" y="0" width="38" height="70" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        <rect x="4" y="8" width="30" height="50" rx="3" fill="#0f172a" />
        {/* Mobile content */}
        <rect x="7" y="12" width="24" height="4" rx="1" fill="#3b82f6" opacity="0.5" />
        <rect x="7" y="20" width="18" height="3" rx="1" fill="#64748b" opacity="0.4" />
        <rect x="7" y="27" width="24" height="12" rx="2" fill="#1e293b" />
        <rect x="7" y="43" width="24" height="12" rx="2" fill="#1e293b" />
        {/* Home indicator */}
        <rect x="12" y="61" width="14" height="3" rx="1.5" fill="#475569" />
      </g>

      {/* Floating elements */}
      <circle cx="22" cy="30" r="8" fill="#f59e0b" opacity="0.12" />
      <circle cx="22" cy="30" r="4" fill="#f59e0b" opacity="0.25" />
    </svg>
  );
}
