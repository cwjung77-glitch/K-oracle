const { Solar } = require('lunar-javascript');

const STEMS = {
  '甲': 'Gap (Yang Wood)',
  '乙': 'Eul (Yin Wood)',
  '丙': 'Byeong (Yang Fire)',
  '丁': 'Jeong (Yin Fire)',
  '戊': 'Mu (Yang Earth)',
  '己': 'Gi (Yin Earth)',
  '庚': 'Gyeong (Yang Metal)',
  '辛': 'Sin (Yin Metal)',
  '壬': 'Im (Yang Water)',
  '癸': 'Gye (Water)',
};

const BRANCHES = {
  '子': 'Ja (Rat / Water)',
  '丑': 'Chuk (Ox / Earth)',
  '寅': 'In (Tiger / Wood)',
  '卯': 'Myo (Rabbit / Wood)',
  '辰': 'Jin (Dragon / Earth)',
  '巳': 'Sa (Snake / Fire)',
  '午': 'Oh (Horse / Fire)',
  '未': 'Mi (Goat / Earth)',
  '申': 'Sin (Monkey / Metal)',
  '酉': 'Yu (Rooster / Metal)',
  '戌': 'Sul (Dog / Earth)',
  '亥': 'Hae (Pig / Water)',
};

const ELEMENT_BY_STEM = {
  '甲': 'Wood', '乙': 'Wood',
  '丙': 'Fire', '丁': 'Fire',
  '戊': 'Earth', '己': 'Earth',
  '庚': 'Metal', '辛': 'Metal',
  '壬': 'Water', '癸': 'Water',
};

const DAEWOON_THEMES = {
  Wood: {
    title: 'Growth & Expansion Cycle',
    summary: 'A decade of pioneering breakthroughs, fresh creative identity, and building lasting foundations from the ground up.',
    action: 'Launch visible personal projects, invest in new skills, and expand your global network.',
  },
  Fire: {
    title: 'Spotlight & Virality Cycle',
    summary: 'Peak visibility, charisma, and magnetic recognition. Your voice and aesthetic naturally draw crowds and acclaim.',
    action: 'Step onto bigger stages, publish consistently, and guard against burnout by pacing your energy.',
  },
  Earth: {
    title: 'Harvest & Stability Cycle',
    summary: 'A grounding era where past efforts consolidate into tangible wealth, trusted alliances, and real estate/asset stability.',
    action: 'Formalize contracts, build long-term financial systems, and anchor your core inner circle.',
  },
  Metal: {
    title: 'Refinement & Authority Cycle',
    summary: 'Sharp discipline, decisive pruning, and executive leadership. Cutting distractions unlocks high-status rewards.',
    action: 'Raise your standards, negotiate higher value for your expertise, and eliminate energy drains.',
  },
  Water: {
    title: 'Wisdom & Reinvention Cycle',
    summary: 'Deep strategic flow, emotional intelligence, and cross-border mobility. Quiet mastery leads to sudden breakthroughs.',
    action: 'Trust long-term intuition, explore international opportunities, and build scalable passive assets.',
  },
};

function getKoreanSaju(year, month, day, hour, minute, options = {}) {
  try {
    const {
      useTrueSolarTime = true, // -30 min Korean True Solar Time (진태양시) adjustment
      useYajasi = true,        // Night Rat Hour (야자시 23:00-23:59 stays on same day)
      gender = 'female',
    } = options;

    let y = parseInt(year, 10);
    let mo = parseInt(month, 10);
    let d = parseInt(day, 10);
    let h = hour !== undefined && hour !== null && !isNaN(hour) ? parseInt(hour, 10) : 12;
    let mi = minute !== undefined && minute !== null && !isNaN(minute) ? parseInt(minute, 10) : 0;

    // Apply -30 minute True Solar Time (진태양시) correction if enabled
    const dt = new Date(Date.UTC(y, mo - 1, d, h, mi, 0));
    if (useTrueSolarTime) {
      dt.setUTCMinutes(dt.getUTCMinutes() - 30);
    }

    const adjY = dt.getUTCFullYear();
    const adjMo = dt.getUTCMonth() + 1;
    const adjD = dt.getUTCDate();
    const adjH = dt.getUTCHours();
    const adjMi = dt.getUTCMinutes();

    const solar = Solar.fromYmdHms(adjY, adjMo, adjD, adjH, adjMi, 0);
    const lunar = solar.getLunar();
    const bazi = lunar.getEightChar();

    // Configure Yajasi (sect=2 keeps 23:00-23:59 day pillar on current day; sect=1 advances day pillar)
    if (typeof bazi.setSect === 'function') {
      bazi.setSect(useYajasi ? 2 : 1);
    }

    const yearGan = bazi.getYearGan();
    const yearZhi = bazi.getYearZhi();
    const monthGan = bazi.getMonthGan();
    const monthZhi = bazi.getMonthZhi();
    const dayGan = bazi.getDayGan();
    const dayZhi = bazi.getDayZhi();
    const timeGan = bazi.getTimeGan();
    const timeZhi = bazi.getTimeZhi();

    // Compute 10-Year Daewoon (대운) Cycles via lunar-javascript Yun engine
    let daewoon = [];
    try {
      const genderCode = String(gender).toLowerCase() === 'male' ? 1 : 0;
      const yun = bazi.getYun(genderCode);
      const daYunList = yun.getDaYun();
      daewoon = daYunList
        .slice(1, 9) // 8 major 10-year chapters
        .map((dy) => {
          const gz = dy.getGanZhi() || '';
          const g = gz.charAt(0);
          const z = gz.charAt(1);
          const el = ELEMENT_BY_STEM[g] || 'Earth';
          const themeInfo = DAEWOON_THEMES[el] || DAEWOON_THEMES.Earth;
          return {
            startAge: dy.getStartAge(),
            endAge: dy.getEndAge(),
            startYear: dy.getStartYear(),
            endYear: dy.getEndYear(),
            hanja: gz,
            stem: STEMS[g] || g,
            branch: BRANCHES[z] || z,
            element: el,
            title: themeInfo.title,
            summary: themeInfo.summary,
            action: themeInfo.action,
          };
        })
        .filter((dItem) => dItem.hanja);
    } catch (e) {
      console.warn('Daewoon calc fallback:', e.message);
    }

    return {
      yearPillar: `${STEMS[yearGan] || yearGan} / ${BRANCHES[yearZhi] || yearZhi}`,
      monthPillar: `${STEMS[monthGan] || monthGan} / ${BRANCHES[monthZhi] || monthZhi}`,
      dayPillar: `${STEMS[dayGan] || dayGan} / ${BRANCHES[dayZhi] || dayZhi}`,
      hourPillar: `${STEMS[timeGan] || timeGan} / ${BRANCHES[timeZhi] || timeZhi}`,
      dayMaster: STEMS[dayGan] || dayGan,
      dayElement: ELEMENT_BY_STEM[dayGan] || 'Earth',
      precision: {
        trueSolarTime: useTrueSolarTime,
        yajasi: useYajasi,
        adjustedTime: `${String(adjH).padStart(2, '0')}:${String(adjMi).padStart(2, '0')}`,
      },
      daewoon,
      raw: {
        year: yearGan + yearZhi,
        month: monthGan + monthZhi,
        day: dayGan + dayZhi,
        time: timeGan + timeZhi,
      },
    };
  } catch (error) {
    console.error('Saju Calculation Error:', error);
    return null;
  }
}

module.exports = { getKoreanSaju };
