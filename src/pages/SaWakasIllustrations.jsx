import React from 'react';

/* Bespoke razor-thin engraved UI icons (zero generic emojis in UI chrome) */
export function KeyIcon({ className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="10" r="3.5" />
      <line x1="10" y1="10" x2="18" y2="10" />
      <line x1="14.5" y1="10" x2="14.5" y2="13.2" />
      <line x1="17" y1="10" x2="17" y2="12.4" />
    </svg>
  );
}

export function CupIcon({ className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7.5 H13.5 L12.5 14 C12.2 15.2, 5.3 15.2, 5 14 Z" />
      <path d="M13.5 9 C16 9, 16 12.5, 13.2 12.5" />
      <line x1="3" y1="16.5" x2="14.5" y2="16.5" />
      <path d="M7.5 5 C7.2 3.8, 8.2 3.2, 8 2" />
      <path d="M10.5 5 C10.2 3.8, 11.2 3.2, 11 2" />
    </svg>
  );
}

export function FlipIcon({ className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15.5 8.5 A6 6 0 0 0 5 6.5" />
      <polyline points="4.5,3.5 4.8,6.8 8.2,6.4" />
      <path d="M4.5 11.5 A6 6 0 0 0 15 13.5" />
      <polyline points="15.5,16.5 15.2,13.2 11.8,13.6" />
    </svg>
  );
}

export function ExpandIcon({ className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="12.5,4 16,4 16,7.5" />
      <line x1="11.5" y1="8.5" x2="16" y2="4" />
      <polyline points="7.5,16 4,16 4,12.5" />
      <line x1="8.5" y1="11.5" x2="4" y2="16" />
    </svg>
  );
}

export function SoundIcon({ muted, className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="4,8 7.5,8 11.5,4.5 11.5,15.5 7.5,12 4,12" />
      {muted ? (
        <>
          <line x1="14.5" y1="8" x2="18" y2="12" />
          <line x1="18" y1="8" x2="14.5" y2="12" />
        </>
      ) : (
        <>
          <path d="M14.2 7.5 C15.4 8.8, 15.4 11.2, 14.2 12.5" />
          <path d="M16.2 5.5 C18.2 7.8, 18.2 12.2, 16.2 14.5" />
        </>
      )}
    </svg>
  );
}

export function IndexIcon({ className = 'sw-ui-icon' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <line x1="4" y1="5.5" x2="16" y2="5.5" />
      <line x1="4" y1="10" x2="16" y2="10" />
      <line x1="4" y1="14.5" x2="12" y2="14.5" />
    </svg>
  );
}

export function PrologueIllustration() {
  return (
    <div className="sw-prologue-panels" aria-label="DALAWANG MUNTING GUHIT: TUMINGIN SA LIKOD AT NAKITA ANG YERO, TAPOS TUMINGIN SA HARAP">
      <figure className="sw-panel">
        <svg viewBox="0 0 240 160" className="sw-svg" role="img" aria-label="TUMINGIN SA LIKOD: YERO LANG ANG NAKITA">
          <rect x="6" y="6" width="228" height="148" fill="#FAF5EA" stroke="#CBBCA2" strokeWidth="1" />
          <rect x="12" y="12" width="216" height="136" fill="none" stroke="#E0D5C0" strokeWidth="0.7" />
          <g stroke="#8E8778" strokeWidth="1.2" fill="none">
            <rect x="38" y="44" width="164" height="74" fill="#EEE7D9" />
            <line x1="54" y1="44" x2="54" y2="118" />
            <line x1="70" y1="44" x2="70" y2="118" />
            <line x1="86" y1="44" x2="86" y2="118" />
            <line x1="102" y1="44" x2="102" y2="118" />
            <line x1="118" y1="44" x2="118" y2="118" />
            <line x1="134" y1="44" x2="134" y2="118" />
            <line x1="150" y1="44" x2="150" y2="118" />
            <line x1="166" y1="44" x2="166" y2="118" />
            <line x1="182" y1="44" x2="182" y2="118" />
          </g>
          <g stroke="#68735C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="146" y1="26" x2="94" y2="26" />
            <polyline points="101,20 94,26 101,32" />
          </g>
          <text x="120" y="138" textAnchor="middle" fill="#6E695E" fontSize="9" letterSpacing="2" fontFamily="DM Sans, sans-serif">
            SA LIKOD · YERO LANG
          </text>
        </svg>
      </figure>

      <figure className="sw-panel">
        <svg viewBox="0 0 240 160" className="sw-svg" role="img" aria-label="TUMINGIN SA HARAP: NASA HARAP NA KITA">
          <rect x="6" y="6" width="228" height="148" fill="#FAF5EA" stroke="#CBBCA2" strokeWidth="1" />
          <rect x="12" y="12" width="216" height="136" fill="none" stroke="#E0D5C0" strokeWidth="0.7" />
          <circle cx="120" cy="80" r="36" fill="#AD895A" opacity="0.14" />
          <circle cx="120" cy="80" r="22" fill="#AD895A" opacity="0.2" />
          <path d="M54 110 C82 96, 100 88, 120 80 C140 88, 158 96, 186 110" fill="none" stroke="#68735C" strokeWidth="1.3" strokeDasharray="3 3" />
          <circle cx="120" cy="80" r="4" fill="#AD895A" />
          <g stroke="#AD895A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="94" y1="26" x2="146" y2="26" />
            <polyline points="139,20 146,26 139,32" />
          </g>
          <text x="120" y="138" textAnchor="middle" fill="#68735C" fontSize="9" letterSpacing="2" fontFamily="DM Sans, sans-serif">
            SA HARAP · NASA HARAP NA KITA
          </text>
        </svg>
      </figure>
    </div>
  );
}

/* Fine-art editorial etchings for historical letters & offline photo fallbacks */
export function LetterIllustration({ visualKey }) {
  switch (visualKey) {
    case 'farm-sanctuary':
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="MUNTING BAHAY SA PROBINSYA, MGA PUNO AT HARDIN SA MALAYO SA SIYUDAD">
            <defs>
              <linearGradient id="farmSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5EBDA" />
                <stop offset="100%" stopColor="#FAF5EA" />
              </linearGradient>
            </defs>
            <rect width="420" height="230" fill="url(#farmSky)" />
            {/* Morning sun */}
            <circle cx="326" cy="56" r="28" fill="#AD895A" opacity="0.16" />
            <circle cx="326" cy="56" r="15" fill="#AD895A" opacity="0.26" />
            {/* Rolling hills */}
            <path d="M0 166 Q105 120 220 154 T420 142 L420 230 L0 230 Z" fill="#DDE2D3" />
            <path d="M0 184 Q150 146 285 178 T420 168 L420 230 L0 230 Z" fill="#C9D2BC" />
            {/* Small farmhouse */}
            <g transform="translate(152, 102)" stroke="#534A3E" strokeWidth="1.4" fill="#FAF5EA">
              <polygon points="0,34 56,2 112,34" fill="#C59D6C" stroke="#7E5D36" />
              <rect x="12" y="34" width="88" height="46" />
              <rect x="46" y="50" width="20" height="30" fill="#8C6D46" />
              <rect x="22" y="44" width="16" height="16" fill="#E6D8BE" />
              <rect x="74" y="44" width="16" height="16" fill="#E6D8BE" />
            </g>
            {/* Trees & garden rows */}
            <g fill="#68735C" opacity="0.88">
              <circle cx="94" cy="128" r="22" />
              <circle cx="114" cy="136" r="16" />
              <rect x="92" y="146" width="4" height="24" fill="#6E5A44" />
              <circle cx="314" cy="122" r="24" />
              <circle cx="336" cy="134" r="17" />
              <rect x="313" y="144" width="4" height="26" fill="#6E5A44" />
            </g>
            <g stroke="#68735C" strokeWidth="1" opacity="0.45">
              <path d="M52 204 Q140 192 220 206" fill="none" />
              <path d="M84 216 Q170 204 265 218" fill="none" />
            </g>
          </svg>
        </div>
      );

    case 'open-doorway':
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="BUKAS NA PINTO AT DALAWANG PARES NG TSINELAS SA TAHANAN">
            <rect width="420" height="230" fill="#F7F1E4" />
            {/* Warm welcoming light pouring through open doorway */}
            <polygon points="158,32 262,32 320,210 100,210" fill="#AD895A" opacity="0.13" />
            {/* Door frame */}
            <rect x="156" y="28" width="108" height="156" fill="#EFE6D5" stroke="#8C7355" strokeWidth="1.6" />
            {/* Open wooden door */}
            <polygon points="156,28 214,42 214,172 156,184" fill="#D5C2A3" stroke="#7E6445" strokeWidth="1.4" />
            <circle cx="204" cy="110" r="3" fill="#7E6445" />
            {/* Floor line */}
            <line x1="40" y1="184" x2="380" y2="184" stroke="#C9BFA9" strokeWidth="1.2" />
            {/* Two pairs of shoes neatly side by side */}
            <g transform="translate(150, 188)" fill="#68735C" stroke="#454F3B" strokeWidth="1.1">
              <ellipse cx="18" cy="10" rx="14" ry="5.5" />
              <ellipse cx="38" cy="12" rx="14" ry="5.5" />
            </g>
            <g transform="translate(216, 190)" fill="#AD895A" stroke="#7A5D36" strokeWidth="1.1">
              <ellipse cx="16" cy="9" rx="12" ry="5" />
              <ellipse cx="34" cy="11" rx="12" ry="5" />
            </g>
            {/* Potted olive sprig by door */}
            <g transform="translate(284, 126)">
              <path d="M8 34 L34 34 L30 58 L12 58 Z" fill="#C48F65" stroke="#8C603D" strokeWidth="1.2" />
              <path d="M21 34 C20 18, 21 8, 21 0" stroke="#536047" strokeWidth="1.5" fill="none" />
              <path d="M21 22 C10 18, 6 12, 6 6 C14 8, 18 14, 21 20" fill="#68735C" />
              <path d="M21 16 C32 12, 36 6, 36 0 C28 2, 24 8, 21 14" fill="#7D8C6E" />
            </g>
          </svg>
        </div>
      );

    case 'two-bibles':
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="DALAWANG BIBLIYA NA MAGKATABI SA TAHIMIK NA LIWANAG">
            <rect width="420" height="230" fill="#F8F3E8" />
            <circle cx="210" cy="92" r="76" fill="#AD895A" opacity="0.1" />
            {/* Left linen Bible */}
            <g transform="translate(88, 56) rotate(-3)">
              <rect x="0" y="0" width="104" height="132" rx="3" fill="#4B5642" stroke="#363F2F" strokeWidth="1.5" />
              <rect x="0" y="0" width="14" height="132" rx="2" fill="#3B4533" />
              <rect x="22" y="16" width="68" height="100" fill="none" stroke="#D9B982" strokeWidth="0.9" opacity="0.7" />
              <line x1="56" y1="42" x2="56" y2="82" stroke="#E5C996" strokeWidth="1.6" />
              <line x1="42" y1="56" x2="70" y2="56" stroke="#E5C996" strokeWidth="1.6" />
              <polygon points="48,132 58,132 58,150 53,144 48,150" fill="#AD895A" />
            </g>
            {/* Right warm leather Bible */}
            <g transform="translate(226, 58) rotate(3)">
              <rect x="0" y="0" width="104" height="132" rx="3" fill="#7D5D42" stroke="#5A412C" strokeWidth="1.5" />
              <rect x="0" y="0" width="14" height="132" rx="2" fill="#634832" />
              <rect x="22" y="16" width="68" height="100" fill="none" stroke="#F0D8AA" strokeWidth="0.9" opacity="0.7" />
              <line x1="56" y1="42" x2="56" y2="82" stroke="#F5DFB6" strokeWidth="1.6" />
              <line x1="42" y1="56" x2="70" y2="56" stroke="#F5DFB6" strokeWidth="1.6" />
              <polygon points="48,132 58,132 58,150 53,144 48,150" fill="#68735C" />
            </g>
            <line x1="52" y1="204" x2="368" y2="204" stroke="#D8CEBC" strokeWidth="1" />
          </svg>
        </div>
      );

    case 'winding-road':
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="MAHABANG DAAN SA GITNA NG LUNTIANG KABUNDUKAN">
            <rect width="420" height="230" fill="#F4ECDC" />
            <circle cx="96" cy="54" r="26" fill="#AD895A" opacity="0.2" />
            {/* Mountain layers */}
            <path d="M0 132 L85 78 L168 124 L268 68 L358 118 L420 88 L420 230 L0 230 Z" fill="#D5DCCB" />
            <path d="M0 156 Q120 118 236 148 T420 136 L420 230 L0 230 Z" fill="#BAC6AE" />
            {/* Winding long-way road */}
            <path d="M214 134 C194 148, 260 158, 224 176 C188 194, 140 206, 118 230 L198 230 C210 206, 258 194, 262 174 C266 156, 220 146, 222 134 Z" fill="#6F675B" />
            <path d="M218 138 C206 150, 252 160, 232 178 C212 194, 174 206, 158 228" fill="none" stroke="#F4EFE5" strokeWidth="1.5" strokeDasharray="6 6" />
          </svg>
        </div>
      );

    case 'two-rings-blank':
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="DALAWANG GINTONG SINGSING SA TABI NG BLANGKONG PETSA">
            <rect width="420" height="230" fill="#FAF5EA" />
            {/* Archival stationery card with blank future date */}
            <rect x="64" y="34" width="292" height="162" fill="#FFFDF8" stroke="#D4C7B1" strokeWidth="1.3" />
            <rect x="74" y="44" width="272" height="142" fill="none" stroke="#E5DAC7" strokeWidth="0.8" />
            {/* Two intertwined brass rings */}
            <g transform="translate(210, 102)" fill="none">
              <circle cx="-18" cy="0" r="28" stroke="#AD895A" strokeWidth="3.2" />
              <circle cx="-18" cy="0" r="24" stroke="#E5C896" strokeWidth="0.8" />
              <circle cx="18" cy="0" r="28" stroke="#8F6E42" strokeWidth="3.2" />
              <circle cx="18" cy="0" r="24" stroke="#D9B982" strokeWidth="0.8" />
            </g>
            <line x1="146" y1="154" x2="274" y2="154" stroke="#CBBFA9" strokeWidth="1" strokeDasharray="3 3" />
            <text x="210" y="172" textAnchor="middle" fill="#68735C" fontSize="8.5" letterSpacing="2.4" fontFamily="DM Sans, sans-serif">
              SA TAMANG PANAHON NG PANGINOON
            </text>
          </svg>
        </div>
      );

    default:
      return (
        <div className="sw-etching-frame">
          <svg viewBox="0 0 420 230" className="sw-svg" role="img" aria-label="MUNTING GUHIT NG HINAHARAP">
            <rect width="420" height="230" fill="#FAF5EA" />
            <circle cx="210" cy="115" r="46" fill="#AD895A" opacity="0.12" />
            <path d="M160 115 C184 115, 236 115, 260 115" stroke="#68735C" strokeWidth="1.4" />
            <circle cx="210" cy="115" r="4" fill="#AD895A" />
          </svg>
        </div>
      );
  }
}

export function OliveSprigDivider() {
  return (
    <svg viewBox="0 0 140 24" className="sw-sprig" aria-hidden="true">
      <line x1="6" y1="12" x2="48" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
      <path
        d="M54 12 C62 12, 78 12, 86 12 M62 12 C64 6, 69 5, 72 8 M70 12 C72 18, 77 19, 80 16 M70 12 C72 6, 77 5, 80 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="70" cy="12" r="1.6" fill="currentColor" />
      <line x1="92" y1="12" x2="134" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
    </svg>
  );
}
