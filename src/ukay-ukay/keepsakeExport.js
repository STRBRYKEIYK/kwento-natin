import {
  KEEPSAKE_CAPTIONS,
  KEEPSAKE_THEME_BY_ID,
  resolveSelection,
} from './wardrobeData.js';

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

function drawImageCover(ctx, img, x, y, w, h, radius = 12, matColor = '#FFFFFF') {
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

  // Polaroid editorial mat frame
  ctx.save();
  ctx.shadowColor = 'rgba(20, 11, 10, 0.16)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = matColor;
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
  ctx.strokeStyle = 'rgba(185, 128, 98, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawCropTicks(ctx, x, y, w, h, len, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(x - 1, y + len);
  ctx.lineTo(x - 1, y - 1);
  ctx.lineTo(x + len, y - 1);
  // Top-right
  ctx.moveTo(x + w - len, y - 1);
  ctx.lineTo(x + w + 1, y - 1);
  ctx.lineTo(x + w + 1, y + len);
  // Bottom-left
  ctx.moveTo(x - 1, y + h - len);
  ctx.lineTo(x - 1, y + h + 1);
  ctx.lineTo(x + len, y + h + 1);
  // Bottom-right
  ctx.moveTo(x + w - len, y + h + 1);
  ctx.lineTo(x + w + 1, y + h + 1);
  ctx.lineTo(x + w + 1, y + h - len);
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

function drawPaletteTile(ctx, palette, theme, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = theme.tileBg;
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (palette) {
    const pad = 16;
    const barGap = 8;
    const barAreaH = Math.round(h * 0.56);
    const barW = (w - pad * 2 - barGap * (palette.colors.length - 1)) / palette.colors.length;
    palette.colors.forEach((color, idx) => {
      ctx.fillStyle = color.hex;
      drawRoundedRect(ctx, x + pad + idx * (barW + barGap), y + pad, barW, barAreaH, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 35, 34, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(palette.name, x + w / 2, y + pad + barAreaH + 30);

    ctx.fillStyle = theme.sub;
    ctx.font = 'italic 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('C ♥ C', x + w / 2, y + h - 18);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.sub;
    ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('C ♥ C', x + w / 2, y + h / 2 - 4);
    ctx.fillStyle = theme.muted;
    ctx.font = '500 13px "DM Sans", system-ui, sans-serif';
    ctx.fillText('11:11 EDITION', x + w / 2, y + h / 2 + 26);
  }
  ctx.restore();
}

function drawEditionStampTile(ctx, palette, theme, x, y, w, h) {
  const isDoomsday = palette?.id === 'doomsday-green';
  ctx.save();
  ctx.fillStyle = isDoomsday ? '#1F3D2B' : theme.tileBg;
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = isDoomsday ? 'rgba(245, 239, 228, 0.28)' : theme.innerBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = isDoomsday ? '#C9D8C5' : theme.muted;
  ctx.font = '600 13px ui-monospace, Menlo, monospace';
  ctx.fillText(isDoomsday ? 'WED · DEC 23' : 'ISSUE NO.', x + w / 2, y + Math.round(h * 0.36));

  ctx.fillStyle = isDoomsday ? '#F5EFE4' : theme.ink;
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(isDoomsday ? 'DOOMSDAY' : '11:11', x + w / 2, y + Math.round(h * 0.56));

  ctx.fillStyle = isDoomsday ? '#C9D8C5' : theme.sub;
  ctx.font = 'italic 19px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(isDoomsday ? 'Cinema Date' : '20 Dec 2026', x + w / 2, y + Math.round(h * 0.72));
  ctx.restore();
}

function drawChicoColumn(ctx, imgs, palette, theme, startX, startY, colW, colH, topIsSquare = false) {
  const gap = 16;
  const matColor = theme.mat;
  if (topIsSquare) {
    if (imgs.length === 1) {
      const size = 350;
      const dx = startX + Math.round((colW - size) / 2);
      drawImageCover(ctx, imgs[0], dx, startY, size, size, 12, matColor);
      drawEditionStampTile(ctx, palette, theme, dx, startY + size + gap, size, colH - size - gap);
    } else if (imgs.length === 2) {
      const size = 276;
      const dx = startX + Math.round((colW - size) / 2);
      const row2H = colH - size - gap;
      drawImageCover(ctx, imgs[0], dx, startY, size, size, 12, matColor);
      drawImageCover(ctx, imgs[1], startX, startY + size + gap, row2H, row2H, 12, matColor);
      drawEditionStampTile(ctx, palette, theme, startX + row2H + gap, startY + size + gap, colW - row2H - gap, row2H);
    } else {
      const row1H = 268;
      const topW = 268;
      const botW = colW - topW - gap;
      const row2Y = startY + row1H + gap;
      const row2H = colH - row1H - gap;
      drawImageCover(ctx, imgs[0], startX, startY, topW, row1H, 12, matColor);
      drawImageCover(ctx, imgs[1], startX + topW + gap, startY, botW, row1H, 12, matColor);
      drawImageCover(ctx, imgs[2], startX, row2Y, row2H, row2H, 12, matColor);
      drawEditionStampTile(ctx, palette, theme, startX + row2H + gap, row2Y, colW - row2H - gap, row2H);
    }
    return;
  }
  if (imgs.length === 1) {
    drawImageCover(ctx, imgs[0], startX + 36, startY, colW - 72, colH, 12, matColor);
  } else if (imgs.length === 2) {
    const halfW = (colW - gap) / 2;
    drawImageCover(ctx, imgs[0], startX, startY, halfW, colH, 12, matColor);
    drawImageCover(ctx, imgs[1], startX + halfW + gap, startY, halfW, colH, 12, matColor);
  } else {
    const leftW = 232;
    const rightW = colW - leftW - gap;
    const topH = Math.round(colH * 0.56);
    const botH = colH - topH - gap;
    drawImageCover(ctx, imgs[0], startX, startY, leftW, colH, 12, matColor);
    drawImageCover(ctx, imgs[1], startX + leftW + gap, startY, rightW, topH, 12, matColor);
    drawImageCover(ctx, imgs[2], startX + leftW + gap, startY + topH + gap, rightW, botH, 12, matColor);
  }
}

function drawChicaColumn(ctx, imgs, palette, theme, startX, startY, colW, colH) {
  const gap = 16;
  const matColor = theme.mat;
  if (imgs.length === 1) {
    const dressSize = 350;
    const dx = startX + Math.round((colW - dressSize) / 2);
    drawImageCover(ctx, imgs[0], dx, startY, dressSize, dressSize, 12, matColor);
    drawPaletteTile(ctx, palette, theme, dx, startY + dressSize + gap, dressSize, colH - dressSize - gap);
  } else if (imgs.length === 2) {
    const dressSize = 276;
    const dx = startX + Math.round((colW - dressSize) / 2);
    const row2H = colH - dressSize - gap;
    const extraW = row2H;
    drawImageCover(ctx, imgs[0], dx, startY, dressSize, dressSize, 12, matColor);
    drawImageCover(ctx, imgs[1], startX, startY + dressSize + gap, extraW, row2H, 12, matColor);
    drawPaletteTile(ctx, palette, theme, startX + extraW + gap, startY + dressSize + gap, colW - extraW - gap, row2H);
  } else {
    // Zero-crop symmetrical magazine layout:
    // Row 1: 1:1 Top (268×268) + 2:3 Bottom (158×268)
    // Row 2: 1:1 Shoes/Bag (216×216) + Editorial Swatch Card (210×216)
    const row1H = 268;
    const topW = 268;
    const botW = colW - topW - gap;
    const row2Y = startY + row1H + gap;
    const row2H = colH - row1H - gap;
    const extraW = row2H;
    const tileW = colW - extraW - gap;
    drawImageCover(ctx, imgs[0], startX, startY, topW, row1H, 12, matColor);
    drawImageCover(ctx, imgs[1], startX + topW + gap, startY, botW, row1H, 12, matColor);
    drawImageCover(ctx, imgs[2], startX, row2Y, extraW, row2H, 12, matColor);
    drawPaletteTile(ctx, palette, theme, startX + extraW + gap, row2Y, tileW, row2H);
  }
}

function drawCreditColumn(ctx, label, items, theme, x, startY, maxW) {
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.sub;
  ctx.font = '700 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText(label, x, startY);

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, startY + 10);
  ctx.lineTo(x + maxW, startY + 10);
  ctx.stroke();

  let y = startY + 42;
  items.forEach((item, idx) => {
    ctx.fillStyle = theme.muted;
    ctx.font = '600 16px ui-monospace, Menlo, monospace';
    ctx.fillText(String(idx + 1).padStart(2, '0'), x, y);

    ctx.fillStyle = theme.ink;
    ctx.font = '600 23px "Cormorant Garamond", Georgia, serif';
    const text = item.name;
    let display = text;
    while (ctx.measureText(display).width > maxW - 38 && display.length > 4) {
      display = `${display.slice(0, -2)}…`;
    }
    ctx.fillText(display, x + 36, y);
    y += 38;
  });
}

export async function renderKeepsakeBlob(
  selection,
  { theme: themeId = 'ivory', caption = KEEPSAKE_CAPTIONS[0] } = {},
) {
  const { top, bottom, finalTouch, palette, chica } = resolveSelection(selection);
  if (!top) {
    throw new Error('Pili ka muna ng top bago gumawa ng lookbook card, ASAWAAAA.');
  }
  if (typeof document === 'undefined') {
    throw new Error('Hindi available ang image export sa browser na ito.');
  }

  const theme = KEEPSAKE_THEME_BY_ID[themeId] || KEEPSAKE_THEME_BY_ID.ivory;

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

  // Paper base + warm radial studio wash
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, KEEPSAKE_WIDTH, KEEPSAKE_HEIGHT);

  const wash = ctx.createRadialGradient(540, 170, 50, 540, 660, 780);
  wash.addColorStop(0, theme.washA);
  wash.addColorStop(1, theme.washB);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, KEEPSAKE_WIDTH, KEEPSAKE_HEIGHT);

  // Double hairline frame + corner crop ticks
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, KEEPSAKE_WIDTH - 68, KEEPSAKE_HEIGHT - 68);

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(50, 50, KEEPSAKE_WIDTH - 100, KEEPSAKE_HEIGHT - 100);
  drawCropTicks(ctx, 50, 50, KEEPSAKE_WIDTH - 100, KEEPSAKE_HEIGHT - 100, 18, theme.accent);

  const isCouple = chica.active && chicaImgs.length > 0;
  const isDoomsday = palette?.id === 'doomsday-green';

  // Micro masthead bar
  ctx.font = '600 16px ui-monospace, Menlo, monospace';
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText('ISSUE NO. 11:11', 80, 96);
  ctx.textAlign = 'center';
  ctx.fillText('20 DEC 2026', 540, 96);
  ctx.textAlign = 'right';
  ctx.fillText('FOR CHICAAAA', 1000, 96);

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, 112);
  ctx.lineTo(1000, 112);
  ctx.stroke();

  // Main masthead title
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.ink;
  ctx.font = '600 76px "Cormorant Garamond", Georgia, "Times New Roman", serif';
  ctx.fillText(isCouple ? 'CHICO & CHICA' : "CHICA'S CHOICE", 540, 186);

  ctx.fillStyle = theme.sub;
  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    isCouple ? "Chica's Choice  ·  Couple Lookbook" : 'Styled by CHICAAAA',
    540,
    224,
  );

  let spreadY = 296;
  if (isDoomsday) {
    const pillW = 336;
    const pillH = 34;
    ctx.fillStyle = '#3D5A45';
    drawRoundedRect(ctx, 540 - pillW / 2, 240, pillW, pillH, 17);
    ctx.fill();
    ctx.fillStyle = '#F5EFE4';
    ctx.font = '700 15px "DM Sans", system-ui, sans-serif';
    ctx.fillText('WED · AVENGERS: DOOMSDAY', 540, 263);
    spreadY = 324;
  }

  let footerTopY = 1140;

  if (isCouple) {
    ctx.font = '700 16px ui-monospace, Menlo, monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText('LOOK 01 · CHICO', 80, spreadY - 12);
    ctx.fillText('LOOK 02 · CHICA', 558, spreadY - 12);

    ctx.save();
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(540, spreadY - 26);
    ctx.lineTo(540, spreadY + 500);
    ctx.stroke();
    ctx.restore();

    drawChicoColumn(ctx, chicoImgs, palette, theme, 80, spreadY, 442, 500, Boolean(top?.isSquare));
    drawChicaColumn(ctx, chicaImgs, palette, theme, 558, spreadY, 442, 500);

    // Structured two-column editorial look credits
    const creditsY = spreadY + 552;
    drawCreditColumn(ctx, 'CHICO', chicoItems, theme, 80, creditsY, 430);
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(540, creditsY - 10);
    ctx.lineTo(540, creditsY + 130);
    ctx.stroke();
    drawCreditColumn(ctx, 'CHICA', chicaItems, theme, 570, creditsY, 430);
    footerTopY = creditsY + 168;
  } else {
    const soloY = spreadY + 6;
    if (top?.isSquare) {
      drawChicoColumn(ctx, chicoImgs, palette, theme, 290, soloY, 500, 560, true);
    } else if (chicoImgs[2]) {
      drawImageCover(ctx, chicoImgs[0], 84, soloY, 444, 610, 14, theme.mat);
      drawImageCover(ctx, chicoImgs[1], 558, soloY, 438, 336, 14, theme.mat);
      drawImageCover(ctx, chicoImgs[2], 558, soloY + 354, 438, 256, 14, theme.mat);
    } else {
      drawImageCover(ctx, chicoImgs[0], 84, soloY, 440, 610, 14, theme.mat);
      drawImageCover(ctx, chicoImgs[1], 556, soloY, 440, 610, 14, theme.mat);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
    const nextY = drawCenteredWrappedText(
      ctx,
      chicoItems.map(i => i.name).join('  ·  '),
      540,
      soloY + 668,
      880,
      36,
    );

    if (palette) {
      const swY = nextY + 16;
      const dotsW = palette.colors.length * 36 - 12;
      const startX = 540 - dotsW / 2;
      palette.colors.forEach((color, idx) => {
        ctx.beginPath();
        ctx.arc(startX + idx * 36 + 12, swY, 12, 0, Math.PI * 2);
        ctx.fillStyle = color.hex;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(48, 35, 34, 0.2)';
        ctx.stroke();
      });
      ctx.fillStyle = theme.muted;
      ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`Our palette: ${palette.name}`, 540, swY + 38);
    }
    footerTopY = 1168;
  }

  // Footer colophon
  const footY = Math.min(Math.max(footerTopY, 1140), 1200);
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(140, footY);
  ctx.lineTo(940, footY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.ink;
  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(caption, 540, footY + 46);

  ctx.fillStyle = theme.muted;
  ctx.font = '600 15px ui-monospace, Menlo, monospace';
  ctx.fillText('ANG UKAY-UKAY NI CHICO  ·  11:11  ·  STYLED BY CHICAAAA', 540, footY + 82);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => {
        if (blob) resolve(blob);
        else reject(new Error('Hindi nagawa ang PNG file sa device na ito.'));
      },
      'image/png',
      1,
    );
  });
}

export function triggerBlobDownload(url, filename = KEEPSAKE_FILENAME) {
  if (typeof document === 'undefined' || !url) return false;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function canShareKeepsakeFiles() {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  if (typeof navigator.canShare !== 'function') return false;
  try {
    const sample = new File([new Uint8Array([1])], KEEPSAKE_FILENAME, { type: 'image/png' });
    return navigator.canShare({ files: [sample] });
  } catch {
    return false;
  }
}

export async function shareKeepsakeBlob(blob, filename = KEEPSAKE_FILENAME) {
  if (!canShareKeepsakeFiles()) {
    throw new Error('Hindi available ang direct file sharing sa browser na ito.');
  }
  const file = new File([blob], filename, { type: 'image/png' });
  await navigator.share({
    title: "Chica's Choice — Ang Ukay-Ukay ni Chico",
    files: [file],
  });
}
