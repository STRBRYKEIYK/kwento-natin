import React, { useState } from 'react';
import { CELEBRATION_DATA } from '../content/musubiData.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders the commemorative culinary achievement certificate and supports
 * local PNG download (via offscreen canvas) and print without external services.
 */
export function CelebrationCertificate() {
  const { certificate } = CELEBRATION_DATA;
  const [exportStatus, setExportStatus] = useState('');

  const handleSavePng = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1400;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setExportStatus('Canvas export is unavailable in this browser; please use Print Certificate.');
        return;
      }

      // Warm paper background
      ctx.fillStyle = '#FAF5E8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer & inner frames
      ctx.strokeStyle = '#293B2B';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 44, 44, 1312, 872, 24);
      ctx.stroke();

      ctx.strokeStyle = '#AD603B';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, 64, 64, 1272, 832, 16);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#BC6455';
      ctx.font = '600 22px Georgia, serif';
      ctx.fillText(certificate.eyebrow, 700, 148);

      ctx.fillStyle = '#293B2B';
      ctx.font = '700 54px Georgia, serif';
      ctx.fillText(certificate.title, 700, 232);

      ctx.strokeStyle = '#EFC66C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(430, 268);
      ctx.lineTo(970, 268);
      ctx.stroke();

      ctx.fillStyle = '#49372A';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText(
        'From your hands, to mine, to our future kitchen.',
        700,
        326,
      );

      ctx.font = '22px sans-serif';
      ctx.fillStyle = '#5D4838';
      ctx.fillText(
        'Celebrating one handmade December 11 musubi, a late-night recipe shared with love,',
        700,
        396,
      );
      ctx.fillText(
        'and our first collaborative musubi made across two kitchens.',
        700,
        432,
      );

      // Equal credit cards
      const drawCredit = (x, label, name) => {
        ctx.fillStyle = '#F3EAD6';
        drawRoundedRect(ctx, x, 504, 460, 170, 14);
        ctx.fill();
        ctx.strokeStyle = '#C9B391';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#BC6455';
        ctx.font = '600 18px sans-serif';
        ctx.fillText(label.toUpperCase(), x + 230, 562);

        ctx.fillStyle = '#293B2B';
        ctx.font = '700 30px Georgia, serif';
        ctx.fillText(name, x + 230, 618);
      };

      drawCredit(170, certificate.creatorLabel, certificate.creatorName);
      drawCredit(770, certificate.apprenticeLabel, certificate.apprenticeName);

      // Seal & Date
      ctx.beginPath();
      ctx.arc(700, 774, 52, 0, Math.PI * 2);
      ctx.fillStyle = '#293B2B';
      ctx.fill();
      ctx.strokeStyle = '#EFC66C';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#FAF5E8';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('ATING', 700, 768);
      ctx.fillText('MUSUBI', 700, 788);

      ctx.fillStyle = '#49372A';
      ctx.font = '600 22px Georgia, serif';
      ctx.fillText(`${certificate.dateLabel}: ${certificate.dateValue}`, 700, 864);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'our-first-collaborative-musubi.png';
      link.href = url;
      link.click();
      setExportStatus('Saved certificate image locally.');
    } catch {
      setExportStatus('Could not export PNG here; please use Print Certificate.');
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <article className="ms-certificate" aria-label="Commemorative culinary achievement certificate">
      <div className="ms-certificate-inner">
        <p className="ms-certificate-eyebrow">{certificate.eyebrow}</p>
        <h3 className="ms-certificate-title">{certificate.title}</h3>
        <div className="ms-certificate-rule" aria-hidden="true" />
        <p className="ms-certificate-subtitle">{certificate.subtitle}</p>

        <div className="ms-certificate-credits">
          <div className="ms-credit-box">
            <span className="ms-credit-label">{certificate.creatorLabel}</span>
            <strong className="ms-credit-name">{certificate.creatorName}</strong>
          </div>
          <div className="ms-credit-box">
            <span className="ms-credit-label">{certificate.apprenticeLabel}</span>
            <strong className="ms-credit-name">{certificate.apprenticeName}</strong>
          </div>
        </div>

        <div className="ms-certificate-footer">
          <div className="ms-certificate-seal" aria-hidden="true">
            <span>{certificate.sealText}</span>
          </div>
          <p className="ms-certificate-date">
            <span>{certificate.dateLabel}:</span> <strong>{certificate.dateValue}</strong>
          </p>
        </div>

        <div className="ms-certificate-actions">
          <button type="button" className="ms-btn ms-btn-primary" onClick={handleSavePng}>
            Save Certificate (PNG)
          </button>
          <button type="button" className="ms-btn ms-btn-outline" onClick={handlePrint}>
            Print Certificate
          </button>
        </div>
        {exportStatus && (
          <p className="ms-export-status" role="status" aria-live="polite">
            {exportStatus}
          </p>
        )}
      </div>
    </article>
  );
}
