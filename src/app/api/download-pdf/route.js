import { NextResponse } from 'next/server';
import fs from 'fs';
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

    let beautyPageNum = 0;
    doc.on('pageAdded', () => {
      if (type === 'beauty') {
        beautyPageNum += 1;
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#FAF7F2');
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(1.2).strokeColor('#C8B4AA').stroke();
        doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52).lineWidth(0.5).strokeColor('#E3D5CE').stroke();
        if (beautyPageNum > 1) {
          doc.font(fontSans).fillColor('#8C767F').fontSize(8).text('K-ORACLE SEOUL  •  CHEONGDAM ATELIER VIP DOSSIER', 48, 34, { width: 320 });
          doc.font(fontSans).fillColor('#8C767F').fontSize(8).text(`PAGE 0${beautyPageNum}`, doc.page.width - 120, 34, { width: 72, align: 'right' });
          doc.moveTo(48, 48).lineTo(doc.page.width - 48, 48).lineWidth(0.4).strokeColor('#E3D5CE').stroke();
          doc.font(fontSans).fillColor('#9A878E').fontSize(7.5).text('WWW.THEKORACLE.COM  •  CONFIDENTIAL PERSONAL COLOR DOSSIER', 48, doc.page.height - 42, { align: 'center', width: doc.page.width - 96 });
        }
        doc.fillColor('#231F20');
      } else {
        doc.rect(0, 0, doc.page.width, doc.page.height).fill(bgColor);
        doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).lineWidth(1).strokeColor('#2A2A2A').stroke();
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(0.5).strokeColor('#444444').stroke();
        doc.fillColor(textColor);
      }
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
      const plum = '#9D174D';
      const ink = '#1F1B1E';
      const bodyInk = '#3B3338';
      const mutedInk = '#7A6870';
      const celadon = '#2E6F64';
      const crimson = '#B42C25';
      const gold = '#C6934B';
      const cardBg = '#FFFFFF';
      const softBg = '#F4EDE6';

      const userTone = data?.tone || 'Autumn Warm Deep';
      const toneUp = userTone.toUpperCase();
      const isWarm = toneUp.includes('WARM') || toneUp.includes('SPRING') || toneUp.includes('AUTUMN');
      const isDeep = toneUp.includes('AUTUMN') || toneUp.includes('WINTER') || toneUp.includes('DEEP');

      const swatches = Array.isArray(data?.palette) && data.palette.length > 0
        ? data.palette.slice(0, 9)
        : isWarm
        ? [
            { hex: '#C68B59', name: 'Rich Caramel' },
            { hex: '#E97451', name: 'Burnt Sienna' },
            { hex: '#6B705C', name: 'Olive Branch' },
            { hex: '#B38B6D', name: 'Warm Taupe' },
            { hex: '#D4AF37', name: 'Vintage Gold' },
            { hex: '#8B3A3A', name: 'Spiced Brick' },
            { hex: '#F3D5B5', name: 'Warm Cream' },
            { hex: '#4A3B32', name: 'Deep Espresso' },
            { hex: '#005F73', name: 'Deep Teal' },
          ]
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

      const worstSwatches = isWarm
        ? [
            { hex: '#AAF0D1', name: 'Frosty Mint', why: 'Casts an ashy gray shadow over golden warmth' },
            { hex: '#F8F9FA', name: 'Blue Optic White', why: 'Creates harsh sterile contrast against warm skin' },
            { hex: '#FF007F', name: 'Electric Magenta', why: 'Overpowers organic warmth with cold neon glare' },
          ]
        : [
            { hex: '#D4A017', name: 'Mustard Yellow', why: 'Triggers dull yellowish fatigue near the jawline' },
            { hex: '#CC5500', name: 'Burnt Orange', why: 'Clashes directly with cool pink-blue undertones' },
            { hex: '#C2B280', name: 'Muddy Khaki', why: 'Blurs crisp facial contrast and dims skin clarity' },
          ];

      const shoppingList = isWarm
        ? [
            { cat: 'Base / Cushion', prod: 'Hera Black Cushion (21W / 23W Warm Beige)', note: 'Satin-dewy golden-balanced skin finish' },
            { cat: 'Eyeshadow', prod: 'Rom&nd Better Than Palette #02 Mahogany Garden', note: 'Roasted-nut & molten amber contour depth' },
            { cat: 'Cheek / Blush', prod: '3CE Face Blush #Nude Peach / #Rose Beige', note: 'Sunlit seamless cheek warmth' },
            { cat: 'Daily Lip', prod: 'Peripera Ink Mood Glowy #05 Brown Heaven', note: 'Glazed chestnut-rose MLBB sheen' },
            { cat: 'Statement Lip', prod: 'Rom&nd Zero Velvet Tint #23 Vintage Taupe', note: 'Velvet terracotta-brick editorial focus' },
          ]
        : [
            { cat: 'Base / Cushion', prod: 'LANEIGE Neo Cushion Glow (17C / 21C Cool Ivory)', note: 'Glass-skin clarity with zero yellow oxidation' },
            { cat: 'Eyeshadow', prod: 'Dasique Shadow Palette #16 Violet Knit', note: 'Cool mauve-taupe & pearl shimmer depth' },
            { cat: 'Cheek / Blush', prod: 'Hince True Dimension Glow Cheek #Shine Out', note: 'Translucent cool lavender-pink radiance' },
            { cat: 'Daily Lip', prod: 'Rom&nd Juicy Lasting Tint #25 Bare Grape', note: 'Cool muted berry-rose everyday polish' },
            { cat: 'Statement Lip', prod: 'Clio Dewy Syrup Tint #04 Plum Noir', note: 'High-contrast plum-berry spotlight finish' },
          ];

      const occasionLooks = isWarm
        ? [
            { title: 'LOOK 01 — Everyday Office & Quiet Luxury', formula: 'Warm Ivory silk blouse + Tailored Camel blazer + Espresso loafers + Brushed 18K gold hoop earrings.' },
            { title: 'LOOK 02 — Romantic Date & Golden Hour', formula: 'Terracotta ribbed knit + Cream satin midi skirt + Glazed fig-coral lip + Champagne gold delicate chain.' },
            { title: 'LOOK 03 — Formal Event & Camera Flash', formula: 'Deep Forest Olive or Bronze velvet dress + Molten amber shimmer eye + Antique gold clutch.' },
          ]
        : [
            { title: 'LOOK 01 — Everyday Office & Seoul Chic', formula: 'Optic White crisp poplin shirt + Charcoal or Royal Navy structured blazer + Sterling silver studs.' },
            { title: 'LOOK 02 — Romantic Date & Twilight Glow', formula: 'Soft Lavender or Dusty Rose cashmere knit + Cool slate trousers + Blurred berry-mauve lip tint.' },
            { title: 'LOOK 03 — Formal Event & Camera Flash', formula: 'Obsidian Black or Velvet Crimson silk dress + Platinum crystal drops + High-gloss plum-red lip.' },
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

      const addIvoryHeader = (eyebrow, title, subtitle) => {
        doc.font(fontSansBold).fillColor(plum).fontSize(9).text(eyebrow.toUpperCase(), 50, 62, { characterSpacing: 3 });
        doc.font(fontSerifBold).fillColor(ink).fontSize(21).text(title, 50, 77);
        doc.font(fontSerifItalic).fillColor(mutedInk).fontSize(10.5).text(subtitle, 50, 105);
        doc.moveTo(50, 124).lineTo(doc.page.width - 50, 124).lineWidth(0.8).strokeColor('#D8C5BC').stroke();
        doc.y = 140;
      };

      // ---------------- PAGE 1: VOGUE KOREA EDITORIAL COVER (IVORY) ----------------
      addNewPage();
      // Top Obangsaek Couture Hairline Accent
      const cw = (doc.page.width - 40) / 4;
      doc.rect(20, 20, cw, 5).fill(celadon);
      doc.rect(20 + cw, 20, cw, 5).fill(plum);
      doc.rect(20 + cw * 2, 20, cw, 5).fill(gold);
      doc.rect(20 + cw * 3, 20, cw, 5).fill(ink);

      doc.font(fontSansBold).fillColor(plum).fontSize(10).text('K-ORACLE SEOUL  •  CHEONGDAM ATELIER EDITION', 50, 62, { align: 'center', width: doc.page.width - 100, characterSpacing: 4 });
      doc.font(fontSerifBold).fillColor(ink).fontSize(38).text('K-BEAUTY DOSSIER', 50, 90, { align: 'center', width: doc.page.width - 100, characterSpacing: 3 });
      doc.font(fontSerifItalic).fillColor(mutedInk).fontSize(12).text('12-Season Personal Colorimetry, Makeup & Salon Styling Lookbook', 50, 140, { align: 'center', width: doc.page.width - 100 });

      // Embedded Cheongdam Director Portrait
      const portraitPath = path.join(process.cwd(), 'public', 'images', 'report', 'persona-cheongdam.jpg');
      if (fs.existsSync(portraitPath)) {
        try {
          const imgSize = 185;
          const imgX = (doc.page.width - imgSize) / 2;
          const imgY = 182;
          doc.rect(imgX - 6, imgY - 6, imgSize + 12, imgSize + 12).lineWidth(1).strokeColor(gold).stroke();
          doc.image(portraitPath, imgX, imgY, { width: imgSize, height: imgSize });
        } catch (imgErr) {
          console.warn('PDF portrait embed skipped:', imgErr.message);
        }
      }

      // Diagnosis Plaque
      doc.roundedRect(90, 405, doc.page.width - 180, 74, 8).fillAndStroke(ink, gold);
      doc.font(fontSansBold).fillColor('#F5D68E').fontSize(9).text('OFFICIAL 12-SEASON DIAGNOSIS', 90, 418, { align: 'center', width: doc.page.width - 180, characterSpacing: 3 });
      doc.font(fontSerifBold).fillColor('#FAF7F2').fontSize(22).text(userTone.toUpperCase(), 90, 437, { align: 'center', width: doc.page.width - 180 });

      // 4-Column Colorimetry Spec Strip
      const specs = [
        { k: 'UNDERTONE', v: isWarm ? 'Golden Warm' : 'Pink-Blue Cool' },
        { k: 'CONTRAST', v: isDeep ? 'Medium-High' : 'Soft-Clear' },
        { k: 'BEST METAL', v: isWarm ? '18K Warm Gold' : '925 Silver / Platinum' },
        { k: 'SKIN FINISH', v: isWarm ? 'Satin Golden Glow' : 'Crisp Glass-Skin' },
      ];
      const specW = (doc.page.width - 100) / 4;
      specs.forEach((sp, i) => {
        const sx = 50 + i * specW;
        doc.rect(sx + 4, 512, specW - 8, 66).fillAndStroke(cardBg, '#DFD0C8');
        doc.font(fontSansBold).fillColor(plum).fontSize(8).text(sp.k, sx + 8, 524, { width: specW - 16, align: 'center', characterSpacing: 1.5 });
        doc.font(fontSerifBold).fillColor(ink).fontSize(11).text(sp.v, sx + 8, 544, { width: specW - 16, align: 'center' });
      });

      // Director Signature Quote
      doc.font(fontSerifItalic).fillColor(bodyInk).fontSize(11).text(
        '"True luxury is never wearing louder colors—it is aligning light, pigment, and texture with the exact frequency of your natural skin."',
        75,
        618,
        { align: 'center', width: doc.page.width - 150, lineGap: 5 }
      );
      doc.font(fontSansBold).fillColor(celadon).fontSize(9.5).text('— Director Seo-Yul, Cheongdam Personal Color Atelier (Seoul)', 50, 665, { align: 'center', width: doc.page.width - 100 });
      doc.font(fontSans).fillColor(mutedInk).fontSize(8.5).text(`VIP EDITION  •  ${new Date().getFullYear()}  •  WWW.THEKORACLE.COM`, 50, 745, { align: 'center', width: doc.page.width - 100, characterSpacing: 2 });

      // ---------------- PAGE 2: BEST 9 VS WORST 3 DRAPING + JEWELRY METAL TEST ----------------
      addNewPage();
      addIvoryHeader('CHAPTER 01 • COLOR DRAPING', '9 Best Signature Swatches vs. 3 Shades to Banish', `${userTone} — Verified Cheongdam Draping & Jewelry Metal Guide`);

      // 3x3 Best Swatches
      const startX = 78;
      const startY = 175;
      const colGap = 165;
      const rowGap = 92;
      swatches.forEach((sw, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = startX + col * colGap + 45;
        const cy = startY + row * rowGap;
        const hex = /^#[0-9A-Fa-f]{6}$/.test(sw.hex || '') ? sw.hex : '#9D174D';

        doc.circle(cx, cy, 24).fillAndStroke(hex, '#D8C5BC');
        doc.font(fontSansBold).fillColor(ink).fontSize(9.5).text(sw.name || `Shade ${idx + 1}`, cx - 65, cy + 30, { width: 130, align: 'center' });
        doc.font(fontSans).fillColor(mutedInk).fontSize(8).text(hex.toUpperCase(), cx - 65, cy + 43, { width: 130, align: 'center' });
      });

      // Worst 3 Shades Box
      const worstY = 455;
      doc.roundedRect(50, worstY, doc.page.width - 100, 145, 8).fillAndStroke(cardBg, '#E5BFC5');
      doc.font(fontSansBold).fillColor(crimson).fontSize(10).text('SHADES TO AVOID NEAR YOUR FACE (WORST 3)', 68, worstY + 14, { characterSpacing: 1.5 });
      worstSwatches.forEach((ws, idx) => {
        const wx = 78 + idx * 165;
        const wy = worstY + 62;
        doc.circle(wx + 24, wy, 18).fillAndStroke(ws.hex, crimson);
        doc.moveTo(wx + 12, wy - 12).lineTo(wx + 36, wy + 12).lineWidth(1.5).strokeColor(crimson).stroke();
        doc.font(fontSansBold).fillColor(ink).fontSize(9).text(ws.name, wx - 12, wy + 25, { width: 95, align: 'center' });
        doc.font(fontSans).fillColor(mutedInk).fontSize(7.5).text(ws.why, wx - 22, wy + 39, { width: 120, align: 'center', lineGap: 2 });
      });

      // Jewelry Metal Test Strip
      const metalY = 625;
      doc.roundedRect(50, metalY, doc.page.width - 100, 120, 8).fillAndStroke(softBg, '#D8C5BC');
      doc.font(fontSansBold).fillColor(ink).fontSize(10).text('JEWELRY & HARDWARE METAL TEST', 68, metalY + 14, { characterSpacing: 1.5 });
      const metals = [
        { name: '18K Yellow Gold', hex: '#D4AF37', status: isWarm ? 'BEST MATCH' : 'AVOID', color: isWarm ? celadon : crimson },
        { name: 'Warm Rose Gold', hex: '#E0A99B', status: isWarm ? 'EXCELLENT' : 'SOFT OK', color: celadon },
        { name: '925 Silver / Platinum', hex: '#D4D8DD', status: isWarm ? 'AVOID' : 'BEST MATCH', color: isWarm ? crimson : celadon },
      ];
      metals.forEach((mt, i) => {
        const mx = 74 + i * 162;
        const my = metalY + 62;
        doc.circle(mx + 22, my, 18).fillAndStroke(mt.hex, '#8C767F');
        doc.font(fontSansBold).fillColor(ink).fontSize(9).text(mt.name, mx + 48, my - 12, { width: 100 });
        doc.font(fontSansBold).fillColor(mt.color).fontSize(8.5).text(mt.status, mx + 48, my + 4, { width: 100 });
      });

      // ---------------- PAGE 3: 5-AXIS MOOD PROFILE & CURATED K-BEAUTY PRODUCT TABLE ----------------
      addNewPage();
      addIvoryHeader('CHAPTER 02 • MOOD & MAKEUP KIT', '5-Axis Aesthetic Mood & Olive Young / YesStyle Kit', 'Exact K-Beauty products calibrated for your undertone & contrast');

      // 5-Axis Mood Bars
      const moodNames = isKo ? ['러블리 (Lovely)', '시크 (Chic)', '우아함 (Elegant)', '내추럴 (Natural)', '글래머러스 (Glam)'] : ['Lovely', 'Chic', 'Elegant', 'Natural', 'Glamorous'];
      let mY = 152;
      moodNames.forEach((label, i) => {
        const pct = Math.min(100, Math.max(20, Number(moodScores[i]) || 78));
        const barX = 165;
        const barW = doc.page.width - 270;
        doc.font(fontSansBold).fillColor(ink).fontSize(10).text(label, 50, mY - 2, { width: 102, align: 'right' });
        doc.roundedRect(barX, mY, barW, 11, 5).fill('#EAE0DA');
        doc.roundedRect(barX, mY, Math.max(10, barW * (pct / 100)), 11, 5).fill(i % 2 === 0 ? plum : celadon);
        doc.font(fontSansBold).fillColor(plum).fontSize(10).text(`${pct}%`, barX + barW + 14, mY - 2);
        mY += 32;
      });

      // Curated K-Beauty Shopping Table
      const tblY = 340;
      doc.font(fontSerifBold).fillColor(ink).fontSize(15).text('Curated K-Beauty Makeup Blueprint (Ready-to-Buy)', 50, tblY);
      doc.font(fontSans).fillColor(mutedInk).fontSize(9.5).text('Use VIP Reward Code KVIBE777 on YesStyle for extra discount on every item below.', 50, tblY + 22);

      let rowY = tblY + 46;
      shoppingList.forEach((item, idx) => {
        doc.rect(50, rowY, doc.page.width - 100, 62).fillAndStroke(idx % 2 === 0 ? cardBg : softBg, '#DFD0C8');
        doc.font(fontSansBold).fillColor(plum).fontSize(8.5).text(item.cat.toUpperCase(), 64, rowY + 11, { characterSpacing: 1.2 });
        doc.font(fontSerifBold).fillColor(ink).fontSize(11.5).text(item.prod, 64, rowY + 25, { width: doc.page.width - 130 });
        doc.font(fontSans).fillColor(mutedInk).fontSize(9).text(item.note, 64, rowY + 43, { width: doc.page.width - 130 });
        rowY += 68;
      });

      // ---------------- PAGE 4: CHEONGDAM DIRECTOR EDITORIAL ANALYSIS ----------------
      addNewPage();
      addIvoryHeader('CHAPTER 03 • DIRECTOR EDITORIAL', 'Cheongdam Celebrity Match & Styling Narrative', `Personalized essay curated for ${userTone}`);

      const cleanedText = (data?.reportText || 'Your Cheongdam styling dossier is ready.')
        .replace(/\[MOOD_SCORES:[^\]]+\]/gi, '')
        .replace(/\[HEX:\s*(#[0-9A-Fa-f]{6})\]/gi, '($1)');
      cleanedText.split('\n').forEach((rawLine) => {
        const match = rawLine.match(/^\[CATEGORY:\s*(.*?)\]/i) || rawLine.match(/^#{2,3}\s+(.*)/);
        if (match) {
          if (doc.y > 680) addNewPage();
          doc.moveDown(0.7);
          doc.font(fontSerifBold).fillColor(plum).fontSize(13.5).text(cleanMarkdownLine(match[1]), 50, doc.y, { width: doc.page.width - 100 });
          doc.moveDown(0.3);
        } else if (rawLine.trim().length > 0) {
          if (doc.y > 730) {
            addNewPage();
            doc.y = 68;
          }
          doc.font(fontSerif).fillColor(bodyInk).fontSize(10.5).text(cleanMarkdownLine(rawLine), 50, doc.y, { width: doc.page.width - 100, lineGap: 5 });
          doc.moveDown(0.25);
        }
      });

      // ---------------- PAGE 5: WARDROBE DO/DON'T & 3 OCCASION OUTFIT LOOKBOOKS ----------------
      addNewPage();
      addIvoryHeader('CHAPTER 04 • WARDROBE LOOKBOOK', 'Wardrobe Do’s & Don’ts + 3 Occasion Outfit Formulas', 'Effortless Seoul styling formulas for work, dates, and formal events');

      // 2-Column Wardrobe Do's & Don'ts
      const colW = (doc.page.width - 116) / 2;
      doc.roundedRect(50, 148, colW, 215, 8).fillAndStroke(cardBg, '#B7D5CE');
      doc.font(fontSansBold).fillColor(celadon).fontSize(10).text("DO'S — WEAR NEAR FACE", 64, 162, { characterSpacing: 1.5 });
      let dy = 184;
      wardrobeDos.slice(0, 3).forEach((item) => {
        doc.font(fontSans).fillColor(bodyInk).fontSize(9.5).text(`✓  ${item}`, 64, dy, { width: colW - 26, lineGap: 3 });
        dy = doc.y + 10;
      });

      const rightX = 50 + colW + 16;
      doc.roundedRect(rightX, 148, colW, 215, 8).fillAndStroke(cardBg, '#E5BFC5');
      doc.font(fontSansBold).fillColor(crimson).fontSize(10).text("DON'TS — AVOID NEAR FACE", rightX + 14, 162, { characterSpacing: 1.5 });
      let ny = 184;
      wardrobeDonts.slice(0, 3).forEach((item) => {
        doc.font(fontSans).fillColor(bodyInk).fontSize(9.5).text(`✕  ${item}`, rightX + 14, ny, { width: colW - 26, lineGap: 3 });
        ny = doc.y + 10;
      });

      // 3 Ready-to-Wear Occasion Lookbooks
      doc.font(fontSerifBold).fillColor(ink).fontSize(15).text('3 Ready-to-Wear Cheongdam Outfit Formulas', 50, 392);
      let ly = 424;
      occasionLooks.forEach((lk) => {
        doc.roundedRect(50, ly, doc.page.width - 100, 96, 8).fillAndStroke(cardBg, '#DFD0C8');
        doc.rect(50, ly, 6, 96).fill(plum);
        doc.font(fontSansBold).fillColor(plum).fontSize(10.5).text(lk.title, 70, ly + 15);
        doc.font(fontSerif).fillColor(bodyInk).fontSize(10.5).text(lk.formula, 70, ly + 36, { width: doc.page.width - 140, lineGap: 4 });
        ly += 108;
      });

      // ---------------- PAGE 6: SALON HAIR SPEC CARD & 7-DAY PRINTABLE GLOW-UP CHECKLIST ----------------
      addNewPage();
      addIvoryHeader('CHAPTER 05 • SALON SPEC & 7-DAY RITUAL', 'Salon Hair Formula Card & 7-Day Glow-Up Checklist', 'Show the dark spec card below directly to your hairstylist');

      // Tear-Out Dark Couture Salon Spec Card
      doc.roundedRect(50, 148, doc.page.width - 100, 185, 10).fillAndStroke(ink, gold);
      doc.font(fontSansBold).fillColor('#F5D68E').fontSize(9.5).text('CHEONGDAM SALON HAIR COLORIST SPECIFICATION CARD', 72, 166, { characterSpacing: 2 });
      doc.moveTo(72, 186).lineTo(doc.page.width - 72, 186).lineWidth(0.5).strokeColor('#4A3F45').stroke();

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(8.5).text('TARGET SHADE', 72, 198);
      doc.font(fontSerifBold).fillColor('#FFFFFF').fontSize(13.5).text(hair.targetShade || '', 72, 211, { width: doc.page.width - 144 });

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(8.5).text('BLEACH / LIFT LEVEL', 72, 240);
      doc.font(fontSans).fillColor('#E4E4E7').fontSize(11).text(hair.bleachLevel || '', 72, 253, { width: doc.page.width - 144 });

      doc.font(fontSansBold).fillColor('#A1A1AA').fontSize(8.5).text('TONER FORMULA & SILHOUETTE', 72, 278);
      doc.font(fontSansBold).fillColor('#F472B6').fontSize(11).text(`${hair.tonerFormula || ''}  •  Face-framing soft Seoul layers`, 72, 291, { width: doc.page.width - 144 });

      // 7-Day Printable Glow-Up Checklist
      doc.font(fontSerifBold).fillColor(ink).fontSize(15).text('7-Day Cheongdam Glow-Up Action Checklist', 50, 362);
      const sevenDays = [
        'DAY 1 — Swap heavy matte primer for an undertone-matched tone-up glass-skin base.',
        'DAY 2 — Apply the 2-step Cheongdam blurred gradient lip (base veil + center point tint).',
        'DAY 3 — Audit collarbone jewelry: keep only your winning metallic tone near your face.',
        'DAY 4 — Move 3 Best-Palette upper-body tops to the front of your closet.',
        'DAY 5 — Soften brow shade to match your exact warm/cool hair & skin temperature.',
        'DAY 6 — Save this Salon Hair Formula Card before your next color appointment.',
        'DAY 7 — Take a natural window-light selfie in your top Best Shade as your shopping benchmark.',
      ];
      let cy = 394;
      sevenDays.forEach((stepText) => {
        doc.rect(54, cy + 2, 12, 12).lineWidth(1).strokeColor(plum).stroke();
        doc.font(fontSans).fillColor(bodyInk).fontSize(10).text(stepText, 76, cy, { width: doc.page.width - 130, lineGap: 3 });
        cy += 42;
      });

      doc.roundedRect(50, 704, doc.page.width - 100, 46, 8).fillAndStroke(softBg, gold);
      doc.font(fontSansBold).fillColor(ink).fontSize(10).text('VIP SHOPPING PERK: Enter Reward Code  KVIBE777  on YesStyle for extra VIP savings.', 50, 721, { align: 'center', width: doc.page.width - 100 });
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
