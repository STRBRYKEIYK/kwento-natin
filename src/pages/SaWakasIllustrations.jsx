import React from 'react';

export function PrologueIllustration() {
  return (
    <div className="sw-prologue-panels" aria-label="Dalawang munting guhit: tumingin sa likod at nakita ang yero, tapos tumingin sa harap">
      <figure className="sw-panel">
        <svg viewBox="0 0 220 150" className="sw-svg" role="img" aria-label="Tumingin sa likod: yero lang ang nakita">
          <rect x="6" y="6" width="208" height="138" rx="4" fill="#FBF8F1" stroke="#D8CEBC" strokeWidth="1.2" />
          {/* Corrugated yero sheets */}
          <g stroke="#8E8778" strokeWidth="1.4" fill="none">
            <rect x="34" y="42" width="152" height="72" rx="2" fill="#ECE6D9" />
            <line x1="50" y1="42" x2="50" y2="114" />
            <line x1="66" y1="42" x2="66" y2="114" />
            <line x1="82" y1="42" x2="82" y2="114" />
            <line x1="98" y1="42" x2="98" y2="114" />
            <line x1="114" y1="42" x2="114" y2="114" />
            <line x1="130" y1="42" x2="130" y2="114" />
            <line x1="146" y1="42" x2="146" y2="114" />
            <line x1="162" y1="42" x2="162" y2="114" />
            <line x1="178" y1="42" x2="178" y2="114" />
          </g>
          {/* Arrow pointing back */}
          <g stroke="#68735C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="136" y1="24" x2="82" y2="24" />
            <polyline points="90,18 82,24 90,30" />
          </g>
          <text x="110" y="133" textAnchor="middle" fill="#6E695E" fontSize="10" letterSpacing="2" fontFamily="DM Sans, sans-serif">
            SA LIKOD · YERO LANG
          </text>
        </svg>
      </figure>

      <figure className="sw-panel">
        <svg viewBox="0 0 220 150" className="sw-svg" role="img" aria-label="Tumingin sa harap: nasa harap na kita">
          <rect x="6" y="6" width="208" height="138" rx="4" fill="#FBF8F1" stroke="#D8CEBC" strokeWidth="1.2" />
          {/* Warm sunlight halo */}
          <circle cx="110" cy="76" r="34" fill="#AD895A" opacity="0.16" />
          <circle cx="110" cy="76" r="21" fill="#AD895A" opacity="0.22" />
          {/* Two gentle botanical stars / paths meeting */}
          <path d="M52 104 C76 92, 92 84, 110 76 C128 84, 144 92, 168 104" fill="none" stroke="#68735C" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="110" cy="76" r="4.5" fill="#AD895A" />
          {/* Arrow pointing forward */}
          <g stroke="#AD895A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="82" y1="24" x2="136" y2="24" />
            <polyline points="128,18 136,24 128,30" />
          </g>
          <text x="110" y="133" textAnchor="middle" fill="#68735C" fontSize="10" letterSpacing="2" fontFamily="DM Sans, sans-serif">
            SA HARAP · NASA HARAP NA KITA
          </text>
        </svg>
      </figure>
    </div>
  );
}

export function LetterIllustration({ visualKey, detailRevealed, onToggleDetail, detailPrompt }) {
  switch (visualKey) {
    case 'keys-garden':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Dalawang susi sa tabi ng munting halaman sa umaga">
            {/* Soft morning window light */}
            <polygon points="35,12 165,12 130,164 15,164" fill="#AD895A" opacity="0.09" />
            {/* Terracotta pot & leafy plant */}
            <g transform="translate(226, 36)">
              <path d="M24 78 L66 78 L58 118 L32 118 Z" fill="#C48F65" stroke="#8F603D" strokeWidth="1.4" />
              <rect x="20" y="70" width="50" height="10" rx="2" fill="#D19D73" stroke="#8F603D" strokeWidth="1.3" />
              <path d="M45 70 C44 46, 45 28, 45 14" stroke="#536047" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M45 54 C28 46, 18 36, 16 24 C29 26, 39 36, 45 48" fill="#7C8A6D" stroke="#536047" strokeWidth="1.2" />
              <path d="M45 44 C64 36, 74 26, 76 14 C62 16, 52 26, 45 38" fill="#68735C" stroke="#4A553F" strokeWidth="1.2" />
              <path d="M45 30 C35 20, 32 10, 36 2 C43 9, 46 18, 45 26" fill="#8B987C" stroke="#536047" strokeWidth="1.1" />
            </g>
            {/* Two brass keys */}
            <g transform="translate(64, 72)" stroke="#8F6E42" strokeWidth="1.6" fill="none" strokeLinecap="round">
              {/* Key 1 */}
              <circle cx="24" cy="36" r="14" fill="#E8D7B9" />
              <circle cx="24" cy="36" r="5" fill="#F4EFE5" />
              <line x1="38" y1="36" x2="104" y2="36" />
              <line x1="84" y1="36" x2="84" y2="48" />
              <line x1="95" y1="36" x2="95" y2="45" />
              {/* Key 2 slightly angled */}
              <g transform="translate(14, 18) rotate(-14)">
                <circle cx="20" cy="40" r="12" fill="#DFC79F" />
                <circle cx="20" cy="40" r="4" fill="#F4EFE5" />
                <line x1="32" y1="40" x2="94" y2="40" />
                <line x1="76" y1="40" x2="76" y2="50" />
                <line x1="86" y1="40" x2="86" y2="47" />
              </g>
            </g>
            <line x1="28" y1="154" x2="332" y2="154" stroke="#D5CBB8" strokeWidth="1" />
          </svg>
          {onToggleDetail && (
            <button
              type="button"
              className={`sw-detail-btn ${detailRevealed ? 'is-revealed' : ''}`}
              onClick={onToggleDetail}
              aria-expanded={detailRevealed}
            >
              <span className="sw-detail-icon" aria-hidden="true">🗝</span>
              <span>{detailRevealed ? 'Tahanan, hindi lang tirahan.' : detailPrompt}</span>
            </button>
          )}
        </div>
      );

    case 'coffee-desks':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Dalawang magkatabing desk na may mainit na kape">
            {/* Shared desk surface */}
            <line x1="26" y1="142" x2="334" y2="142" stroke="#CBBFA9" strokeWidth="1.4" />
            {/* Left laptop outline */}
            <g stroke="#5D594E" strokeWidth="1.3" fill="#FBF8F1">
              <rect x="44" y="88" width="76" height="48" rx="3" />
              <line x1="36" y1="138" x2="128" y2="138" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            {/* First steaming coffee cup */}
            <g transform="translate(142, 92)">
              <path d="M12 -4 C10 -12, 16 -16, 14 -24" stroke="#AD895A" strokeWidth="1.3" fill="none" strokeLinecap="round" className="sw-steam" />
              <path d="M24 -6 C22 -14, 28 -18, 26 -26" stroke="#AD895A" strokeWidth="1.3" fill="none" strokeLinecap="round" className="sw-steam sw-steam-delay" />
              <path d="M6 12 L34 12 L30 42 C29 45, 11 45, 10 42 Z" fill="#EFE7D8" stroke="#68735C" strokeWidth="1.4" />
              <path d="M33 17 C42 17, 42 33, 31 33" fill="none" stroke="#68735C" strokeWidth="1.4" />
              <ellipse cx="20" cy="45" rx="22" ry="4" fill="#E3D9C7" stroke="#8B8271" strokeWidth="1" />
            </g>
            {/* Right saucer + optional second cup */}
            <g transform="translate(216, 92)">
              <ellipse cx="20" cy="45" rx="22" ry="4" fill="#E3D9C7" stroke="#AD895A" strokeWidth="1.2" />
              {detailRevealed ? (
                <g className="sw-cup-appear">
                  <path d="M13 -4 C11 -12, 17 -16, 15 -24" stroke="#AD895A" strokeWidth="1.3" fill="none" strokeLinecap="round" className="sw-steam" />
                  <path d="M25 -6 C23 -14, 29 -18, 27 -26" stroke="#AD895A" strokeWidth="1.3" fill="none" strokeLinecap="round" className="sw-steam sw-steam-delay" />
                  <path d="M6 12 L34 12 L30 42 C29 45, 11 45, 10 42 Z" fill="#F5E9D3" stroke="#AD895A" strokeWidth="1.4" />
                  <path d="M33 17 C42 17, 42 33, 31 33" fill="none" stroke="#AD895A" strokeWidth="1.4" />
                </g>
              ) : (
                <circle cx="20" cy="45" r="8" fill="none" stroke="#AD895A" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
              )}
            </g>
            {/* Right desk notebook */}
            <g stroke="#5D594E" strokeWidth="1.3" fill="#FBF8F1">
              <rect x="274" y="102" width="44" height="36" rx="2" />
              <line x1="282" y1="112" x2="310" y2="112" stroke="#AD895A" strokeWidth="1" />
              <line x1="282" y1="120" x2="306" y2="120" stroke="#CBBFA9" strokeWidth="1" />
              <line x1="282" y1="128" x2="302" y2="128" stroke="#CBBFA9" strokeWidth="1" />
            </g>
          </svg>
          {onToggleDetail && (
            <button
              type="button"
              className={`sw-detail-btn ${detailRevealed ? 'is-revealed' : ''}`}
              onClick={onToggleDetail}
              aria-expanded={detailRevealed}
            >
              <span className="sw-detail-icon" aria-hidden="true">☕</span>
              <span>{detailRevealed ? 'Isang mainit na tasa, laging nakahanda para sa’yo.' : detailPrompt}</span>
            </button>
          )}
        </div>
      );

    case 'recipe-cards':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Dalawang recipe card: ulam ni Chico at desserts ni Chica">
            {/* Left recipe card: Ulam */}
            <g transform="translate(36, 22) rotate(-2)">
              <rect x="0" y="0" width="136" height="126" rx="4" fill="#FBF8F1" stroke="#C9BFA9" strokeWidth="1.3" />
              <line x1="12" y1="26" x2="124" y2="26" stroke="#AD895A" strokeWidth="1.1" />
              <text x="68" y="19" textAnchor="middle" fill="#68735C" fontSize="9.5" letterSpacing="2" fontFamily="DM Sans, sans-serif">
                CHICO · ULAM
              </text>
              <text x="16" y="50" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Carbonara
              </text>
              <text x="16" y="72" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Buttered Garlic
              </text>
              <text x="24" y="88" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                Shrimp
              </text>
              <line x1="16" y1="104" x2="120" y2="104" stroke="#E5DDD0" strokeWidth="1" />
              <text x="68" y="118" textAnchor="middle" fill="#8C8373" fontSize="8.5" fontStyle="italic" fontFamily="Cormorant Garamond, Georgia, serif">
                niluluto nang may pagmamahal
              </text>
            </g>
            {/* Right recipe card: Desserts */}
            <g transform="translate(186, 24) rotate(2)">
              <rect x="0" y="0" width="136" height="126" rx="4" fill="#FAF5EA" stroke="#C9BFA9" strokeWidth="1.3" />
              <line x1="12" y1="26" x2="124" y2="26" stroke="#68735C" strokeWidth="1.1" />
              <text x="68" y="19" textAnchor="middle" fill="#AD895A" fontSize="9.5" letterSpacing="2" fontFamily="DM Sans, sans-serif">
                CHICA · DESSERTS
              </text>
              <text x="16" y="48" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Buko Pandan
              </text>
              <text x="16" y="66" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Mango Tapioca
              </text>
              <text x="16" y="84" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Coffee Jelly
              </text>
              <text x="16" y="102" fill="#25241F" fontSize="12" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600">
                • Cheesecakes
              </text>
            </g>
          </svg>
        </div>
      );

    case 'terrace-hammock':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Duyan sa tahimik na terrace na napapalibutan ng halaman">
            {/* Afternoon sun */}
            <circle cx="290" cy="42" r="24" fill="#AD895A" opacity="0.16" />
            <circle cx="290" cy="42" r="13" fill="#AD895A" opacity="0.22" />
            {/* Terrace posts */}
            <line x1="48" y1="22" x2="48" y2="156" stroke="#7A6D5B" strokeWidth="3" strokeLinecap="round" />
            <line x1="312" y1="22" x2="312" y2="156" stroke="#7A6D5B" strokeWidth="3" strokeLinecap="round" />
            {/* Gently swaying hammock */}
            <g className="sw-hammock-sway">
              <path d="M48 64 Q180 144 312 64" fill="none" stroke="#8C7355" strokeWidth="2" />
              <path d="M68 74 Q180 132 292 74 Q180 116 68 74 Z" fill="#EAE0CE" stroke="#AD895A" strokeWidth="1.3" />
              <path d="M110 92 Q180 120 250 92" fill="none" stroke="#C9B799" strokeWidth="1" strokeDasharray="3 3" />
            </g>
            {/* Hanging terrace foliage */}
            <g stroke="#5D6B51" strokeWidth="1.3" fill="#7D8C6E">
              <path d="M48 36 C60 32, 70 38, 76 46 C64 46, 54 44, 48 36 Z" />
              <path d="M48 50 C36 46, 28 52, 24 60 C35 60, 42 56, 48 50 Z" />
              <path d="M312 40 C300 36, 290 42, 284 50 C296 50, 306 48, 312 40 Z" />
            </g>
            {/* Tiny distant birds */}
            <path d="M150 38 Q156 32 162 38 Q168 32 174 38" fill="none" stroke="#68735C" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M188 28 Q192 24 196 28 Q200 24 204 28" fill="none" stroke="#68735C" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'market-ukay':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Woven market bag at munting ukay tag">
            {/* Woven bayong / market basket */}
            <g transform="translate(86, 36)">
              <path d="M28 42 C28 12, 82 12, 82 42" fill="none" stroke="#8C6D46" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M12 42 L98 42 L88 112 L22 112 Z" fill="#E6D8BE" stroke="#9B7E54" strokeWidth="1.5" />
              {/* Woven weave lines */}
              <g stroke="#B89B70" strokeWidth="1" opacity="0.75">
                <line x1="16" y1="60" x2="94" y2="60" />
                <line x1="19" y1="78" x2="91" y2="78" />
                <line x1="21" y1="96" x2="89" y2="96" />
                <line x1="38" y1="42" x2="42" y2="112" />
                <line x1="56" y1="42" x2="56" y2="112" />
                <line x1="74" y1="42" x2="70" y2="112" />
              </g>
              {/* Fresh greens peeking out */}
              <path d="M36 42 C28 24, 34 14, 46 16 C48 26, 44 36, 38 42 Z" fill="#68735C" />
              <path d="M62 42 C66 22, 78 18, 86 24 C80 34, 72 40, 62 42 Z" fill="#7D8C6E" />
            </g>
            {/* Vintage ukay clothing tag */}
            <g transform="translate(212, 54) rotate(8)">
              <path d="M26 0 C28 -14, 42 -16, 48 -6" fill="none" stroke="#8C6D46" strokeWidth="1.2" />
              <polygon points="10,16 28,2 56,16 56,82 10,82" fill="#FBF8F1" stroke="#AD895A" strokeWidth="1.4" />
              <circle cx="33" cy="18" r="3.5" fill="#F4EFE5" stroke="#AD895A" strokeWidth="1.2" />
              <line x1="18" y1="40" x2="48" y2="40" stroke="#CBBFA9" strokeWidth="1.1" />
              <line x1="18" y1="52" x2="44" y2="52" stroke="#CBBFA9" strokeWidth="1.1" />
              <text x="33" y="70" textAnchor="middle" fill="#68735C" fontSize="8.5" letterSpacing="1.5" fontFamily="DM Sans, sans-serif">
                UKAY
              </text>
            </g>
            <line x1="40" y1="152" x2="320" y2="152" stroke="#D5CBB8" strokeWidth="1" />
          </svg>
        </div>
      );

    case 'pares-evening':
      return (
        <div className="sw-art-frame sw-art-evening">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Dalawang umuusok na mangkok ng pares sa gabing malamig">
            {/* Evening backdrop */}
            <rect x="8" y="8" width="344" height="159" rx="6" fill="#233041" />
            {/* Warm street lamp glow */}
            <circle cx="180" cy="46" r="56" fill="#E3B56B" opacity="0.14" />
            <circle cx="180" cy="30" r="5" fill="#F4D392" />
            {/* Tiny night stars */}
            <circle cx="52" cy="34" r="1.3" fill="#EAE0CE" opacity="0.7" />
            <circle cx="94" cy="26" r="1" fill="#EAE0CE" opacity="0.5" />
            <circle cx="296" cy="32" r="1.4" fill="#EAE0CE" opacity="0.7" />
            <circle cx="322" cy="52" r="1" fill="#EAE0CE" opacity="0.5" />
            {/* Left pares bowl */}
            <g transform="translate(76, 86)">
              <path d="M24 -6 C21 -16, 29 -22, 26 -32" stroke="#F4D392" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" className="sw-steam" />
              <path d="M44 -8 C41 -18, 49 -24, 46 -34" stroke="#F4D392" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" className="sw-steam sw-steam-delay" />
              <path d="M8 14 L72 14 C70 46, 56 54, 40 54 C24 54, 10 46, 8 14 Z" fill="#F4EFE5" stroke="#AD895A" strokeWidth="1.5" />
              <ellipse cx="40" cy="14" rx="32" ry="6" fill="#9E6235" />
              <rect x="26" y="54" width="28" height="5" rx="2" fill="#D5C8B2" />
            </g>
            {/* Right pares bowl */}
            <g transform="translate(204, 86)">
              <path d="M24 -6 C21 -16, 29 -22, 26 -32" stroke="#F4D392" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" className="sw-steam sw-steam-delay" />
              <path d="M44 -8 C41 -18, 49 -24, 46 -34" stroke="#F4D392" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" className="sw-steam" />
              <path d="M8 14 L72 14 C70 46, 56 54, 40 54 C24 54, 10 46, 8 14 Z" fill="#F4EFE5" stroke="#AD895A" strokeWidth="1.5" />
              <ellipse cx="40" cy="14" rx="32" ry="6" fill="#9E6235" />
              <rect x="26" y="54" width="28" height="5" rx="2" fill="#D5C8B2" />
            </g>
            {/* Small garlic rice saucer in center */}
            <ellipse cx="180" cy="140" rx="22" ry="7" fill="#EAE0CE" stroke="#AD895A" strokeWidth="1.1" />
            <path d="M164 138 Q180 124 196 138" fill="#FAF6EE" />
          </svg>
        </div>
      );

    case 'notebook-album':
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Saradong college notebook sa tabi ng bukas na album para sa hinaharap">
            {/* Closed college notebook */}
            <g transform="translate(46, 36)">
              <rect x="0" y="0" width="96" height="114" rx="4" fill="#68735C" stroke="#49533F" strokeWidth="1.4" />
              <rect x="0" y="0" width="14" height="114" rx="2" fill="#4E5844" />
              <rect x="26" y="24" width="54" height="24" rx="2" fill="#F4EFE5" />
              <text x="53" y="39" textAnchor="middle" fill="#49533F" fontSize="8.5" letterSpacing="1.4" fontFamily="DM Sans, sans-serif">
                ICCT
              </text>
              <text x="53" y="96" textAnchor="middle" fill="#E6E1D3" fontSize="8" letterSpacing="1.6" fontFamily="DM Sans, sans-serif">
                NOON
              </text>
            </g>
            {/* Connecting dashed line */}
            <line x1="154" y1="92" x2="180" y2="92" stroke="#AD895A" strokeWidth="1.4" strokeDasharray="3 3" />
            {/* Open blank future keepsake album */}
            <g transform="translate(188, 42)">
              <rect x="0" y="0" width="128" height="102" rx="4" fill="#FBF8F1" stroke="#AD895A" strokeWidth="1.4" />
              <line x1="64" y1="2" x2="64" y2="100" stroke="#D8CEBC" strokeWidth="1.3" />
              <rect x="12" y="16" width="40" height="32" rx="1" fill="none" stroke="#CBBFA9" strokeWidth="1" strokeDasharray="2 2" />
              <rect x="76" y="16" width="40" height="32" rx="1" fill="none" stroke="#CBBFA9" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="12" y1="64" x2="50" y2="64" stroke="#DDD4C3" strokeWidth="1.1" />
              <line x1="76" y1="64" x2="114" y2="64" stroke="#DDD4C3" strokeWidth="1.1" />
              <text x="64" y="88" textAnchor="middle" fill="#AD895A" fontSize="8" letterSpacing="1.8" fontFamily="DM Sans, sans-serif">
                BALANG ARAW
              </text>
            </g>
          </svg>
        </div>
      );

    case 'worn-cups-album':
    default:
      return (
        <div className="sw-art-frame">
          <svg viewBox="0 0 360 175" className="sw-svg" role="img" aria-label="Dalawang gamit na tasa ng kape at bukas na album ng mga pahinang pupunuin pa">
            {/* Open heirloom album of blank dated pages */}
            <g transform="translate(38, 46)">
              <rect x="0" y="0" width="144" height="96" rx="4" fill="#FBF8F1" stroke="#C9BFA9" strokeWidth="1.4" />
              <line x1="72" y1="2" x2="72" y2="94" stroke="#D8CEBC" strokeWidth="1.3" />
              <text x="36" y="24" textAnchor="middle" fill="#AD895A" fontSize="8.5" letterSpacing="1.6" fontFamily="DM Sans, sans-serif">
                2026
              </text>
              <text x="108" y="24" textAnchor="middle" fill="#68735C" fontSize="8.5" letterSpacing="1.6" fontFamily="DM Sans, sans-serif">
                20XX
              </text>
              <line x1="14" y1="42" x2="58" y2="42" stroke="#E2D9C9" strokeWidth="1.1" />
              <line x1="14" y1="56" x2="54" y2="56" stroke="#E2D9C9" strokeWidth="1.1" />
              <line x1="86" y1="42" x2="130" y2="42" stroke="#E2D9C9" strokeWidth="1.1" />
              <line x1="86" y1="56" x2="124" y2="56" stroke="#E2D9C9" strokeWidth="1.1" />
              <line x1="86" y1="70" x2="118" y2="70" stroke="#E2D9C9" strokeWidth="1.1" />
            </g>
            {/* Two well-worn ceramic mugs side by side */}
            <g transform="translate(210, 88)">
              <path d="M6 10 L36 10 L33 48 C32 52, 10 52, 9 48 Z" fill="#E8DFCF" stroke="#68735C" strokeWidth="1.4" />
              <path d="M35 16 C45 16, 45 36, 34 36" fill="none" stroke="#68735C" strokeWidth="1.4" />
              <line x1="10" y1="26" x2="34" y2="26" stroke="#AD895A" strokeWidth="1" opacity="0.65" />
            </g>
            <g transform="translate(262, 88)">
              <path d="M6 10 L36 10 L33 48 C32 52, 10 52, 9 48 Z" fill="#EFE4D2" stroke="#AD895A" strokeWidth="1.4" />
              <path d="M35 16 C45 16, 45 36, 34 36" fill="none" stroke="#AD895A" strokeWidth="1.4" />
              <line x1="10" y1="26" x2="34" y2="26" stroke="#68735C" strokeWidth="1" opacity="0.65" />
            </g>
            <line x1="28" y1="146" x2="332" y2="146" stroke="#D5CBB8" strokeWidth="1" />
          </svg>
        </div>
      );
  }
}

export function OliveSprigDivider() {
  return (
    <svg viewBox="0 0 120 22" className="sw-sprig" aria-hidden="true">
      <line x1="6" y1="11" x2="42" y2="11" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
      <path
        d="M48 11 C54 11, 66 11, 72 11 M54 11 C56 6, 60 5, 62 7 M60 11 C62 16, 66 17, 68 15 M60 11 C62 6, 66 5, 68 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="11" r="1.6" fill="currentColor" />
      <line x1="78" y1="11" x2="114" y2="11" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
    </svg>
  );
}
