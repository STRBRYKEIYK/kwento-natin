import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIBLE_BOOKMARKS,
  BIBLE_META,
  FAMILY_RECORD,
  FINAL_LETTER,
  HANDWRITTEN_DEDICATION,
} from './familyBibleData.js';

const PAGE_TEX_W = 1024;
const PAGE_TEX_H = 1360;
const PAGE_CANVAS_W = 768;
const PAGE_CANVAS_H = 1024;

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawParchmentBase(ctx, isLeft) {
  const w = 1024;
  const h = 1360;

  // Warm cream cotton-rag paper
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (isLeft) {
    grad.addColorStop(0, '#eee2cb');
    grad.addColorStop(0.14, '#faf3e4');
    grad.addColorStop(0.76, '#f6ecda');
    grad.addColorStop(0.94, '#e0d0b2');
    grad.addColorStop(1, '#bca684');
  } else {
    grad.addColorStop(0, '#bca684');
    grad.addColorStop(0.06, '#e0d0b2');
    grad.addColorStop(0.24, '#f6ecda');
    grad.addColorStop(0.86, '#faf3e4');
    grad.addColorStop(1, '#eee2cb');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle cotton paper grain speckles
  ctx.fillStyle = 'rgba(130, 100, 62, 0.032)';
  for (let i = 0; i < 900; i += 1) {
    const x = Math.abs((Math.sin(i * 19.13) * 43758.5453) % 1) * w;
    const y = Math.abs((Math.sin(i * 91.7) * 43758.5453) % 1) * h;
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawRunningHead(ctx, leftText, rightText) {
  ctx.save();
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#84705e';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(leftText, 86, 86);
  ctx.textAlign = 'right';
  ctx.fillText(rightText, 1024 - 86, 86);

  ctx.strokeStyle = 'rgba(143, 105, 38, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 114);
  ctx.lineTo(1024 - 86, 114);
  ctx.stroke();
  ctx.restore();
}

function drawCrest(ctx, cx, cy, radius, strokeColor = '#8f6926') {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius * 0.65);
  ctx.lineTo(cx, cy + radius * 0.65);
  ctx.moveTo(cx - radius * 0.42, cy - radius * 0.16);
  ctx.lineTo(cx + radius * 0.42, cy - radius * 0.16);
  ctx.stroke();
  ctx.restore();
}

function drawPageContent(canvas, spreadIdx, side, state) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Render using our 1024x1360 logical design coordinates scaled smoothly onto PAGE_CANVAS_W x PAGE_CANVAS_H
  ctx.setTransform(PAGE_CANVAS_W / PAGE_TEX_W, 0, 0, PAGE_CANVAS_H / PAGE_TEX_H, 0, 0);

  const isLeft = side === 'left';
  drawParchmentBase(ctx, isLeft);

  const padX = 90;
  const maxW = PAGE_TEX_W - padX * 2;

  // SPREAD 0: EX LIBRIS & HANDWRITTEN DEDICATION
  if (spreadIdx === 0) {
    if (isLeft) {
      // Marbled tint wash
      for (let i = 0; i < 28; i += 1) {
        ctx.strokeStyle =
          i % 3 === 0
            ? 'rgba(139, 38, 53, 0.08)'
            : i % 3 === 1
              ? 'rgba(180, 134, 54, 0.11)'
              : 'rgba(66, 44, 30, 0.06)';
        ctx.lineWidth = 12 + (i % 4) * 6;
        ctx.beginPath();
        for (let x = 0; x <= PAGE_TEX_W; x += 32) {
          const y = i * 52 + Math.sin(x * 0.012 + i * 0.5) * 44;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Heirloom Bookplate Frame
      ctx.fillStyle = 'rgba(250, 244, 232, 0.94)';
      ctx.fillRect(130, 220, PAGE_TEX_W - 260, 900);
      ctx.strokeStyle = '#9c752f';
      ctx.lineWidth = 4;
      ctx.strokeRect(130, 220, PAGE_TEX_W - 260, 900);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(148, 238, PAGE_TEX_W - 296, 864);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8f6926';
      ctx.font = '600 24px "Cinzel", Georgia, serif';
      ctx.fillText('E X   L I B R I S', PAGE_TEX_W / 2, 326);

      drawCrest(ctx, PAGE_TEX_W / 2, 488, 86, '#8f6926');

      ctx.fillStyle = '#7c6552';
      ctx.font = '600 20px "DM Sans", sans-serif';
      ctx.fillText(HANDWRITTEN_DEDICATION.bookplateSub, PAGE_TEX_W / 2, 650);

      ctx.fillStyle = '#261d17';
      ctx.font = '600 54px "Cinzel", Georgia, serif';
      ctx.fillText(BIBLE_META.coverNames, PAGE_TEX_W / 2, 742);

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(HANDWRITTEN_DEDICATION.bookplateFor, PAGE_TEX_W / 2, 826);

      ctx.fillStyle = '#8f6926';
      ctx.font = '400 24px "Courier Prime", monospace';
      ctx.fillText(HANDWRITTEN_DEDICATION.bookplateDate, PAGE_TEX_W / 2, 972);
    } else {
      drawRunningHead(ctx, 'DEDICATION', 'PAGE I');

      ctx.textAlign = 'left';
      ctx.fillStyle = '#3d2419';
      ctx.font = '600 56px "Caveat", cursive';
      ctx.fillText(HANDWRITTEN_DEDICATION.salutation, padX, 235);

      let y = 328;
      ctx.fillStyle = '#2e2018';
      ctx.font = '500 40px "Caveat", cursive';
      for (const para of HANDWRITTEN_DEDICATION.paragraphs) {
        const lines = wrapTextLines(ctx, para, maxW);
        for (const line of lines) {
          ctx.fillText(line, padX, y);
          y += 50;
        }
        y += 28;
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = '#6b282c';
      ctx.font = '600 48px "Caveat", cursive';
      ctx.fillText(HANDWRITTEN_DEDICATION.signature, PAGE_TEX_W - padX, y + 30);

      ctx.fillStyle = '#8a745f';
      ctx.font = '400 21px "DM Sans", sans-serif';
      ctx.fillText('Pindutin ang kanang pahina o ang mga laso sa ibaba →', PAGE_TEX_W - padX, PAGE_TEX_H - 72);
    }
    return;
  }

  // SPREADS 1–5: FIVE SILK RIBBON BOOKMARKS
  if (spreadIdx >= 1 && spreadIdx <= BIBLE_BOOKMARKS.length) {
    const bm = BIBLE_BOOKMARKS[spreadIdx - 1];
    const isHighlighted = Boolean(state.highlightedMap?.[bm.id]);

    if (isLeft) {
      // Top silk ribbon strip peeking over top of page
      ctx.fillStyle = bm.ribbonColor;
      ctx.fillRect(102, 0, 36, 52);

      drawRunningHead(ctx, bm.bookLabel, bm.chapterLabel);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#8f6926';
      ctx.font = '600 20px "DM Sans", sans-serif';
      ctx.fillText(`BOOKMARK ${bm.number} · NASB 2020`, padX, 184);

      ctx.fillStyle = '#261d17';
      ctx.font = '600 54px "Cinzel", Georgia, serif';
      ctx.fillText(bm.reference, padX, 250);

      let cursorY = 306;
      if (bm.superscription) {
        ctx.fillStyle = '#766150';
        ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(bm.superscription, padX, cursorY);
        cursorY += 56;
      }

      // Combine full passage text with drop cap
      const fullVerseText = bm.verses
        .map((v, i) => {
          const numPrefix = i > 0 ? `${v.num} ` : '';
          if (v.highlight && i === 0 && bm.id === 'kinabukasan') {
            return `${numPrefix}${v.highlight}${v.text}`;
          }
          return `${numPrefix}${v.text || ''}${v.highlight || ''}`;
        })
        .join('');

      // Illuminated Drop Cap
      ctx.fillStyle = '#8f6926';
      ctx.font = '600 132px "Cinzel", Georgia, serif';
      ctx.fillText(bm.dropCap, padX, cursorY + 96);

      // Render lines wrapping beside the drop cap for first 2 lines
      ctx.font = '500 38px "Cormorant Garamond", Georgia, serif';
      const words = fullVerseText.split(/\s+/);
      let line = '';
      let lineIdx = 0;
      let y = cursorY + 26;

      const flushLine = (textStr, xStart, yPos) => {
        if (isHighlighted) {
          const highlightPhrase = bm.verses.find((v) => v.highlight)?.highlight || '';
          const keyToken = highlightPhrase.split(' ').slice(0, 3).join(' ');
          if (keyToken && textStr.includes(keyToken.replace(/^nless/, 'nless'))) {
            ctx.fillStyle = 'rgba(224, 178, 76, 0.34)';
            ctx.fillRect(xStart - 4, yPos - 30, ctx.measureText(textStr).width + 8, 40);
          }
        }
        ctx.fillStyle = '#241b15';
        ctx.fillText(textStr, xStart, yPos);
      };

      for (const word of words) {
        const indent = lineIdx < 2 ? 112 : 0;
        const limit = maxW - indent;
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > limit && line) {
          flushLine(line, padX + indent, y);
          y += 54;
          lineIdx += 1;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        const indent = lineIdx < 2 ? 112 : 0;
        flushLine(line, padX + indent, y);
        y += 54;
      }

      // Gold highlight wash over key line when toggled
      if (isHighlighted) {
        ctx.save();
        ctx.fillStyle = 'rgba(218, 170, 68, 0.22)';
        ctx.fillRect(padX - 8, cursorY - 12, maxW + 16, y - cursorY + 12);
        ctx.strokeStyle = 'rgba(176, 128, 36, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(padX - 8, cursorY - 12, maxW + 16, y - cursorY + 12);
        ctx.restore();
      }

      // Handwritten Margin Note Card near bottom
      const noteY = PAGE_TEX_H - 255;
      ctx.fillStyle = 'rgba(232, 218, 192, 0.65)';
      ctx.fillRect(padX, noteY, maxW, 138);
      ctx.fillStyle = bm.ribbonColor;
      ctx.fillRect(padX, noteY, 7, 138);

      ctx.fillStyle = '#4b3526';
      ctx.font = '500 36px "Caveat", cursive';
      const noteLines = wrapTextLines(ctx, `✦  ${bm.marginNote}`, maxW - 54);
      let ny = noteY + 54;
      for (const nl of noteLines) {
        ctx.fillText(nl, padX + 28, ny);
        ny += 44;
      }
    } else {
      drawRunningHead(ctx, bm.themeTitle.toUpperCase(), `BOOKMARK ${bm.number} / 05`);

      // Theme Crest Circle
      ctx.fillStyle = bm.ribbonColor;
      ctx.beginPath();
      ctx.arc(padX + 44, 216, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#faf3e4';
      ctx.font = '600 34px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bm.number, padX + 44, 218);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#261d17';
      ctx.font = '600 44px "Cinzel", Georgia, serif';
      ctx.fillText(bm.themeTitle, padX + 114, 200);

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(bm.themeSubtitle, padX + 114, 246);

      // Divider
      ctx.strokeStyle = 'rgba(143, 105, 38, 0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, 304);
      ctx.lineTo(PAGE_TEX_W - padX, 304);
      ctx.stroke();

      // Biblical Meaning
      ctx.fillStyle = '#8f6926';
      ctx.font = '700 20px "DM Sans", sans-serif';
      ctx.fillText(bm.meaningHeading.toUpperCase(), padX, 358);

      ctx.fillStyle = '#2c2119';
      ctx.font = '500 33px "Cormorant Garamond", Georgia, serif';
      let y = 408;
      for (const line of wrapTextLines(ctx, bm.meaning, maxW)) {
        ctx.fillText(line, padX, y);
        y += 46;
      }

      // Personal Relationship Reflection Card
      const boxY = Math.max(y + 38, 725);
      const boxH = PAGE_TEX_H - boxY - 90;
      ctx.fillStyle = 'rgba(232, 218, 192, 0.58)';
      ctx.fillRect(padX - 10, boxY, maxW + 20, boxH);
      ctx.strokeStyle = 'rgba(143, 105, 38, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(padX - 10, boxY, maxW + 20, boxH);

      ctx.fillStyle = '#8f6926';
      ctx.font = '700 20px "DM Sans", sans-serif';
      ctx.fillText(bm.reflectionHeading.toUpperCase(), padX + 20, boxY + 46);

      ctx.fillStyle = '#2c2119';
      ctx.font = '500 33px "Cormorant Garamond", Georgia, serif';
      let ry = boxY + 94;
      for (const line of wrapTextLines(ctx, bm.reflection, maxW - 40)) {
        ctx.fillText(line, padX + 20, ry);
        ry += 45;
      }
    }
    return;
  }

  // SPREAD 6: THE HIDDEN UNFINISHED FAMILY RECORD
  if (spreadIdx === 6) {
    if (isLeft) {
      drawRunningHead(ctx, 'FAMILY RECORD', 'UNWRITTEN PAGE');

      drawCrest(ctx, PAGE_TEX_W / 2, 430, 118, '#8f6926');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#261d17';
      ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
      const qLines = wrapTextLines(ctx, FAMILY_RECORD.leftCrestVerse, maxW - 80);
      let y = 640;
      for (const line of qLines) {
        ctx.fillText(line, PAGE_TEX_W / 2, y);
        y += 58;
      }

      ctx.fillStyle = '#8f6926';
      ctx.font = '600 22px "Cinzel", Georgia, serif';
      ctx.fillText(FAMILY_RECORD.leftCrestRef, PAGE_TEX_W / 2, y + 36);

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
      const nLines = wrapTextLines(
        ctx,
        'Isang pahinang inilaan para sa araw na itatalaga ng Panginoon.',
        maxW - 140
      );
      let ny = y + 130;
      for (const nl of nLines) {
        ctx.fillText(nl, PAGE_TEX_W / 2, ny);
        ny += 44;
      }
    } else {
      // Victorian Double Ornamental Border
      ctx.strokeStyle = '#9c752f';
      ctx.lineWidth = 4;
      ctx.strokeRect(86, 86, PAGE_TEX_W - 172, PAGE_TEX_H - 172);
      ctx.lineWidth = 1.8;
      ctx.strokeRect(104, 104, PAGE_TEX_W - 208, PAGE_TEX_H - 208);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8f6926';
      ctx.font = '600 24px "Cinzel", Georgia, serif';
      ctx.fillText('O U R   F A M I L Y   B I B L E', PAGE_TEX_W / 2, 214);

      ctx.fillStyle = '#261d17';
      ctx.font = '600 66px "Cinzel", Georgia, serif';
      ctx.fillText(FAMILY_RECORD.familyName, PAGE_TEX_W / 2, 300);

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(FAMILY_RECORD.subtitle, PAGE_TEX_W / 2, 368);

      let fy = 490;
      for (const field of FAMILY_RECORD.fields) {
        ctx.fillStyle = '#84705e';
        ctx.font = '600 22px "DM Sans", sans-serif';
        ctx.fillText(field.label, PAGE_TEX_W / 2, fy);

        if (field.unwritten) {
          ctx.save();
          ctx.strokeStyle = 'rgba(160, 120, 44, 0.72)';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 10]);
          ctx.beginPath();
          ctx.moveTo(220, fy + 76);
          ctx.lineTo(PAGE_TEX_W - 220, fy + 76);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = '#2d1e15';
          ctx.font = '600 62px "Caveat", cursive';
          ctx.fillText(field.value, PAGE_TEX_W / 2, fy + 64);

          ctx.strokeStyle = 'rgba(143, 105, 38, 0.42)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(220, fy + 86);
          ctx.lineTo(PAGE_TEX_W - 220, fy + 86);
          ctx.stroke();
        }
        fy += 172;
      }

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
      const bLines = wrapTextLines(ctx, FAMILY_RECORD.blessing, maxW - 140);
      let by = 1044;
      for (const bl of bLines) {
        ctx.fillText(bl, PAGE_TEX_W / 2, by);
        by += 44;
      }

      ctx.fillStyle = '#8f6926';
      ctx.font = '600 24px "Courier Prime", monospace';
      ctx.fillText(FAMILY_RECORD.dateStamp, PAGE_TEX_W / 2, 1188);
    }
    return;
  }

  // SPREAD 7: THE WAX-SEALED FINAL LETTER
  if (spreadIdx === 7) {
    if (isLeft) {
      drawRunningHead(ctx, 'TUCKED INSIDE THE BACK COVER', 'SPECIAL 11:11');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8f6926';
      ctx.font = '700 22px "DM Sans", sans-serif';
      ctx.fillText('ANG HULING LIHAM', PAGE_TEX_W / 2, 390);

      ctx.fillStyle = '#261d17';
      ctx.font = '600 46px "Cinzel", Georgia, serif';
      const titleLines = wrapTextLines(ctx, FINAL_LETTER.heading, maxW - 100);
      let ty = 468;
      for (const tl of titleLines) {
        ctx.fillText(tl, PAGE_TEX_W / 2, ty);
        ty += 62;
      }

      drawCrest(ctx, PAGE_TEX_W / 2, ty + 90, 62, '#8f6926');

      ctx.fillStyle = '#5c4b3e';
      ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
      const promptMsg = state.letterUnsealed
        ? 'Salamat sa pagbabasa ng bawat pahina, asawa ko. Laging nandito ang Bibliyang ito sa Library natin.'
        : 'May isang nakatiklop na liham na nakaipit sa likod ng Bibliya. Pindutin ang pulang wax seal sa kanan upang buksan.';
      let py = ty + 220;
      for (const pl of wrapTextLines(ctx, promptMsg, maxW - 120)) {
        ctx.fillText(pl, PAGE_TEX_W / 2, py);
        py += 46;
      }

      ctx.fillStyle = '#8f6926';
      ctx.font = '600 24px "Courier Prime", monospace';
      ctx.fillText(BIBLE_META.dateStamp, PAGE_TEX_W / 2, 1180);
    } else if (!state.letterUnsealed) {
      // Folded cream envelope resting on the right page (3D wax seal sits right on top of it!)
      ctx.fillStyle = '#f2e6cf';
      ctx.fillRect(110, 260, PAGE_TEX_W - 220, 740);
      ctx.strokeStyle = 'rgba(143, 105, 38, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(110, 260, PAGE_TEX_W - 220, 740);

      // Envelope triangular flap
      ctx.fillStyle = 'rgba(218, 198, 162, 0.55)';
      ctx.beginPath();
      ctx.moveTo(110, 260);
      ctx.lineTo(PAGE_TEX_W - 110, 260);
      ctx.lineTo(PAGE_TEX_W / 2, 620);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#3d2419';
      ctx.font = '600 48px "Caveat", cursive';
      ctx.fillText('Para sa aking Precious Chicaaaa', PAGE_TEX_W / 2, 420);

      ctx.fillStyle = '#7d1b28';
      ctx.font = '600 24px "Cinzel", Georgia, serif';
      ctx.fillText('PINDUTIN ANG WAX SEAL UPANG BUKSAN', PAGE_TEX_W / 2, 860);
    } else {
      // Full verbatim final letter printed crisply on cotton parchment
      ctx.textAlign = 'left';
      ctx.fillStyle = '#7d1b28';
      ctx.font = '700 24px "Cinzel", Georgia, serif';
      ctx.fillText(FINAL_LETTER.heading, 76, 98);

      ctx.fillStyle = '#261d17';
      ctx.font = '700 22px "DM Sans", sans-serif';
      ctx.fillText(FINAL_LETTER.salutation, 76, 140);

      ctx.font = '500 18.5px "DM Sans", sans-serif';
      let y = 178;
      for (const para of FINAL_LETTER.paragraphs) {
        const lines = wrapTextLines(ctx, para, PAGE_TEX_W - 152);
        for (const line of lines) {
          ctx.fillText(line, 76, y);
          y += 26;
        }
        y += 14;
      }

      ctx.fillStyle = '#8f6926';
      ctx.font = '600 17px "Courier Prime", monospace';
      ctx.fillText(FINAL_LETTER.footerStamp, 76, PAGE_TEX_H - 54);
    }
  }
}

function createCurvedPageGeometry(width, depth, isLeft) {
  const geo = new THREE.PlaneGeometry(width, depth, 28, 4);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    // Distance from the spine edge (0 at spine, 1 at outer fore-edge)
    const u = isLeft ? (width / 2 - x) / width : (x + width / 2) / width;
    // Gentle real-book parabolic arch: dips into spine, crests near u=0.35, settles toward edge
    const arch = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * 0.115 * (1 - u * 0.35);
    pos.setY(i, arch);
  }
  geo.computeVertexNormals();
  return geo;
}

function createWalnutWoodTextures() {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return null;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#2c1910');
  baseGrad.addColorStop(0.5, '#1d100a');
  baseGrad.addColorStop(1, '#27160e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 160; i += 1) {
    const y = (i / 160) * height;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(68, 40, 22, 0.25)' : 'rgba(14, 8, 5, 0.22)';
    ctx.lineWidth = 1 + (i % 4) * 0.9;
    ctx.beginPath();
    bctx.strokeStyle = i % 2 === 0 ? 'rgba(155,155,155,0.22)' : 'rgba(95,95,95,0.22)';
    bctx.lineWidth = ctx.lineWidth;
    bctx.beginPath();

    for (let x = 0; x <= width; x += 16) {
      const wave =
        Math.sin((x / width) * Math.PI * 2 + i * 0.14) * 4.5 +
        Math.sin((x / width) * Math.PI * 5 + i * 0.37) * 1.4;
      if (x === 0) {
        ctx.moveTo(x, y + wave);
        bctx.moveTo(x, y + wave);
      } else {
        ctx.lineTo(x, y + wave);
        bctx.lineTo(x, y + wave);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function createLeatherCoverTextures() {
  const width = 1024;
  const height = 1400;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = width;
  metalCanvas.height = height;
  const mctx = metalCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d');

  if (!ctx || !bctx || !mctx || !rctx) return null;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#4c231a');
  grad.addColorStop(0.45, '#351712');
  grad.addColorStop(1, '#200d0a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);
  mctx.fillStyle = '#080808';
  mctx.fillRect(0, 0, width, height);
  rctx.fillStyle = '#c8c8c8';
  rctx.fillRect(0, 0, width, height);

  // Pebbled full-grain leather bumps
  for (let i = 0; i < 15000; i += 1) {
    const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * width;
    const py = Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1) * height;
    const rad = 1.2 + (i % 3) * 0.9;
    const bright = i % 2 === 0;

    ctx.fillStyle = bright ? 'rgba(110, 56, 38, 0.09)' : 'rgba(14, 5, 3, 0.16)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = bright ? 'rgba(205, 205, 205, 0.28)' : 'rgba(55, 55, 55, 0.28)';
    bctx.beginPath();
    bctx.arc(px, py, rad, 0, Math.PI * 2);
    bctx.fill();
  }

  const padX = 96;
  const padY = 86;
  const frameW = width - padX * 2;
  const frameH = height - padY * 2;

  const stampGold = (drawFn) => {
    const goldGrad = ctx.createLinearGradient(padX, padY, width - padX, height - padY);
    goldGrad.addColorStop(0, '#c89b42');
    goldGrad.addColorStop(0.32, '#fae2a0');
    goldGrad.addColorStop(0.55, '#d6a64c');
    goldGrad.addColorStop(0.78, '#fff0be');
    goldGrad.addColorStop(1, '#a97b2c');

    for (const [targetCtx, style] of [
      [ctx, goldGrad],
      [mctx, '#f2f2f2'],
      [rctx, '#363636'],
      [bctx, '#484848'],
    ]) {
      targetCtx.save();
      targetCtx.strokeStyle = style;
      targetCtx.fillStyle = style;
      drawFn(targetCtx);
      targetCtx.restore();
    }
  };

  stampGold((c) => {
    c.lineWidth = 4.5;
    c.strokeRect(padX, padY, frameW, frameH);
    c.lineWidth = 2;
    c.strokeRect(padX + 24, padY + 24, frameW - 48, frameH - 48);

    c.font = '600 26px "Cinzel", Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('H O L Y   B I B L E   ·   N A S B   2 0 2 0', width / 2, 206);

    const cx = width / 2;
    const cy = 440;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(cx, cy, 108, 0, Math.PI * 2);
    c.stroke();

    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx, cy - 72);
    c.lineTo(cx, cy + 72);
    c.moveTo(cx - 46, cy - 18);
    c.lineTo(cx + 46, cy - 18);
    c.stroke();

    c.font = '600 72px "Cinzel", Georgia, serif';
    c.fillText(BIBLE_META.coverNames, width / 2, 706);

    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(width / 2 - 140, 774);
    c.lineTo(width / 2 + 140, 774);
    c.stroke();

    c.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
    c.fillText('Ang Panginoon ang pundasyon', width / 2, 852);
    c.fillText('ng ating tahanan.', width / 2, 912);

    c.font = '600 22px "Cinzel", Georgia, serif';
    c.fillText('T H E   F E L I P E   F A M I L Y   ·   E S T .   I N   P R A Y E R', width / 2, 1218);
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  return { map, bumpMap, metalnessMap, roughnessMap };
}

function createGiltPagesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#d6af5a';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255, 238, 184, 0.68)' : 'rgba(118, 84, 24, 0.44)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeSceneResources(root) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        materials.add(mat);
        for (const val of Object.values(mat)) {
          if (val && val.isTexture) textures.add(val);
        }
      }
    }
  });
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  for (const t of textures) t.dispose();
}

export default function FamilyBibleScene({
  isOpen = false,
  spreadIndex = 0,
  direction = 1,
  turningKey = 0,
  highlightedMap = {},
  letterUnsealed = false,
  onOpen,
  onNext,
  onPrev,
  onSelectBookmark,
  onUnsealLetter,
  onFallback,
}) {
  const mountRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);
  const [hoverHint, setHoverHint] = useState('');

  // Mutable live state ref read inside animation loop & click raycaster
  const stateRef = useRef({
    isOpen,
    spreadIndex,
    direction,
    turningKey,
    highlightedMap,
    letterUnsealed,
    onOpen,
    onNext,
    onPrev,
    onSelectBookmark,
    onUnsealLetter,
  });

  // Canvas & texture refs so we can repaint pages whenever spread/highlight/seal changes
  const pageRefs = useRef(null);
  const turnAnimRef = useRef({ active: false, start: 0, dir: 1 });

  useEffect(() => {
    const prevTurningKey = stateRef.current.turningKey;
    stateRef.current = {
      isOpen,
      spreadIndex,
      direction,
      turningKey,
      highlightedMap,
      letterUnsealed,
      onOpen,
      onNext,
      onPrev,
      onSelectBookmark,
      onUnsealLetter,
    };

    if (pageRefs.current) {
      const {
        leftCanvas,
        rightCanvas,
        leftTex,
        rightTex,
        waxSealGroup,
      } = pageRefs.current;

      drawPageContent(leftCanvas, spreadIndex, 'left', stateRef.current);
      drawPageContent(rightCanvas, spreadIndex, 'right', stateRef.current);
      leftTex.needsUpdate = true;
      rightTex.needsUpdate = true;

      // Show 3D crimson wax seal only on Spread 7 when letter is still sealed
      waxSealGroup.visible = Boolean(isOpen && spreadIndex === 7 && !letterUnsealed);
    }

    if (turningKey !== prevTurningKey && isOpen) {
      turnAnimRef.current = {
        active: true,
        start: performance.now(),
        dir: direction >= 0 ? 1 : -1,
      };
    }
  }, [
    isOpen,
    spreadIndex,
    direction,
    turningKey,
    highlightedMap,
    letterUnsealed,
    onOpen,
    onNext,
    onPrev,
    onSelectBookmark,
    onUnsealLetter,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    const canvasEl = canvasRef.current;
    if (!container || !canvasEl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      onFallback?.();
      return undefined;
    }

    const gl = renderer.getContext?.();
    if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) {
      renderer.dispose?.();
      onFallback?.();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x160d08, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;

    const initialW = container.clientWidth || 960;
    const initialH = container.clientHeight || 640;
    renderer.setSize(initialW, initialH, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x160d08);
    const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 45);
    camera.position.set(0.35, 4.15, 4.55);
    camera.lookAt(0, 0.22, 0.05);

    // Warm candlelight + overhead reading light + subtle cool rim
    // Keep only the directional light shadow-casting (avoids 6-face point-light cube FBO context loss!)
    const ambient = new THREE.AmbientLight(0xffe9c8, 0.68);
    scene.add(ambient);

    const candleLight = new THREE.PointLight(0xffbd66, 14, 18, 1.45);
    candleLight.position.set(-2.9, 3.8, 2.2);
    candleLight.castShadow = false;
    scene.add(candleLight);

    const readingLight = new THREE.DirectionalLight(0xfff5e2, 1.55);
    readingLight.position.set(2.2, 6.2, 2.4);
    readingLight.castShadow = true;
    readingLight.shadow.mapSize.set(1024, 1024);
    readingLight.shadow.camera.left = -5;
    readingLight.shadow.camera.right = 5;
    readingLight.shadow.camera.top = 5;
    readingLight.shadow.camera.bottom = -5;
    readingLight.shadow.bias = -0.0006;
    scene.add(readingLight);

    const rimLight = new THREE.DirectionalLight(0xa8c2ff, 0.36);
    rimLight.position.set(-3.2, 2.4, -3.6);
    scene.add(rimLight);

    // 1. Dark Walnut Wooden Table Surface
    const woodTextures = createWalnutWoodTextures();
    const table = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: woodTextures?.map || null,
        bumpMap: woodTextures?.bumpMap || null,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.06,
      })
    );
    table.rotation.x = -Math.PI / 2;
    table.receiveShadow = true;
    scene.add(table);

    // Subtle heirloom brass fountain pen resting quietly to the right on the wooden table
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9ae55,
      metalness: 0.9,
      roughness: 0.24,
    });
    const penGroup = new THREE.Group();
    const penBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.036, 1.48, 16),
      new THREE.MeshStandardMaterial({ color: 0x1d1210, roughness: 0.28, metalness: 0.2 })
    );
    penBarrel.rotation.z = Math.PI / 2;
    penBarrel.castShadow = true;
    const penBand = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.09, 16), brassMat);
    penBand.rotation.z = Math.PI / 2;
    penBand.position.x = 0.22;
    const penNib = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.22, 12), brassMat);
    penNib.rotation.z = -Math.PI / 2;
    penNib.position.x = 0.84;
    penGroup.add(penBarrel, penBand, penNib);
    penGroup.position.set(2.95, 0.045, 0.72);
    penGroup.rotation.y = 0.62;
    scene.add(penGroup);

    // 2. Articulated 3D Heirloom Bible Group
    const bibleGroup = new THREE.Group();
    bibleGroup.position.set(0, 0.02, 0.05);
    scene.add(bibleGroup);

    const bookW = 2.28;
    const bookD = 3.06;
    const boardThick = 0.072;
    const maxBlockH = 0.36;

    const leatherTextures = createLeatherCoverTextures();
    const giltTex = createGiltPagesTexture();

    const leatherBaseMat = new THREE.MeshStandardMaterial({
      color: 0x331712,
      bumpMap: leatherTextures?.bumpMap || null,
      bumpScale: 0.016,
      roughness: 0.78,
      metalness: 0.06,
    });

    const frontFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: leatherTextures?.map || null,
      bumpMap: leatherTextures?.bumpMap || null,
      bumpScale: 0.024,
      metalnessMap: leatherTextures?.metalnessMap || null,
      roughnessMap: leatherTextures?.roughnessMap || null,
      metalness: 0.94,
      roughness: 0.92,
    });

    const giltEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf0cf7b,
      map: giltTex || null,
      bumpMap: giltTex || null,
      bumpScale: 0.014,
      metalness: 0.86,
      roughness: 0.28,
    });

    const creamSolidMat = new THREE.MeshStandardMaterial({
      color: 0xf5ebd8,
      roughness: 0.9,
      metalness: 0.02,
    });

    // Center Leather Spine Pivot (at X = 0 when open, shifts smoothly to center when closed)
    const spineMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, bookD, 24, 1, false, Math.PI, Math.PI),
      leatherBaseMat
    );
    spineMesh.rotation.x = Math.PI / 2;
    spineMesh.position.set(0, 0.16, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    bibleGroup.add(spineMesh);

    // 5 Raised Spine Hubs
    for (const hz of [-1.08, -0.54, 0, 0.54, 1.08]) {
      const hub = new THREE.Mesh(
        new THREE.TorusGeometry(0.25, 0.028, 10, 20, Math.PI),
        leatherBaseMat
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(0, 0.16, hz);
      bibleGroup.add(hub);
    }

    // RIGHT HALF (Back leather board + Right Gilt Page Stack + Curved Right Page)
    const rightHalf = new THREE.Group();
    bibleGroup.add(rightHalf);

    const rightBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, boardThick, bookD),
      leatherBaseMat
    );
    rightBoard.position.set(bookW / 2, boardThick / 2, 0);
    rightBoard.castShadow = true;
    rightBoard.receiveShadow = true;
    rightHalf.add(rightBoard);

    const rightStack = new THREE.Mesh(
      new THREE.BoxGeometry(bookW - 0.12, maxBlockH, bookD - 0.14),
      [giltEdgeMat, leatherBaseMat, creamSolidMat, creamSolidMat, giltEdgeMat, giltEdgeMat]
    );
    rightStack.position.set(bookW / 2 - 0.03, boardThick + maxBlockH / 2, 0);
    rightStack.castShadow = true;
    rightStack.receiveShadow = true;
    rightHalf.add(rightStack);

    // Dynamic High-Res Right Page Canvas Texture
    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = PAGE_CANVAS_W;
    rightCanvas.height = PAGE_CANVAS_H;
    drawPageContent(rightCanvas, stateRef.current.spreadIndex, 'right', stateRef.current);
    const rightTex = new THREE.CanvasTexture(rightCanvas);
    rightTex.colorSpace = THREE.SRGBColorSpace;
    rightTex.anisotropy = 8;

    const rightPageMesh = new THREE.Mesh(
      createCurvedPageGeometry(bookW - 0.14, bookD - 0.16, false),
      new THREE.MeshStandardMaterial({
        map: rightTex,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    rightPageMesh.position.set(bookW / 2 - 0.04, boardThick + maxBlockH + 0.006, 0);
    rightPageMesh.receiveShadow = true;
    rightPageMesh.userData = { hitType: 'rightPage' };
    rightHalf.add(rightPageMesh);

    // 3D Crimson Wax Seal resting on Right Page (Spread 7 when sealed)
    const waxSealGroup = new THREE.Group();
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0x8b1a28,
      roughness: 0.34,
      metalness: 0.12,
    });
    const waxDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.065, 32), waxMat);
    waxDisc.castShadow = true;
    const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 12, 32), waxMat);
    waxRim.rotation.x = Math.PI / 2;
    waxRim.position.y = 0.032;
    const waxRingGold = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 8, 32), brassMat);
    waxRingGold.rotation.x = Math.PI / 2;
    waxRingGold.position.y = 0.036;
    waxSealGroup.add(waxDisc, waxRim, waxRingGold);
    waxSealGroup.position.set(bookW / 2 - 0.04, boardThick + maxBlockH + 0.13, 0.12);
    waxSealGroup.visible = false;
    waxSealGroup.traverse((child) => {
      if (child.isMesh) child.userData = { hitType: 'waxSeal' };
    });
    rightHalf.add(waxSealGroup);

    // LEFT HALF (Hinged Front Leather Cover + Left Gilt Page Stack + Curved Left Page)
    const leftCoverPivot = new THREE.Group();
    leftCoverPivot.position.set(0, boardThick + maxBlockH + boardThick / 2, 0);
    bibleGroup.add(leftCoverPivot);

    const frontBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, boardThick, bookD),
      [
        leatherBaseMat,
        leatherBaseMat,
        frontFaceMat, // top leather face with metallic 24k gold foil engraving
        leatherBaseMat,
        leatherBaseMat,
        leatherBaseMat,
      ]
    );
    frontBoard.position.set(bookW / 2, 0, 0);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    frontBoard.userData = { hitType: 'cover' };
    leftCoverPivot.add(frontBoard);

    // Sculpted 3D Brass Corner Protectors on front cover
    for (const [cx, cz, rotY] of [
      [bookW - 0.13, bookD / 2 - 0.13, 0],
      [bookW - 0.13, -bookD / 2 + 0.13, -Math.PI / 2],
    ]) {
      const cornerGroup = new THREE.Group();
      const legA = new THREE.Mesh(new THREE.BoxGeometry(0.25, boardThick + 0.02, 0.06), brassMat);
      legA.position.set(-0.02, 0, 0.095);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.06, boardThick + 0.02, 0.25), brassMat);
      legB.position.set(0.095, 0, -0.02);
      cornerGroup.add(legA, legB);
      cornerGroup.rotation.y = rotY;
      cornerGroup.position.set(cx, 0, cz);
      leftCoverPivot.add(cornerGroup);
    }

    // Left Open Stack & Curved Left Page (visible once opened)
    const leftOpenGroup = new THREE.Group();
    bibleGroup.add(leftOpenGroup);

    const leftStack = new THREE.Mesh(
      new THREE.BoxGeometry(bookW - 0.12, maxBlockH, bookD - 0.14),
      [leatherBaseMat, giltEdgeMat, creamSolidMat, creamSolidMat, giltEdgeMat, giltEdgeMat]
    );
    leftStack.position.set(-bookW / 2 + 0.03, boardThick + maxBlockH / 2, 0);
    leftStack.castShadow = true;
    leftStack.receiveShadow = true;
    leftOpenGroup.add(leftStack);

    const leftCanvas = document.createElement('canvas');
    leftCanvas.width = PAGE_CANVAS_W;
    leftCanvas.height = PAGE_CANVAS_H;
    drawPageContent(leftCanvas, stateRef.current.spreadIndex, 'left', stateRef.current);
    const leftTex = new THREE.CanvasTexture(leftCanvas);
    leftTex.colorSpace = THREE.SRGBColorSpace;
    leftTex.anisotropy = 8;

    const leftPageMesh = new THREE.Mesh(
      createCurvedPageGeometry(bookW - 0.14, bookD - 0.16, true),
      new THREE.MeshStandardMaterial({
        map: leftTex,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    leftPageMesh.position.set(-bookW / 2 + 0.04, boardThick + maxBlockH + 0.006, 0);
    leftPageMesh.receiveShadow = true;
    leftPageMesh.userData = { hitType: 'leftPage' };
    leftOpenGroup.add(leftPageMesh);

    // Real 3D Bending Turning Page Leaf (sweeps across the spine on page turn!)
    const turningGeo = new THREE.PlaneGeometry(bookW - 0.16, bookD - 0.18, 28, 6);
    turningGeo.rotateX(-Math.PI / 2);
    turningGeo.translate((bookW - 0.16) / 2, 0, 0);
    const turningBasePositions = Float32Array.from(turningGeo.attributes.position.array);

    const turningLeafMesh = new THREE.Mesh(
      turningGeo,
      new THREE.MeshStandardMaterial({
        color: 0xf7eedc,
        roughness: 0.82,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
    turningLeafMesh.position.set(0, boardThick + maxBlockH + 0.03, 0);
    turningLeafMesh.castShadow = true;
    turningLeafMesh.visible = false;
    bibleGroup.add(turningLeafMesh);

    // 5 Interactive 3D Hanging Silk Ribbon Bookmarks cascading onto the walnut table
    const ribbonEntries = [];
    BIBLE_BOOKMARKS.forEach((bm, idx) => {
      const rx = -0.82 + idx * 0.42;
      const tailLen = 0.78 + (idx % 3) * 0.14;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, boardThick + 0.08, bookD / 2 - 0.12),
        new THREE.Vector3(rx + 0.02, boardThick + 0.02, bookD / 2 + 0.08),
        new THREE.Vector3(rx + (idx % 2 === 0 ? 0.05 : -0.05), 0.022, bookD / 2 + tailLen * 0.55),
        new THREE.Vector3(rx + (idx % 2 === 0 ? 0.09 : -0.08), 0.015, bookD / 2 + tailLen),
      ]);
      const ribbonGeo = new THREE.TubeGeometry(curve, 22, 0.052, 6, false);
      ribbonGeo.scale(1, 0.24, 1);
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(bm.ribbonColor),
        roughness: 0.4,
        metalness: 0.18,
      });
      const mesh = new THREE.Mesh(ribbonGeo, ribbonMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { hitType: 'ribbon', bookmarkIndex: idx, label: `${bm.number} · ${bm.reference}` };
      bibleGroup.add(mesh);
      ribbonEntries.push({ mesh, mat: ribbonMat, idx, phase: idx * 1.15 });
    });

    // Floating 3D Golden Dust Motes
    const moteCount = 56;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = (Math.random() - 0.5) * 8.5;
      motePositions[i * 3 + 1] = 0.5 + Math.random() * 4.2;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const dustPoints = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xf7dca0,
        size: 0.04,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(dustPoints);

    pageRefs.current = {
      leftCanvas,
      rightCanvas,
      leftTex,
      rightTex,
      waxSealGroup,
    };

    setWebglReady(true);

    // Raycasting & Smooth Pointer Inspection
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let hoveredRibbonIdx = -1;

    const getInteractables = () => {
      const list = [...ribbonEntries.map((r) => r.mesh)];
      if (!stateRef.current.isOpen) {
        list.push(frontBoard);
      } else {
        list.push(leftPageMesh, rightPageMesh);
        if (waxSealGroup.visible) {
          waxSealGroup.traverse((c) => {
            if (c.isMesh) list.push(c);
          });
        }
      }
      return list;
    };

    const updatePointerNDC = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.targetX = Math.max(-1, Math.min(1, mouseNDC.x));
      pointer.targetY = Math.max(-1, Math.min(1, -mouseNDC.y));
      return true;
    };

    const handlePointerMove = (e) => {
      if (!updatePointerNDC(e)) return;
      raycaster.setFromCamera(mouseNDC, camera);
      const hits = raycaster.intersectObjects(getInteractables(), false);
      hoveredRibbonIdx = -1;
      if (hits.length > 0) {
        const hit = hits[0].object.userData;
        container.style.cursor = 'pointer';
        if (hit.hitType === 'ribbon') {
          hoveredRibbonIdx = hit.bookmarkIndex;
          setHoverHint(`Bookmark ${hit.label}`);
        } else if (hit.hitType === 'waxSeal') {
          setHoverHint('Pindutin ang 3D Wax Seal upang buksan ang Huling Liham');
        } else if (hit.hitType === 'cover') {
          setHoverHint('Pindutin ang 3D Leather Cover upang buksan ang Bibliya');
        } else if (hit.hitType === 'rightPage') {
          setHoverHint('Pindutin ang kanang pahina → Susunod');
        } else if (hit.hitType === 'leftPage') {
          setHoverHint('← Pindutin ang kaliwang pahina · Nakaraan');
        }
      } else {
        container.style.cursor = 'grab';
        setHoverHint('');
      }
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      hoveredRibbonIdx = -1;
      setHoverHint('');
    };

    const handleClick = (e) => {
      if (!updatePointerNDC(e)) return;
      raycaster.setFromCamera(mouseNDC, camera);
      const hits = raycaster.intersectObjects(getInteractables(), false);
      if (hits.length === 0) return;

      const hit = hits[0].object.userData;
      const st = stateRef.current;

      if (!st.isOpen) {
        if (hit.hitType === 'cover' || hit.hitType === 'ribbon') {
          st.onOpen?.();
        }
        return;
      }

      if (hit.hitType === 'waxSeal') {
        st.onUnsealLetter?.();
      } else if (hit.hitType === 'ribbon') {
        st.onSelectBookmark?.(hit.bookmarkIndex);
      } else if (hit.hitType === 'rightPage') {
        if (st.spreadIndex === 7 && !st.letterUnsealed) {
          st.onUnsealLetter?.();
        } else {
          st.onNext?.();
        }
      } else if (hit.hitType === 'leftPage') {
        st.onPrev?.();
      }
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('click', handleClick);

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => handleResize());
      resizeObserver.observe(container);
    }

    let contextLost = false;
    const handleContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
      handleResize();
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    // Repaint page textures once Google Fonts finish loading so Cinzel/Cormorant/Caveat are razor-sharp
    let alive = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        drawPageContent(leftCanvas, stateRef.current.spreadIndex, 'left', stateRef.current);
        drawPageContent(rightCanvas, stateRef.current.spreadIndex, 'right', stateRef.current);
        leftTex.needsUpdate = true;
        rightTex.needsUpdate = true;
      }).catch(() => {});
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let openProgress = stateRef.current.isOpen ? 1 : 0;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;
      const st = stateRef.current;

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      // Smoothly interpolate open/closed state (0 = closed, 1 = fully open flat spread)
      const targetOpen = st.isOpen ? 1 : 0;
      openProgress += (targetOpen - openProgress) * (prefersReduced ? 0.35 : 0.075);

      // Swing front cover from 0 to Math.PI (180 degrees) around the spine
      leftCoverPivot.rotation.z = openProgress * Math.PI;
      // Lower leftCoverPivot smoothly toward table as it opens so back of cover rests flat
      leftCoverPivot.position.y = THREE.MathUtils.lerp(
        boardThick + maxBlockH + boardThick / 2,
        boardThick / 2,
        openProgress
      );

      // Shift whole Bible so closed book is centered, and open spread is centered on the spine
      bibleGroup.position.x = THREE.MathUtils.lerp(-bookW / 2, 0, openProgress);

      // Reveal left open page stack smoothly once cover passes 25% open
      const leftVisible = openProgress > 0.25;
      leftOpenGroup.visible = leftVisible;
      const leftScaleY = leftVisible ? Math.min(1, (openProgress - 0.25) / 0.55) : 0.01;

      // Dynamic page stack thickness reflecting spread progression (0..7)
      const ratio = (st.spreadIndex + 1) / 8;
      const leftThickRatio = Math.max(0.18, ratio) * leftScaleY;
      const rightThickRatio = Math.max(0.18, 1 - ratio * 0.72);

      leftStack.scale.y = leftThickRatio;
      leftStack.position.y = boardThick + (maxBlockH * leftThickRatio) / 2;
      leftPageMesh.position.y = boardThick + maxBlockH * leftThickRatio + 0.006;

      rightStack.scale.y = rightThickRatio;
      rightStack.position.y = boardThick + (maxBlockH * rightThickRatio) / 2;
      rightPageMesh.position.y = boardThick + maxBlockH * rightThickRatio + 0.006;
      waxSealGroup.position.y = rightPageMesh.position.y + 0.11;

      // Animate 3D bending turning leaf when flipping spreads
      if (turnAnimRef.current.active) {
        const dt = (now - turnAnimRef.current.start) / (prefersReduced ? 220 : 760);
        if (dt >= 1) {
          turnAnimRef.current.active = false;
          turningLeafMesh.visible = false;
        } else {
          turningLeafMesh.visible = true;
          const ease = 1 - Math.pow(1 - dt, 3);
          const dir = turnAnimRef.current.dir;
          const angle = dir >= 0 ? ease * Math.PI : (1 - ease) * Math.PI;
          turningLeafMesh.rotation.z = angle;
          turningLeafMesh.position.y =
            Math.max(leftPageMesh.position.y, rightPageMesh.position.y) + 0.04;

          // Real-time 3D parabolic paper bend while flipping through the air
          const bendAmp = Math.sin(dt * Math.PI) * 0.26;
          const posAttr = turningLeafMesh.geometry.attributes.position;
          for (let i = 0; i < posAttr.count; i += 1) {
            const bx = turningBasePositions[i * 3];
            const bz = turningBasePositions[i * 3 + 2];
            const u = bx / (bookW - 0.16);
            const curlY = Math.sin(u * Math.PI) * bendAmp;
            posAttr.setXYZ(i, bx, curlY, bz);
          }
          posAttr.needsUpdate = true;
          turningLeafMesh.geometry.computeVertexNormals();
        }
      }

      // Candlelight warmth, dust motes, wax seal glow & ribbon hover feedback
      if (!prefersReduced) {
        candleLight.intensity = 14.5 + Math.sin(elapsed * 3.1) * 0.65 + Math.sin(elapsed * 7.2) * 0.25;
        dustPoints.rotation.y = elapsed * 0.024;
        dustPoints.position.y = Math.sin(elapsed * 0.5) * 0.1;

        for (const r of ribbonEntries) {
          const isCurrentBm = st.isOpen && st.spreadIndex === r.idx + 1;
          const isHovered = hoveredRibbonIdx === r.idx;
          const targetZ = isCurrentBm ? 0.14 : isHovered ? 0.1 : 0;
          r.mesh.position.z += (targetZ - r.mesh.position.z) * 0.14;
          r.mesh.rotation.y = Math.sin(elapsed * 1.1 + r.phase) * 0.012;
        }

        if (waxSealGroup.visible) {
          const pulse = 1 + Math.sin(elapsed * 2.6) * 0.035;
          waxSealGroup.scale.set(pulse, 1, pulse);
        }
      }

      // Smooth Camera Choreography:
      // Closed: dramatic 3/4 presentation view on walnut desk
      // Open: intimate overhead reading view with subtle 3D parallax so pages stay crisp & legible!
      const isNarrow = camera.aspect < 1.15;
      const closedCam = new THREE.Vector3(
        0.35 + pointer.x * 0.72,
        4.05 - pointer.y * 0.34,
        4.45
      );
      const openCam = new THREE.Vector3(
        pointer.x * 0.42,
        isNarrow ? 6.6 : 5.35,
        (isNarrow ? 2.45 : 1.95) - pointer.y * 0.22
      );
      const targetCamPos = closedCam.lerp(openCam, openProgress);
      camera.position.lerp(targetCamPos, 0.08);

      const lookTarget = new THREE.Vector3(
        0,
        THREE.MathUtils.lerp(0.24, 0.28, openProgress),
        THREE.MathUtils.lerp(0.08, 0.12, openProgress)
      );
      camera.lookAt(lookTarget);

      // Gentle 3D tilt when closed so the gold foil & spine hubs catch candlelight
      const targetRotY = THREE.MathUtils.lerp(
        (prefersReduced ? -0.14 : -0.14 + Math.sin(elapsed * 0.45) * 0.035) + pointer.x * 0.28,
        0,
        openProgress
      );
      bibleGroup.rotation.y += (targetRotY - bibleGroup.rotation.y) * 0.08;

      if (!contextLost) {
        renderer.render(scene, camera);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);
      resizeObserver?.disconnect();
      pageRefs.current = null;
      disposeSceneResources(scene);
      renderer.dispose();
    };
  }, [onFallback]);

  return (
    <div
      ref={mountRef}
      className={`fb-webgl-stage is-full3d${webglReady ? ' is-ready' : ''}`}
      aria-label={
        isOpen
          ? 'Interactive 3D Open Family Bible — click pages or silk ribbons to navigate'
          : 'Interactive 3D Closed Family Bible resting on a dark walnut wooden table'
      }
    >
      <canvas ref={canvasRef} className="fb-webgl-canvas" />
      {hoverHint && (
        <span className="fb-3d-orbit-hint" aria-hidden="true">
          {hoverHint}
        </span>
      )}
    </div>
  );
}
