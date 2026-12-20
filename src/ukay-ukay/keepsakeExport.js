import { resolveSelection } from './wardrobeData.js';

export const KEEPSAKE_FILENAME = 'chica-stylist-look-2026-12-20.png';
export const KEEPSAKE_WIDTH = 1080;
export const KEEPSAKE_HEIGHT = 1350;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // onload already fired; proceed if decode throws on an edge browser.
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error('Hindi ma-load ang isa sa mga larawan para sa export.'));
    img.src = src;
  });
}

async function waitForFonts() {
  if (typeof document === 'undefined' || !document.fonts?.ready) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Fallback serif/sans fonts still render cleanly.
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCover(ctx, img, x, y, w, h, radius = 14) {
  const iw = img.naturalWidth || img.width || w;
  const ih = img.naturalHeight || img.height || h;
  const srcRatio = iw / ih;
  const dstRatio = w / h;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (srcRatio > dstRatio) {
    sw = ih * dstRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / dstRatio;
    sy = (ih - sh) / 2;
  }

  ctx.save();
  ctx.shadowColor = 'rgba(48, 35, 34, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#F6ECE0';
  drawRoundedRect(ctx, x - 5, y - 5, w + 10, h + 10, radius + 3);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = 'rgba(185, 128, 98, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawCenteredWrappedText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);

  let cursorY = y;
  for (const item of lines) {
    ctx.fillText(item, cx, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function drawColumnCollage(ctx, imgs, startX, startY, colW, colH, { squareTop = false } = {}) {
  const gap = 14;
  if (imgs.length === 1) {
    if (squareTop) {
      const side = Math.min(colW, 420);
      drawImageCover(ctx, imgs[0], startX + (colW - side) / 2, startY + (colH - side) / 2, side, side, 14);
    } else {
      drawImageCover(ctx, imgs[0], startX + 36, startY, colW - 72, colH, 14);
    }
  } else if (imgs.length === 2) {
    if (squareTop) {
      const topSide = 264;
      const rightW = colW - topSide - gap;
      const yMid = startY + Math.round((colH - topSide) / 2);
      drawImageCover(ctx, imgs[0], startX, yMid, topSide, topSide, 14);
      drawImageCover(ctx, imgs[1], startX + topSide + gap, yMid, rightW, topSide, 14);
    } else {
      const halfW = (colW - gap) / 2;
      drawImageCover(ctx, imgs[0], startX, startY, halfW, colH, 14);
      drawImageCover(ctx, imgs[1], startX + halfW + gap, startY, halfW, colH, 14);
    }
  } else if (squareTop) {
    // Balanced 1:1 top + 2:3 bottom + centered 1:1 shoe/tote — zero clipped sleeves or handles
    const topSide = 264;
    const rightW = colW - topSide - gap;
    const extraSize = Math.min(262, colH - topSide - gap);
    const extraX = startX + Math.round((colW - extraSize) / 2);
    drawImageCover(ctx, imgs[0], startX, startY, topSide, topSide, 14);
    drawImageCover(ctx, imgs[1], startX + topSide + gap, startY, rightW, topSide, 14);
    drawImageCover(ctx, imgs[2], extraX, startY + topSide + gap, extraSize, extraSize, 14);
  } else {
    const leftW = Math.round(colW * 0.52);
    const rightW = colW - leftW - gap;
    const topH = Math.round(colH * 0.55);
    const botH = colH - topH - gap;
    drawImageCover(ctx, imgs[0], startX, startY, leftW, colH, 14);
    drawImageCover(ctx, imgs[1], startX + leftW + gap, startY, rightW, topH, 14);
    drawImageCover(ctx, imgs[2], startX + leftW + gap, startY + topH + gap, rightW, botH, 14);
  }
}

export async function renderKeepsakeBlob(selection) {
  const { top, bottom, finalTouch, palette, chica } = resolveSelection(selection);
  if (!top) {
    throw new Error('Pili ka muna ng top bago gumawa ng lookbook card, ASAWAAAA.');
  }
  if (typeof document === 'undefined') {
    throw new Error('Hindi available ang image export sa browser na ito.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = KEEPSAKE_WIDTH;
  canvas.height = KEEPSAKE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Hindi ma-initialize ang canvas para sa lookbook card.');
  }

  await waitForFonts();

  const chicoItems = [top, bottom, finalTouch].filter(Boolean);
  const chicaItems = chica.active
    ? [chica.top, chica.bottom, chica.finalTouch].filter(Boolean)
    : [];
  const [chicoImgs, chicaImgs] = await Promise.all([
    Promise.all(chicoItems.map(item => loadImage(item.image))),
    Promise.all(chicaItems.map(item => loadImage(item.image))),
  ]);

  // Warm paper background
  ctx.fillStyle = '#FFF8EE';
  ctx.fillRect(0, 0, KEEPSAKE_WIDTH, KEEPSAKE_HEIGHT);

  const wash = ctx.createRadialGradient(540, 180, 40, 540, 620, 760);
  wash.addColorStop(0, 'rgba(233, 188, 144, 0.16)');
  wash.addColorStop(1, 'rgba(244, 233, 218, 0.42)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, KEEPSAKE_WIDTH, KEEPSAKE_HEIGHT);

  // Outer editorial border & stitched inner frame
  ctx.strokeStyle = '#D8C4AF';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, KEEPSAKE_WIDTH - 72, KEEPSAKE_HEIGHT - 72);

  ctx.save();
  ctx.strokeStyle = 'rgba(156, 83, 78, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([7, 7]);
  ctx.strokeRect(52, 52, KEEPSAKE_WIDTH - 104, KEEPSAKE_HEIGHT - 104);
  ctx.restore();

  const isCouple = chica.active && chicaImgs.length > 0;

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = '#755E57';
  ctx.font = '500 21px "DM Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText('20 DEC 2026  ·  11:11', 540, 114);

  ctx.fillStyle = '#302322';
  ctx.font = '600 72px "Cormorant Garamond", Georgia, "Times New Roman", serif';
  ctx.fillText(isCouple ? 'CHICO & CHICA' : "CHICA'S CHOICE", 540, 192);

  ctx.fillStyle = '#9C534E';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(isCouple ? "Chica's Choice  ·  Couple Lookbook" : 'Styled by CHICAAAA', 540, 234);

  // Divider
  ctx.strokeStyle = 'rgba(185, 128, 98, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(200, 260);
  ctx.lineTo(880, 260);
  ctx.stroke();

  let cursorY = 1022;

  if (isCouple) {
    // Column headers
    ctx.font = '600 20px "DM Sans", system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#634E47';
    ctx.fillText('CHICO', 302, 302);
    ctx.fillText('CHICA', 778, 302);

    // Subtle vertical divider between both columns
    ctx.save();
    ctx.strokeStyle = 'rgba(185, 128, 98, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(540, 290);
    ctx.lineTo(540, 868);
    ctx.stroke();
    ctx.restore();

    drawColumnCollage(ctx, chicoImgs, 80, 326, 442, 540);
    drawColumnCollage(ctx, chicaImgs, 558, 326, 442, 540, { squareTop: true });

    // Two clean summary lines
    ctx.fillStyle = '#302322';
    ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    cursorY = drawCenteredWrappedText(
      ctx,
      `Chico: ${chicoItems.map(i => i.name).join(' · ')}`,
      540,
      932,
      880,
      32,
    );
    cursorY = drawCenteredWrappedText(
      ctx,
      `Chica: ${chicaItems.map(i => i.name).join(' · ')}`,
      540,
      cursorY + 12,
      880,
      32,
    );
  } else {
    // Solo collage board (balanced 3-piece or 2-piece layout)
    if (chicoImgs[2]) {
      drawImageCover(ctx, chicoImgs[0], 84, 296, 444, 650, 16);
      drawImageCover(ctx, chicoImgs[1], 558, 296, 438, 356, 16);
      drawImageCover(ctx, chicoImgs[2], 558, 678, 438, 268, 16);
    } else {
      drawImageCover(ctx, chicoImgs[0], 84, 306, 440, 628, 16);
      drawImageCover(ctx, chicoImgs[1], 556, 306, 440, 628, 16);
    }

    ctx.fillStyle = '#302322';
    ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
    cursorY = drawCenteredWrappedText(
      ctx,
      chicoItems.map(i => i.name).join('  ·  '),
      540,
      1022,
      860,
      42,
    );
  }

  // Optional matching palette row
  if (palette) {
    const swatchY = cursorY + (isCouple ? 26 : 26);
    const totalW = palette.colors.length * 46;
    const startX = 540 - totalW / 2 + 23;
    palette.colors.forEach((color, idx) => {
      const cx = startX + idx * 46;
      ctx.beginPath();
      ctx.arc(cx, swatchY, 16, 0, Math.PI * 2);
      ctx.fillStyle = color.hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 35, 34, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.fillStyle = '#634E47';
    ctx.font = '500 22px "DM Sans", system-ui, -apple-system, sans-serif';
    ctx.fillText(`Our palette: ${palette.name}`, 540, swatchY + 46);
  }

  // Footer
  ctx.strokeStyle = 'rgba(185, 128, 98, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(250, 1188);
  ctx.lineTo(830, 1188);
  ctx.stroke();

  ctx.fillStyle = '#412B2D';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Para sa susunod nating munting gala. — Chico', 540, 1236);

  ctx.fillStyle = '#755E57';
  ctx.font = '500 18px "DM Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText('ANG UKAY-UKAY NI CHICO  ·  11:11', 540, 1272);

  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(blob => {
        if (!blob) {
          reject(new Error('Hindi na-export ang PNG image. Pwede mong i-preview ang lookbook card.'));
          return;
        }
        resolve(blob);
      }, 'image/png');
    } catch {
      reject(new Error('Na-block ang image export sa browser na ito. Pwede mo pa ring tingnan ang lookbook card.'));
    }
  });
}

export function triggerBlobDownload(url, filename = KEEPSAKE_FILENAME) {
  if (typeof document === 'undefined' || !url) return false;
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}

export function canShareKeepsakeFiles() {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') return false;
  if (typeof File === 'undefined') return false;
  try {
    const probe = new File(['ok'], KEEPSAKE_FILENAME, { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export async function shareKeepsakeBlob(blob, filename = KEEPSAKE_FILENAME) {
  if (!blob || typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    throw new Error('Hindi available ang share sheet sa browser na ito.');
  }
  const file = new File([blob], filename, { type: 'image/png' });
  if (typeof navigator.canShare === 'function' && !navigator.canShare({ files: [file] })) {
    throw new Error('Hindi supported ang image sharing sa browser na ito.');
  }
  await navigator.share({
    title: "Chica's Choice — Ang Ukay-Ukay ni Chico",
    text: "Styled by CHICAAAA · Ang Ukay-Ukay ni Chico (11:11)",
    files: [file],
  });
}
