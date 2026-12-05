import { Solar } from 'lunar-javascript';

const HEAVENLY_STEMS_KR = {
  '甲': 'Gap (Yang Wood)', '乙': 'Eul (Yin Wood)',
  '丙': 'Byeong (Yang Fire)', '丁': 'Jeong (Yin Fire)',
  '戊': 'Mu (Yang Earth)', '己': 'Gi (Yin Earth)',
  '庚': 'Gyeong (Yang Metal)', '辛': 'Sin (Yin Metal)',
  '壬': 'Im (Yang Water)', '癸': 'Gye (Yin Water)',
};

const EARTHLY_BRANCHES_KR = {
  '子': 'Ja (Rat)', '丑': 'Chuk (Ox)', '寅': 'In (Tiger)', '卯': 'Myo (Rabbit)',
  '辰': 'Jin (Dragon)', '巳': 'Sa (Snake)', '午': 'O (Horse)', '未': 'Mi (Goat)',
  '申': 'Sin (Monkey)', '酉': 'Yu (Rooster)', '戌': 'Sul (Dog)', '亥': 'Hae (Pig)',
};

const ELEMENT_BY_STEM = {
  '甲': 'Wood', '乙': 'Wood',
  '丙': 'Fire', '丁': 'Fire',
  '戊': 'Earth', '己': 'Earth',
  '庚': 'Metal', '辛': 'Metal',
  '壬': 'Water', '癸': 'Water',
};

export function getSajuFromDate(dateString, timeString = '12:00', options = {}) {
  if (!dateString) return null;
  const parts = dateString.split('-');
  if (parts.length !== 3) return null;

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  let hour = 12;
  let minute = 0;
  if (timeString && timeString.includes(':')) {
    const tParts = timeString.split(':');
    hour = parseInt(tParts[0], 10) || 12;
    minute = parseInt(tParts[1], 10) || 0;
  }

  const { useTrueSolarTime = true, useYajasi = true } = options;
  const dt = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  if (useTrueSolarTime && timeString && timeString !== 'Unknown') {
    dt.setUTCMinutes(dt.getUTCMinutes() - 30);
  }

  const solar = Solar.fromYmdHms(
    dt.getUTCFullYear(),
    dt.getUTCMonth() + 1,
    dt.getUTCDate(),
    dt.getUTCHours(),
    dt.getUTCMinutes(),
    0
  );
  const lunar = solar.getLunar();
  const bazi = lunar.getEightChar();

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

  return {
    year: {
      stem: HEAVENLY_STEMS_KR[yearGan] || yearGan,
      branch: EARTHLY_BRANCHES_KR[yearZhi] || yearZhi,
      hanja: `${yearGan}${yearZhi}`,
    },
    month: {
      stem: HEAVENLY_STEMS_KR[monthGan] || monthGan,
      branch: EARTHLY_BRANCHES_KR[monthZhi] || monthZhi,
      hanja: `${monthGan}${monthZhi}`,
    },
    day: {
      stem: HEAVENLY_STEMS_KR[dayGan] || dayGan,
      branch: EARTHLY_BRANCHES_KR[dayZhi] || dayZhi,
      hanja: `${dayGan}${dayZhi}`,
      element: ELEMENT_BY_STEM[dayGan] || 'Earth',
    },
    hour: {
      stem: HEAVENLY_STEMS_KR[timeGan] || timeGan,
      branch: EARTHLY_BRANCHES_KR[timeZhi] || timeZhi,
      hanja: `${timeGan}${timeZhi}`,
    },
    precision: {
      trueSolarTime: useTrueSolarTime,
      yajasi: useYajasi,
    },
  };
}
