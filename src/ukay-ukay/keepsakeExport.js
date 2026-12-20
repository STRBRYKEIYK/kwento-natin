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
  // Soft physical paper mat shadow
  ctx.shadowColor = 'rgba(48, 35, 34, 0.14)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#F6ECE0';
  drawRoundedRect(ctx, x - 6, y - 6, w + 12, h + 12, radius + 4);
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

export async function renderKeepsakeBlob(selection) {
  const { top, bottom, finalTouch, palette } = resolveSelection(selection);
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

  const imageList = [top.image, bottom.image];
  if (finalTouch) imageList.push(finalTouch.image);
  const loaded = await Promise.all(imageList.map(loadImage));
  const [topImg, bottomImg, shoeImg] = loaded;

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

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = '#755E57';
  ctx.font = '500 21px "DM Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText('20 DEC 2026  ·  11:11', 540, 114);

  ctx.fillStyle = '#302322';
  ctx.font = '600 72px "Cormorant Garamond", Georgia, "Times New Roman", serif';
  ctx.fillText("CHICA'S CHOICE", 540, 192);

  ctx.fillStyle = '#9C534E';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Styled by CHICAAAA', 540, 234);

  // Divider
  ctx.strokeStyle = 'rgba(185, 128, 98, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 260);
  ctx.lineTo(860, 260);
  ctx.stroke();

  // Collage board (balanced 3-piece or 2-piece layout)
  if (shoeImg) {
    drawImageCover(ctx, topImg, 84, 296, 444, 650, 16);
    drawImageCover(ctx, bottomImg, 558, 296, 438, 356, 16);
    drawImageCover(ctx, shoeImg, 558, 678, 438, 268, 16);
  } else {
    drawImageCover(ctx, topImg, 84, 306, 440, 628, 16);
    drawImageCover(ctx, bottomImg, 556, 306, 440, 628, 16);
  }

  // Piece labels beneath collage
  const itemNames = [top.name, bottom.name];
  if (finalTouch) itemNames.push(finalTouch.name);

  ctx.fillStyle = '#302322';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  let cursorY = drawCenteredWrappedText(ctx, itemNames.join('  ·  '), 540, 1022, 860, 42);

  // Optional matching palette row
  if (palette) {
    const swatchY = cursorY + 26;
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
