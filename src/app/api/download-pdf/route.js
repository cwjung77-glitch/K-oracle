import { NextResponse } from 'next/server';
import path from 'path';
import PDFDocument from 'pdfkit';

function cleanMarkdownLine(line) {
  return line
    .replace(/^#{1,6}\s+/, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

export async function POST(req) {
  try {
    const { type, lang, data, plan } = await req.json();
    const displayYear = plan === 'compatibility' ? 'Chemistry' : plan === 'fullyear' ? '2027' : plan === 'q4' ? '2027 Q1' : '2027 + 10-Yr Daewoon';
    const isCompatibility = plan === 'compatibility';

    const doc = new PDFDocument({ margin: 50, size: 'A4', autoFirstPage: false });
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    const pdfPromise = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(buffers))));

    const isEs = lang === 'es';
    const isKo = lang === 'ko';
    const bgColor = '#0f0f0f';
    const primaryColor = '#EAB308'; // Gold/Yellow
    const secondaryColor = '#EC4899'; // Pink
    const textColor = '#E4E4E7'; // Zinc 200

    const fontPath = path.join(process.cwd(), 'public', 'fonts', 'NotoSansKR-Regular.otf');
    try {
      doc.registerFont('NotoSansKR', fontPath);
    } catch (e) {
      console.error('Font registration failed:', e);
    }
    const fontSerif = 'NotoSansKR';
    const fontSerifBold = 'NotoSansKR';
    const fontSerifItalic = 'NotoSansKR';
    const fontSans = 'NotoSansKR';
    const fontSansBold = 'NotoSansKR';

    doc.on('pageAdded', () => {
      doc.rect(0, 0, doc.page.width, doc.page.height).fill(bgColor);
      doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).lineWidth(1).strokeColor('#2A2A2A').stroke();
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(0.5).strokeColor('#444444').stroke();
      doc.fillColor(textColor);
    });
    const addNewPage = () => {
      doc.addPage();
    };

    const addHeader = (title, subtitle) => {
      doc.font(fontSerifBold).fillColor(primaryColor).fontSize(24).text(title, 50, 60, { align: 'left' });
      doc.font(fontSerifItalic).fillColor('#A1A1AA').fontSize(14).text(subtitle, 50, 90, { align: 'left' });
      doc.moveTo(50, 115).lineTo(doc.page.width - 50, 115).lineWidth(0.5).strokeColor('#333333').stroke();
      doc.y = 140;
    };

    if (type === 'saju') {
      // ---------------- PAGE 1: COVER ----------------
      addNewPage();
      doc.rect(0, 0, doc.page.width, doc.page.height).fill('#050505');
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(1.5).strokeColor(primaryColor).stroke();
      doc.font(fontSerifBold).fillColor(primaryColor).fontSize(54).text(isCompatibility ? 'K-CHEMISTRY' : 'K-ORACLE', 0, 280, { align: 'center', width: doc.page.width, characterSpacing: 12 });
      doc.font(fontSans).fillColor(textColor).fontSize(16).text(isCompatibility ? (isEs ? 'Sinergia Cosmica Decodificada' : 'COSMIC SYNERGY DECODED') : (isEs ? 'DECODIFICA TU DESTINO Y AURA' : 'DECODE YOUR DESTINY & AURA'), 0, doc.y, { align: 'center', width: doc.page.width, characterSpacing: 4 });
      doc.moveDown(2);
      doc.font(fontSerifItalic).fillColor('#888888').fontSize(14).text(isEs ? `Reporte Maestro ${displayYear} (Edición VIP)` : `${displayYear} Master Report (VIP Edition)`, 0, doc.y, { align: 'center', width: doc.page.width });

      doc.font(fontSans).fillColor('#555555').fontSize(10).text(`Copyright ${new Date().getFullYear()} K-ORACLE. STRICTLY CONFIDENTIAL.`, 0, 720, { align: 'center', width: doc.page.width, characterSpacing: 4 });
      doc.font(fontSans).fillColor('#444444').fontSize(8).text(isEs ? '* Descargo de responsabilidad: Solo para fines de entretenimiento. No es asesoramiento financiero o medico.' : '* Disclaimer: For entertainment purposes only. Does not constitute financial, legal, or medical advice.', 0, 760, { align: 'center', width: doc.page.width });

      const renderParsedText = (textStr) => {
        const lines = (textStr || '').split('\n');
        lines.forEach((rawLine) => {
          const match = rawLine.match(/^\[CATEGORY:\s*(.*?)\]/i) || rawLine.match(/^#{2,3}\s+(.*)/);
          if (match) {
            doc.moveDown(1);
            doc.font(fontSerifBold).fillColor(primaryColor).fontSize(16).text(cleanMarkdownLine(match[1]), { align: 'left' });
            doc.moveDown(0.5);
          } else if (rawLine.trim().length > 0) {
            doc.font(fontSerif).fillColor(textColor).fontSize(13).text(cleanMarkdownLine(rawLine), { lineGap: 8, align: 'left' });
          }
        });
      };

      let rawContent = data?.content || '';
      let archetype = data?.archetype || '';
      let poeticHook = data?.poeticHook || '';
      let elementalBalance = data?.elementalBalance || null;

      const archMatch = rawContent.match(/\[ARCHETYPE:\s*(.*?)\]/i);
      if (archMatch) {
        if (!archetype) archetype = archMatch[1];
        rawContent = rawContent.replace(archMatch[0], '');
      }

      const hookMatch = rawContent.match(/\[POETIC_HOOK:\s*(.*?)\]/i);
      if (hookMatch) {
        if (!poeticHook) poeticHook = hookMatch[1];
        rawContent = rawContent.replace(hookMatch[0], '');
      }

      const elMatch = rawContent.match(/\[ELEMENTS:\s*(.*?)\]/i);
      if (elMatch) {
        rawContent = rawContent.replace(elMatch[0], '');
      }

      const cleanContent = rawContent.trim();

      // ---------------- PAGE 1.5: THE COSMIC SNAPSHOT ----------------
      if (archetype || poeticHook || elementalBalance) {
        addNewPage();
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#080808');
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(1).strokeColor('#2A2A2A').stroke();

        doc.moveDown(4);
        doc.font(fontSerifBold).fillColor('#EAB308').fontSize(30).text(archetype || 'The Sovereign Cosmic Star', { align: 'center' });
        doc.moveDown(1.5);

        if (poeticHook) {
          doc.font(fontSerifItalic).fillColor('#D4D4D8').fontSize(14).text('"' + poeticHook + '"', 80, doc.y, { align: 'center', width: doc.page.width - 160, lineGap: 8 });
        }

        if (data?.sajuChart) {
          doc.moveDown(2);
          doc.font(fontSansBold).fillColor('#EAB308').fontSize(11).text(
            `FOUR PILLARS: ${data.sajuChart.yearPillar} | ${data.sajuChart.monthPillar} | ${data.sajuChart.dayPillar} | ${data.sajuChart.hourPillar}`,
            60,
            doc.y,
            { align: 'center', width: doc.page.width - 120 }
          );
        }

        const elObj = elementalBalance || { Wood: 20, Fire: 20, Earth: 20, Metal: 20, Water: 20 };
        doc.moveDown(3);
        doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(11).text('THE ELEMENTAL BALANCE', { align: 'center', characterSpacing: 4 });
        doc.moveDown(2);

        const elColors = { Wood: '#22C55E', Fire: '#EF4444', Earth: '#EAB308', Metal: '#E4E4E7', Water: '#3B82F6' };
        let currentY = doc.y;

        ['Wood', 'Fire', 'Earth', 'Metal', 'Water'].forEach((name) => {
          const pct = Number(elObj[name] ?? 20);
          const color = elColors[name] || '#FFFFFF';
          const barX = 180;
          const barW = doc.page.width - 360;
          const barH = 6;

          doc.font(fontSerif).fillColor('#A1A1AA').fontSize(10).text(name, barX - 65, currentY - 3, { width: 55, align: 'right' });
          doc.rect(barX, currentY, barW, barH).fill('#222222');
          doc.rect(barX, currentY, Math.max(4, barW * (Math.min(100, pct) / 100)), barH).fill(color);
          doc.font(fontSans).fillColor('#E4E4E7').fontSize(10).text(pct + '%', barX + barW + 15, currentY - 3);
          currentY += 28;
        });

        doc.fillColor(textColor);
      }

      // ---------------- PAGE 2: SOUL BLUEPRINT ----------------
      addNewPage();
      addHeader(
        isCompatibility ? (isKo ? '1. 관계 케미스트리' : '1. Relationship Chemistry') : (isKo ? '1. 영혼의 매트릭스' : isEs ? '1. Matriz de tu Alma' : '1. The Soul Matrix'),
        isCompatibility ? 'The spark and the cosmic synergy' : (isEs ? 'El nucleo de tu identidad cosmica' : 'The core of your cosmic identity')
      );
      renderParsedText(cleanContent || (isEs ? 'Tu energia se alinea con la fuerza del Fuego.' : 'Your energy aligns with the Four Pillars of Destiny.'));

      // ---------------- PAGE 2.5: PAST LIFE KARMA ----------------
      addNewPage();
      addHeader(
        isCompatibility ? (isKo ? '2. 전생의 인연' : '2. Past Life Connection') : (isKo ? '2. 히든 카르마 & 재물/연애 매트릭스' : isEs ? '2. Analisis de Vidas Pasadas y Karma' : '2. Hidden Karma, Wealth & Love Matrix'),
        isKo ? '카르마와 운명의 해답' : isEs ? 'Karma y Destino' : 'Karmic gifts, wealth windows, and romantic destiny'
      );
      renderParsedText(data?.karma || (isEs ? 'Tu karma esta limpio.' : 'Your karmic path is open for expansion.'));

      let hash = 0;
      const dob = data?.dob || '1995-10-15';
      for (let i = 0; i < dob.length; i++) hash = dob.charCodeAt(i) + ((hash << 5) - hash);
      const seed = Math.abs(hash);

      if (!isCompatibility) {
        // ---------------- PAGE 3: 5 ELEMENTS RADAR CHART ----------------
        addNewPage();
        addHeader(isKo ? '3. 오행 밸런스' : isEs ? '3. Balance de los 5 Elementos' : '3. The 5 Elements Balance', isEs ? 'La alquimia de tu energía' : 'The alchemy of your energy');

        const cx = doc.page.width / 2;
        const cy = 330;
        const r = 135;
        const elements = isEs ? ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'] : ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
        const elKeys = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

        const values = elKeys.map((k, idx) => {
          if (elementalBalance && typeof elementalBalance[k] === 'number') {
            // Scale percentage (0-60%) to radar radius (35-95%) for visual clarity
            return Math.min(95, Math.max(30, elementalBalance[k] * 1.8 + 25));
          }
          return ((seed >> (idx * 2)) % 55) + 40;
        });

        let dominantIdx = 0;
        values.forEach((v, i) => {
          if (v > values[dominantIdx]) dominantIdx = i;
        });
        const dominantName = elements[dominantIdx];

        for (let step = 1; step <= 5; step++) {
          const stepR = (r / 5) * step;
          doc.moveTo(cx, cy - stepR);
          for (let i = 1; i <= 5; i++) {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            doc.lineTo(cx + Math.cos(angle) * stepR, cy + Math.sin(angle) * stepR);
          }
          doc.lineWidth(0.5).strokeColor('#333333').stroke();
        }

        for (let i = 0; i < 5; i++) {
          const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          doc.moveTo(cx, cy).lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r).lineWidth(0.5).strokeColor('#555555').stroke();
          const lx = cx + Math.cos(angle) * (r + 30);
          const ly = cy + Math.sin(angle) * (r + 15);
          doc.font(fontSansBold).fillColor(primaryColor).fontSize(10).text(elements[i], lx - 30, ly - 5, { align: 'center', width: 60 });
        }

        doc.moveTo(cx, cy - (values[0] / 100) * r);
        for (let i = 1; i <= 5; i++) {
          const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const valR = (values[i % 5] / 100) * r;
          doc.lineTo(cx + Math.cos(angle) * valR, cy + Math.sin(angle) * valR);
        }
        doc.lineWidth(2).strokeColor(secondaryColor).fillColor(secondaryColor).fillOpacity(0.3).fillAndStroke();
        doc.fillOpacity(1);

        doc.y = 515;
        doc.font(fontSerifBold).fillColor(primaryColor).fontSize(14).text(isEs ? 'Glosario de Elementos' : 'Element Glossary', { align: 'center' });
        doc.moveDown(0.5);

        const glossary = isEs
          ? [
              'Madera (Wood) : Crecimiento, Ambición y Creatividad.',
              'Fuego (Fire) : Pasión, Carisma y Fama.',
              'Tierra (Earth) : Estabilidad, Confianza y Riqueza.',
              'Metal (Metal) : Disciplina, Liderazgo y Justicia.',
              'Agua (Water) : Sabiduría, Flujo y Adaptabilidad.',
            ]
          : [
              'Wood : Growth, Ambition, and Creativity.',
              'Fire : Passion, Charisma, and Fame.',
              'Earth : Stability, Trust, and Wealth Retention.',
              'Metal : Discipline, Leadership, and Justice.',
              'Water : Wisdom, Flow, and Adaptability.',
            ];

        doc.font(fontSans).fillColor(textColor).fontSize(11);
        glossary.forEach((item) => {
          doc.text(item, { align: 'center', lineGap: 4 });
        });

        doc.moveDown(1.5);
        doc.font(fontSerifItalic).fillColor('#A1A1AA').fontSize(12).text(
          isEs
            ? `Tu elemento dominante en este ciclo es ${dominantName}, guiando tu magnetismo y decisiones clave.`
            : `Your prominent elemental force is ${dominantName}, anchoring your charisma and strategic breakthroughs.`,
          { align: 'center' }
        );

        // ---------------- PAGE 4: 12-MONTH FORTUNE FLOW (SPLINE GRAPH) ----------------
        addNewPage();
        addHeader(isEs ? `4. Flujo de Energía ${displayYear}` : `4. ${displayYear} Energy Flow`, isEs ? 'Biorritmo Cósmico Mensual' : 'Monthly Cosmic Biorhythm');

        const gX = 50, gY = 450, gW = doc.page.width - 100, gH = 180;
        doc.rect(gX, gY - gH, gW, gH).lineWidth(1).strokeColor('#222').stroke();

        let monthsData = [];
        if (plan === 'q4') {
          const mNames = isEs ? ['Dic 26', 'Ene 27', 'Feb 27', 'Mar 27'] : ['Dec 26', 'Jan 27', 'Feb 27', 'Mar 27'];
          monthsData = mNames.map((m, i) => ({ m, y: i === 0 ? 2026 : 2027, idx: i === 0 ? 11 : i - 1 }));
        } else {
          const mNames = isEs ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          monthsData = mNames.map((m, i) => ({ m, y: 2027, idx: i }));
        }

        const months = monthsData.map((d) => d.m);
        const scores = monthsData.map(({ y, idx }) => {
          const combinedSeed = seed + y * 100 + idx;
          return ((combinedSeed * 17) % 70) + 30;
        });

        [0, 25, 50, 75, 100].forEach((level) => {
          const y = gY - (level / 100) * gH;
          doc.moveTo(gX, y).lineTo(gX + gW, y).lineWidth(0.5).strokeColor('#333').stroke();
          doc.font(fontSans).fillColor('#666').fontSize(8).text(`${level}%`, gX - 35, y - 4, { align: 'right', width: 30 });
        });

        const numPoints = months.length;
        const stepX = gW / Math.max(1, numPoints - 1);

        doc.moveTo(gX, gY - (scores[0] / 100) * gH);
        for (let i = 1; i < numPoints; i++) {
          const prevX = gX + (i - 1) * stepX;
          const prevY = gY - (scores[i - 1] / 100) * gH;
          const currX = gX + i * stepX;
          const currY = gY - (scores[i] / 100) * gH;
          doc.bezierCurveTo(prevX + stepX / 2, prevY, currX - stepX / 2, currY, currX, currY);
        }
        doc.lineWidth(3).strokeColor(primaryColor).stroke();

        for (let i = 0; i < numPoints; i++) {
          const x = gX + i * stepX;
          const y = gY - (scores[i] / 100) * gH;
          doc.circle(x, y, 4).fillAndStroke('#111', primaryColor);
          if (plan === 'bundle') {
            if (i % 2 === 0) {
              doc.font(fontSansBold).fillColor(textColor).fontSize(7).text(months[i].replace(' ', '\n'), x - 15, gY + 10, { align: 'center', width: 30 });
            }
          } else {
            doc.font(fontSansBold).fillColor(textColor).fontSize(9).text(months[i], x - 15, gY + 10, { align: 'center', width: 30 });
          }
        }

        const peakMonth = months[scores.indexOf(Math.max(...scores))].replace('\n', ' ');
        doc.x = 50;
        doc.y = 520;
        doc.font(fontSerif).fillColor(textColor).fontSize(14).text(
          isEs ? `${peakMonth} marca tu temporada cumbre. Prepárate.` : `${peakMonth} marks your peak cosmic window. Align your biggest decisions with this surge.`,
          { align: 'center', width: doc.page.width - 100 }
        );
      }
    } else if (type === 'beauty') {
      const beautyColor = '#EC4899';
      const roseGold = '#F472B6';
      const celadon = '#34D399';
      const userTone = data?.tone || 'Winter Cool Clear';
      const swatches = Array.isArray(data?.palette) && data.palette.length > 0
        ? data.palette.slice(0, 9)
        : [
            { hex: '#E6E6FA', name: 'Icy Lavender' },
            { hex: '#F5F5F5', name: 'Optic White' },
            { hex: '#0F52BA', name: 'Royal Sapphire' },
            { hex: '#DC143C', name: 'Velvet Crimson' },
            { hex: '#4B0082', name: 'Deep Indigo' },
            { hex: '#C71585', name: 'Berry Plum' },
            { hex: '#50C878', name: 'Cool Emerald' },
            { hex: '#191970', name: 'Midnight Navy' },
            { hex: '#27272A', name: 'Obsidian' },
          ];
      const moodScores = Array.isArray(data?.moodScores) && data.moodScores.length >= 5
        ? data.moodScores
        : [82, 88, 92, 74, 86];
      const wardrobeDos = data?.wardrobe?.dos || [];
      const wardrobeDonts = data?.wardrobe?.donts || [];
      const hair = data?.hair || {
        targetShade: 'Cheongdam Signature Gloss Ash / Espresso',
        bleachLevel: 'Level 5-7 (Customized Undertone Balance)',
        tonerFormula: '6.11 Cool Ash + Pearl Gloss Veil (10 Vol)',
      };

      const addBeautyHeader = (title, subtitle) => {
        doc.font(fontSerifBold).fillColor(beautyColor).fontSize(22).text(title, 50, 56, { align: 'left' });
        doc.font(fontSerifItalic).fillColor('#A1A1AA').fontSize(12).text(subtitle, 50, 86, { align: 'left' });
        doc.moveTo(50, 110).lineTo(doc.page.width - 50, 110).lineWidth(0.6).strokeColor('#333333').stroke();
        doc.y = 132;
      };

      const renderBeautyParsedText = (textStr) => {
        const cleaned = (textStr || '')
          .replace(/\[MOOD_SCORES:[^\]]+\]/gi, '')
          .replace(/\[HEX:\s*(#[0-9A-Fa-f]{6})\]/gi, '($1)');
        const lines = cleaned.split('\n');
        lines.forEach((rawLine) => {
          const match = rawLine.match(/^\[CATEGORY:\s*(.*?)\]/i) || rawLine.match(/^#{2,3}\s+(.*)/);
          if (match) {
            doc.moveDown(0.9);
            doc.font(fontSerifBold).fillColor(roseGold).fontSize(15).text(cleanMarkdownLine(match[1]), { align: 'left' });
            doc.moveDown(0.4);
          } else if (rawLine.trim().length > 0) {
            doc.font(fontSerif).fillColor(textColor).fontSize(11.5).text(cleanMarkdownLine(rawLine), { lineGap: 6, align: 'left' });
          }
        });
      };

      // ---------------- PAGE 1: CHEONGDAM ATELIER COVER ----------------
      addNewPage();
      doc.rect(0, 0, doc.page.width, doc.page.height).fill('#07070a');
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(1.5).strokeColor(beautyColor).stroke();
      doc.rect(28, 28, doc.page.width - 56, doc.page.height - 56).lineWidth(0.5).strokeColor('#442233').stroke();

      doc.font(fontSansBold).fillColor(roseGold).fontSize(11).text('K-ORACLE SEOUL • CHEONGDAM ATELIER', 0, 190, { align: 'center', width: doc.page.width, characterSpacing: 5 });
      doc.font(fontSerifBold).fillColor(beautyColor).fontSize(52).text('K-BEAUTY', 0, 235, { align: 'center', width: doc.page.width, characterSpacing: 10 });
      doc.font(fontSans).fillColor(textColor).fontSize(15).text(isEs ? 'PLAN MAESTRO DE COLOR PERSONAL' : '12-SEASON PERSONAL COLOR MASTERPLAN', 0, 315, { align: 'center', width: doc.page.width, characterSpacing: 3 });

      // Highlighted Season Box
      doc.roundedRect(120, 375, doc.page.width - 240, 64, 12).fillAndStroke('#140d14', beautyColor);
      doc.font(fontSerifBold).fillColor('#FFFFFF').fontSize(22).text(userTone.toUpperCase(), 120, 396, { align: 'center', width: doc.page.width - 240 });

      doc.font(fontSerifItalic).fillColor('#A1A1AA').fontSize(12).text('9-Pan Aura Swatches • 5-Axis Mood Index • Wardrobe & Salon Hair Spec', 0, 480, { align: 'center', width: doc.page.width });
      doc.font(fontSans).fillColor('#666666').fontSize(10).text(`Copyright ${new Date().getFullYear()} K-ORACLE. VIP EDITION.`, 0, 725, { align: 'center', width: doc.page.width, characterSpacing: 3 });

      // ---------------- PAGE 2: 9-PAN SWATCHES & 5-AXIS MOOD CHART ----------------
      addNewPage();
      addBeautyHeader(
        isKo ? '1. 9색 시그니처 팔레트 & 무드 밸런스' : '1. 9-Pan Aura Swatches & Mood Index',
        `${userTone} — Cheongdam Colorimetry & Visual Impression Profile`
      );

      // 3x3 Colored Swatch Circles Grid
      const startX = 95;
      const startY = 165;
      const colGap = 175;
      const rowGap = 110;
      swatches.forEach((sw, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = startX + col * colGap + 35;
        const cy = startY + row * rowGap;
        const hex = /^#[0-9A-Fa-f]{6}$/.test(sw.hex || '') ? sw.hex : '#EC4899';

        doc.circle(cx, cy, 26).fillAndStroke(hex, '#FFFFFF');
        doc.font(fontSansBold).fillColor('#FFFFFF').fontSize(10).text(sw.name || `Shade ${idx + 1}`, cx - 65, cy + 34, { width: 130, align: 'center' });
        doc.font(fontSans).fillColor('#A1A1AA').fontSize(9).text(hex.toUpperCase(), cx - 65, cy + 48, { width: 130, align: 'center' });
      });

      // 5-Axis Mood Balance Bars
      const moodTopY = 515;
      doc.font(fontSerifBold).fillColor(roseGold).fontSize(15).text(isKo ? '5축 아우라 무드 밸런스' : '5-Axis Aesthetic Mood Balance', 50, moodTopY);
      const moodNames = isKo ? ['러블리', '시크', '우아함', '내추럴', '글래머러스'] : ['Lovely', 'Chic', 'Elegant', 'Natural', 'Glamorous'];
      let mY = moodTopY + 34;
      moodNames.forEach((label, i) => {
        const pct = Math.min(100, Math.max(20, Number(moodScores[i]) || 75));
        const barX = 160;
        const barW = doc.page.width - 265;
        doc.font(fontSansBold).fillColor('#D4D4D8').fontSize(10).text(label, 50, mY - 2, { width: 95, align: 'right' });
        doc.roundedRect(barX, mY, barW, 10, 5).fill('#222228');
        doc.roundedRect(barX, mY, Math.max(8, barW * (pct / 100)), 10, 5).fill(i % 2 === 0 ? beautyColor : '#A855F7');
        doc.font(fontSansBold).fillColor('#FFFFFF').fontSize(10).text(`${pct}%`, barX + barW + 14, mY - 2);
        mY += 32;
      });

      // ---------------- PAGE 3: CHEONGDAM DIRECTOR ANALYSIS ----------------
      addNewPage();
      addBeautyHeader(
        isKo ? '2. 청담 수석 디렉터 심층 분석' : isEs ? '2. Analisis de Estilo Cheongdam' : '2. Cheongdam Director Analysis',
        `${userTone} Celebrity Match, Makeup Recipe & Styling Blueprint`
      );
      renderBeautyParsedText(data?.reportText || 'Your Cheongdam styling masterplan is ready.');

      // ---------------- PAGE 4: WARDROBE DO/DON'T & SALON HAIR FORMULA ----------------
      addNewPage();
      addBeautyHeader(
        isKo ? '3. 옷장 가이드 & 미용실 헤어 포뮬러' : '3. Wardrobe Guide & Salon Hair Formula',
        'Show the Hair Spec Box below directly to your salon colorist'
      );

      // Wardrobe Do's
      doc.font(fontSerifBold).fillColor(celadon).fontSize(14).text("DO'S — BEST FABRICS & SILHOUETTES", 50, doc.y);
      doc.moveDown(0.5);
      wardrobeDos.forEach((item) => {
        doc.font(fontSans).fillColor(textColor).fontSize(11).text(`+  ${item}`, 58, doc.y, { width: doc.page.width - 116, lineGap: 5 });
        doc.moveDown(0.3);
      });

      doc.moveDown(1);
      // Wardrobe Don'ts
      doc.font(fontSerifBold).fillColor('#F87171').fontSize(14).text("DON'TS — SHADES TO AVOID NEAR FACE", 50, doc.y);
      doc.moveDown(0.5);
      wardrobeDonts.forEach((item) => {
        doc.font(fontSans).fillColor('#D4D4D8').fontSize(11).text(`-  ${item}`, 58, doc.y, { width: doc.page.width - 116, lineGap: 5 });
        doc.moveDown(0.3);
      });

      // Salon Hair Formula Spec Box
      const boxY = Math.max(doc.y + 30, 500);
      doc.roundedRect(50, boxY, doc.page.width - 100, 175, 14).fillAndStroke('#140f16', beautyColor);
      doc.font(fontSerifBold).fillColor(roseGold).fontSize(14).text('SALON HAIR COLOR SPECIFICATION CARD', 72, boxY + 20);
      doc.moveTo(72, boxY + 44).lineTo(doc.page.width - 72, boxY + 44).lineWidth(0.5).strokeColor('#3f2738').stroke();

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(10).text('TARGET SHADE', 72, boxY + 58);
      doc.font(fontSerifBold).fillColor('#FFFFFF').fontSize(13).text(hair.targetShade || '', 72, boxY + 72, { width: doc.page.width - 144 });

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(10).text('BLEACH / LIFT LEVEL', 72, boxY + 100);
      doc.font(fontSans).fillColor('#E4E4E7').fontSize(11).text(hair.bleachLevel || '', 72, boxY + 114, { width: doc.page.width - 144 });

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(10).text('TONER FORMULA', 72, boxY + 138);
      doc.font(fontSansBold).fillColor(roseGold).fontSize(11).text(hair.tonerFormula || '', 72, boxY + 152, { width: doc.page.width - 144 });

      doc.font(fontSans).fillColor('#71717A').fontSize(9).text('VIP Reward Code: KVIBE777 on YesStyle • WWW.THEKORACLE.COM', 50, 745, { align: 'center', width: doc.page.width - 100 });
    }

    doc.end();
    const pdfBuffer = await pdfPromise;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="K_Oracle_Premium_${type.toUpperCase()}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
