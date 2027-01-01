import { PlanetName } from 'src/app/type/enum/planet';
import { Zodiac } from 'src/app/type/enum/zodiac';
import { DateRequest } from 'src/app/type/interface/request-data';
import {
  HoroDateTime,
  Promittor,
  PromittorType,
  Significator,
} from 'src/app/type/interface/response-data';
import { degreeToDMS, zodiacLong } from 'src/app/utils/horo-math/horo-math';
import {
  getPromittorPlanet as getPromittorPlanetUtil,
  MINOR_ASPECT_PROMITTOR_TYPES,
  TRADITIONAL_PROMITTOR_TYPES,
} from 'src/app/utils/promittor/promittor';
import { Horoconfig } from 'src/app/services/config/horo-config.service';

export const ALL_SIGNIFICATORS: PlanetName[] = [
  PlanetName.ASC,
  PlanetName.MC,
  PlanetName.DSC,
  PlanetName.IC,
  PlanetName.Sun,
  PlanetName.Moon,
  PlanetName.Mercury,
  PlanetName.Venus,
  PlanetName.Mars,
  PlanetName.Jupiter,
  PlanetName.Saturn,
  PlanetName.MeanNorthNode,
  PlanetName.MeanSouthNode,
  PlanetName.TrueNorthNode,
  PlanetName.TrueSouthNode,
  PlanetName.PartOfFortune,
];

export const ALL_CUSP_SIGNIFICATORS: number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
];

export function formatDate(date: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}): string {
  return `${date.year}-${date.month.toString().padStart(2, '0')}-${date.day.toString().padStart(2, '0')} ${date.hour.toString().padStart(2, '0')}:${date.minute.toString().padStart(2, '0')}:${date.second.toString().padStart(2, '0')}`;
}

export function formatArc(arc: number): string {
  const dms = degreeToDMS(arc);
  const sign = arc >= 0 ? '' : '-';
  return `${sign}${Math.abs(dms.d)}°${Math.abs(dms.m).toString().padStart(2, '0')}'${Math.abs(dms.s).toString().padStart(2, '0')}"`;
}

/**
 * 带正负号的度分秒格式（赤经、赤纬、黄纬用）
 */
export function formatDegreeWithSign(value: number): string {
  const dms = degreeToDMS(value);
  const sign = value >= 0 ? '+' : '-';
  return `${sign}${Math.abs(dms.d)}°${Math.abs(dms.m).toString().padStart(2, '0')}'${Math.abs(dms.s).toString().padStart(2, '0')}"`;
}

/**
 * 黄道经度拆分为星座与星座内度分秒（星座字形由模板经占星字体渲染）
 */
export function formatEclipticLong(long: number): {
  zodiac: Zodiac;
  dms: string;
} {
  const { zodiac, long: signLong } = zodiacLong(long);
  const dms = degreeToDMS(signLong);
  return {
    zodiac,
    dms: `${dms.d}°${dms.m.toString().padStart(2, '0')}'${dms.s.toString().padStart(2, '0')}"`,
  };
}

export function addYears(
  date: HoroDateTime | DateRequest,
  years: number,
): HoroDateTime {
  return {
    year: date.year + years,
    month: date.month,
    day: date.day,
    hour: date.hour,
    minute: date.minute,
    second: date.second,
    tz: date.tz,
  };
}

export function getCurrentDateMinusYears(
  years: number,
  tz: number,
): HoroDateTime {
  const now = new Date();
  return {
    year: now.getFullYear() - years,
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
    second: now.getSeconds(),
    tz,
  };
}

export function getSignificatorPlanet(sig: Significator): PlanetName | null {
  if ('planet' in sig) return sig.planet;
  return null;
}

export function getSignificatorCusp(sig: Significator): number | null {
  if ('cusp' in sig) return sig.cusp;
  return null;
}

export function getSignificatorDisplayText(
  sig: PlanetName,
  config: Horoconfig,
): string {
  // 四轴为文本，其余天体统一使用占星字体字形，需配合 getSignificatorDisplayFontFamily 指定字体
  if (sig === PlanetName.MC) return 'MC';
  if (sig === PlanetName.ASC) return 'ASC';
  if (sig === PlanetName.DSC) return 'DSC';
  if (sig === PlanetName.IC) return 'IC';
  return config.planetFontString(sig);
}

/**
 * Significator 显示字体类（下拉选项按此绑定 class）
 * 四轴为普通文本，其余天体（七行星、南北交点、福点）使用占星字体渲染字形。
 * 下拉 overlay 富内容经 Ionic sanitizer 会剥离 style 属性，仅保留 class，
 * 故通过全局样式 astro-font 指定字体
 * @param sig 行星名
 * @param config 配置服务
 * @returns 需要指定字体时返回字体类名，否则返回 null（使用默认字体）
 */
export function getSignificatorDisplayFontClass(
  sig: PlanetName,
  config: Horoconfig,
): string | null {
  if (config.planetFontFamily(sig) === config.astrologyFont) {
    return 'astro-font';
  }
  return null;
}

export function checkSignificator(
  significator: Significator,
  selectedPlanets: PlanetName[],
  selectedCusps: number[],
): boolean {
  if (selectedPlanets.length === 0 && selectedCusps.length === 0) return true;
  if ('planet' in significator) {
    return selectedPlanets.includes(significator.planet);
  }
  if ('cusp' in significator) {
    return selectedCusps.includes(significator.cusp);
  }
  return false;
}

/**
 * 相位类型下拉的分组选项
 */
export enum PromittorTypeFilter {
  All = 'all',
  Traditional = 'traditional',
  Minor = 'minor',
}

// 下拉选中项：分组选项或具体相位类型
export type PromittorTypeFilterValue = PromittorType | PromittorTypeFilter;

/**
 * 相位类型下拉选中项归一化：
 * - 「全部」选中时，确认后取消其它所有选中项，仅保留「全部」
 * - 「传统」「次要」同时选中等于「全部」
 * - 未选「全部」时，新选中「传统」/「次要」取消该组各具体相位类型的选中
 * - 无任何选中时回到「全部」
 */
export function normalizePromittorTypeFilter(
  previous: PromittorTypeFilterValue[],
  next: PromittorTypeFilterValue[],
): PromittorTypeFilterValue[] {
  // 防御性编码：去重
  let result = Array.from(new Set(next));
  if (result.includes(PromittorTypeFilter.All)) {
    return [PromittorTypeFilter.All];
  }
  if (
    result.includes(PromittorTypeFilter.Traditional) &&
    result.includes(PromittorTypeFilter.Minor)
  ) {
    return [PromittorTypeFilter.All];
  }
  if (
    result.includes(PromittorTypeFilter.Traditional) &&
    !previous.includes(PromittorTypeFilter.Traditional)
  ) {
    result = result.filter(
      (v) =>
        !TRADITIONAL_PROMITTOR_TYPES.includes(v as PromittorType),
    );
  }
  if (
    result.includes(PromittorTypeFilter.Minor) &&
    !previous.includes(PromittorTypeFilter.Minor)
  ) {
    result = result.filter(
      (v) => !MINOR_ASPECT_PROMITTOR_TYPES.includes(v as PromittorType),
    );
  }
  if (result.length === 0) return [PromittorTypeFilter.All];
  return result;
}

/**
 * 相位类型筛选：空或含「全部」时全部显示，「传统」「次要」展开为对应具体相位类型后取并集
 */
export function checkPromittorTypeFilter(
  promittor: Promittor,
  selected: PromittorTypeFilterValue[],
): boolean {
  if (
    selected.length === 0 ||
    selected.includes(PromittorTypeFilter.All)
  ) {
    return true;
  }
  const types = new Set<PromittorType>();
  for (const value of selected) {
    if (value === PromittorTypeFilter.Traditional) {
      TRADITIONAL_PROMITTOR_TYPES.forEach((t) => types.add(t));
    } else if (value === PromittorTypeFilter.Minor) {
      MINOR_ASPECT_PROMITTOR_TYPES.forEach((t) => types.add(t));
    } else {
      types.add(value as PromittorType);
    }
  }
  return Array.from(types).some((type) => type in promittor);
}

export function checkPromittorType(
  promittor: Promittor,
  filter: PromittorType[],
): boolean {
  if (filter.length === 0) return true;
  return filter.some((type) => type in promittor);
}

export function checkPromittorPlanet(
  promittor: Promittor,
  selected: PlanetName[],
): boolean {
  if (selected.length === 0) return true;
  const planet = getPromittorPlanetUtil(promittor);
  if (planet === null) return false;
  return selected.includes(planet);
}

export function checkDateRange(
  date: HoroDateTime,
  startDate: HoroDateTime,
  endDate: HoroDateTime,
): boolean {
  const dateTime = dateToNumber(date);
  if (dateTime < dateToNumber(startDate)) return false;
  if (dateTime > dateToNumber(endDate)) return false;
  return true;
}

export function dateToNumber(date: HoroDateTime): number {
  return new Date(
    date.year,
    date.month - 1,
    date.day,
    date.hour,
    date.minute,
    date.second,
  ).getTime();
}
