import React from 'react';

export function HeroMusubiEmblem({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 120"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <rect x="18" y="24" width="144" height="72" rx="18" fill="#FFFDF6" stroke="#293B2B" strokeWidth="1.5" strokeOpacity="0.22" />
      {/* Bottom nori */}
      <rect x="36" y="76" width="108" height="7" rx="3.5" fill="#293B2B" />
      {/* Steamed egg */}
      <rect x="44" y="62" width="92" height="15" rx="5" fill="#EFC66C" stroke="#C59337" strokeWidth="1" />
      {/* Thin glossy glaze sheen */}
      <rect x="46" y="59" width="88" height="4" rx="2" fill="#AD603B" fillOpacity="0.88" />
      {/* Molded rice */}
      <rect x="42" y="42" width="96" height="18" rx="6" fill="#FAF5E8" stroke="#DED2BA" strokeWidth="1" />
      {/* Glazed Chicken Spam */}
      <rect x="45" y="30" width="90" height="13" rx="5" fill="#AD603B" stroke="#7A3C1E" strokeWidth="1" />
      {/* Center nori wrap */}
      <rect x="74" y="28" width="32" height="56" rx="4" fill="#293B2B" />
      <path d="M80 34 V78 M98 34 V78" stroke="#4F6E52" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function TwoPiecesPlateIllustration({ revealed = false }) {
  return (
    <svg
      viewBox="0 0 420 230"
      className="ms-plate-svg"
      role="img"
      aria-label="Two handmade Spam musubi resting on a ceramic plate beside three remaining seaweed sheets"
    >
      <defs>
        <radialGradient id="ceramicPlate" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="76%" stopColor="#F5EFE2" />
          <stop offset="100%" stopColor="#E1D5BE" />
        </radialGradient>
      </defs>

      {/* Ceramic plate */}
      <ellipse cx="198" cy="126" rx="164" ry="86" fill="url(#ceramicPlate)" stroke="#C8B99E" strokeWidth="2" />
      <ellipse cx="198" cy="126" rx="134" ry="66" fill="none" stroke="#DED3BE" strokeWidth="1.2" strokeDasharray="5 5" />

      {/* First musubi (for Mama) */}
      <g transform="translate(86, 78) rotate(-7)">
        <rect x="0" y="32" width="112" height="24" rx="8" fill="#EFC66C" stroke="#C59337" strokeWidth="1.2" />
        <rect x="2" y="29" width="108" height="4" rx="2" fill="#AD603B" />
        <rect x="-2" y="10" width="116" height="20" rx="7" fill="#FFFDF8" stroke="#DBD0BA" strokeWidth="1.2" />
        <rect x="2" y="-2" width="108" height="14" rx="6" fill="#AD603B" stroke="#7A3C1E" strokeWidth="1.2" />
        <rect x="38" y="-4" width="36" height="62" rx="4" fill="#293B2B" />
      </g>

      {/* Second musubi (for Papa) */}
      <g transform="translate(194, 96) rotate(6)">
        <rect x="0" y="32" width="112" height="24" rx="8" fill="#EFC66C" stroke="#C59337" strokeWidth="1.2" />
        <rect x="2" y="29" width="108" height="4" rx="2" fill="#AD603B" />
        <rect x="-2" y="10" width="116" height="20" rx="7" fill="#FFFDF8" stroke="#DBD0BA" strokeWidth="1.2" />
        <rect x="2" y="-2" width="108" height="14" rx="6" fill="#AD603B" stroke="#7A3C1E" strokeWidth="1.2" />
        <rect x="38" y="-4" width="36" height="62" rx="4" fill="#293B2B" />
      </g>

      {/* Seaweed sheets packet */}
      <g transform="translate(324, 62) rotate(8)">
        <rect x="0" y="0" width="64" height="84" rx="6" fill="#293B2B" stroke="#182419" strokeWidth="1.4" />
        <rect x="6" y="8" width="52" height="68" rx="3" fill="none" stroke="#4D6E51" strokeWidth="1" strokeDasharray="3 3" />
        <text x="32" y="42" textAnchor="middle" fill="#FAF5E8" fontSize="9.5" fontFamily="Georgia, serif" letterSpacing="1.2">NORI</text>
        <text x="32" y="55" textAnchor="middle" fill="#EFC66C" fontSize="8" fontFamily="sans-serif">3 LEFT</text>
      </g>

      {revealed && (
        <g transform="translate(26, 16)">
          <rect x="0" y="0" width="152" height="28" rx="14" fill="#293B2B" />
          <text x="76" y="18" textAnchor="middle" fill="#FAF5E8" fontSize="11" fontFamily="sans-serif" fontWeight="600">SAVED FOR MAMA &amp; PAPA</text>
        </g>
      )}
    </svg>
  );
}

export function FutureKitchenIllustration() {
  return (
    <svg
      viewBox="0 0 640 320"
      className="ms-future-svg"
      role="img"
      aria-label="Illustration of an imagined future sunlit kitchen with two aprons hanging side by side, a warm rice cooker, and freshly prepared musubi"
    >
      <defs>
        <linearGradient id="sunWindow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7DC" />
          <stop offset="100%" stopColor="#F5DC9B" />
        </linearGradient>
        <linearGradient id="counterWood" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D6B185" />
          <stop offset="50%" stopColor="#C79F70" />
          <stop offset="100%" stopColor="#B88E5F" />
        </linearGradient>
      </defs>

      {/* Warm kitchen wall */}
      <rect width="640" height="320" rx="18" fill="#F6EFE0" />

      {/* Morning window */}
      <g transform="translate(46, 30)">
        <rect x="0" y="0" width="180" height="148" rx="10" fill="url(#sunWindow)" stroke="#A7845B" strokeWidth="3" />
        <line x1="90" y1="0" x2="90" y2="148" stroke="#A7845B" strokeWidth="2.5" />
        <line x1="0" y1="74" x2="180" y2="74" stroke="#A7845B" strokeWidth="2.5" />
        <path d="M22 148 L220 220 L220 148 Z" fill="#FFFDF4" fillOpacity="0.32" />
      </g>

      {/* Hanging aprons side by side */}
      <g transform="translate(274, 38)">
        <line x1="-14" y1="8" x2="122" y2="8" stroke="#49372A" strokeWidth="3" strokeLinecap="round" />
        {/* Chico apron (nori green) */}
        <circle cx="24" cy="8" r="4" fill="#AD603B" />
        <path d="M12 16 H36 L44 48 V116 H4 V48 Z" rx="6" fill="#293B2B" />
        <rect x="12" y="72" width="24" height="22" rx="4" fill="#3B533E" />
        <text x="24" y="86" textAnchor="middle" fill="#FAF5E8" fontSize="7.5" fontFamily="sans-serif" fontWeight="700">CHICO</text>
        {/* Chica apron (terracotta) */}
        <circle cx="84" cy="8" r="4" fill="#AD603B" />
        <path d="M72 16 H96 L104 48 V116 H64 V48 Z" rx="6" fill="#BC6455" />
        <rect x="72" y="72" width="24" height="22" rx="4" fill="#A25042" />
        <text x="84" y="86" textAnchor="middle" fill="#FAF5E8" fontSize="7.5" fontFamily="sans-serif" fontWeight="700">CHICA</text>
      </g>

      {/* Shelf with pink musubi mold & jars */}
      <g transform="translate(432, 54)">
        <rect x="0" y="64" width="164" height="10" rx="4" fill="#9D764F" />
        {/* Pink musubi press */}
        <rect x="18" y="34" width="44" height="30" rx="6" fill="#F29CB8" stroke="#C96A8A" strokeWidth="1.5" />
        <rect x="34" y="24" width="12" height="12" rx="3" fill="#F7B7CC" />
        {/* Sauce jars */}
        <rect x="78" y="26" width="26" height="38" rx="5" fill="#7D3E21" />
        <rect x="81" y="20" width="20" height="7" rx="2" fill="#D4AF6A" />
        <rect x="114" y="32" width="26" height="32" rx="5" fill="#C94B38" />
        <rect x="117" y="26" width="20" height="7" rx="2" fill="#EFE4CC" />
      </g>

      {/* Shared wooden kitchen counter */}
      <rect x="0" y="216" width="640" height="104" fill="url(#counterWood)" />
      <line x1="0" y1="216" x2="640" y2="216" stroke="#8C6740" strokeWidth="2.5" />

      {/* Warm steaming rice cooker */}
      <g transform="translate(88, 162)">
        <rect x="0" y="16" width="84" height="58" rx="14" fill="#FFFDF8" stroke="#C9BCA4" strokeWidth="2" />
        <rect x="8" y="10" width="68" height="12" rx="6" fill="#D8CEBC" />
        <rect x="30" y="4" width="24" height="8" rx="4" fill="#49372A" />
        <circle cx="42" cy="48" r="5" fill="#BC6455" />
        {/* Gentle steam wisps */}
        <path d="M30 -4 Q24 -14 32 -24 M46 -6 Q52 -16 44 -26" stroke="#C4B69D" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>

      {/* Shared wooden board with musubi made together */}
      <g transform="translate(248, 198)">
        <rect x="0" y="22" width="208" height="36" rx="10" fill="#A67C52" stroke="#7E5B37" strokeWidth="1.5" />
        {/* Musubi 1 */}
        <g transform="translate(24, 0)">
          <rect x="0" y="24" width="68" height="12" rx="4" fill="#EFC66C" />
          <rect x="1" y="22" width="66" height="3" rx="1.5" fill="#AD603B" />
          <rect x="-1" y="10" width="70" height="13" rx="4" fill="#FFFDF8" />
          <rect x="1" y="2" width="66" height="9" rx="4" fill="#AD603B" />
          <rect x="23" y="1" width="22" height="36" rx="2.5" fill="#293B2B" />
        </g>
        {/* Musubi 2 */}
        <g transform="translate(114, 0)">
          <rect x="0" y="24" width="68" height="12" rx="4" fill="#EFC66C" />
          <rect x="1" y="22" width="66" height="3" rx="1.5" fill="#AD603B" />
          <rect x="-1" y="10" width="70" height="13" rx="4" fill="#FFFDF8" />
          <rect x="1" y="2" width="66" height="9" rx="4" fill="#AD603B" />
          <rect x="23" y="1" width="22" height="36" rx="2.5" fill="#293B2B" />
        </g>
      </g>

      {/* Two warm cups */}
      <g transform="translate(496, 186)">
        <rect x="0" y="12" width="26" height="24" rx="5" fill="#FAF5E8" stroke="#B69F7D" strokeWidth="1.5" />
        <rect x="40" y="12" width="26" height="24" rx="5" fill="#EFC66C" stroke="#B69F7D" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
