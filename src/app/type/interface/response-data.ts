import { FixedStarName } from '../enum/fixed-star';
import { PlanetName, PlanetSpeedState } from '../enum/planet';
import { LunarMansionsName } from '../enum/qizheng';

export interface HoroDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  tz: number; //时区
}

export interface GeoPosition {
  long: number;
  lat: number;
}

/**
 * 本命星盘行星
 */
export interface Planet {
  // id,     七颗行星，北交，莉莉丝按瑞士星历表的行星编号。ASC: -1, MC: -2, DES: -3, IC: -4。南交点：北交点*-1
  name: PlanetName;

  // 行星的黄经
  long: number;
  //行星的黄纬
  lat: number;
  // 行星在黄道上每日的移动速度
  speed: number;
  // 行星的赤经
  ra: number;
  // 行星的赤纬
  dec: number;
  // 行星的容许度
  orb: number;
  //   星速度状态：快、平均、慢
  speed_state: PlanetSpeedState;
}

/**
 * 相位
 */
export interface Aspect {
  aspect_value: number;
  apply: boolean;
  d: number;
  p0: PlanetName;
  p1: PlanetName;
}

export interface FixedStar {
  // 恒星的名称
  fixed_star: FixedStarName;
  // 恒星距星的黄道经度
  long: number;
  // 行星在黄道上的入宿名
  xiu: LunarMansionsName;
  // 行星在黄道上的入宿度
  xiu_degree: number;
  // 描述
  desc: string;
}

/**
 * 古代星盘行星（horo-api 返回）
 */
export interface HistoricalPlanet {
  name: PlanetName;
  longitude: number; // 十进制度黄经
  latitude: number; // 十进制度黄纬（北正南负）
}

/**
 * 古代星盘计算响应（horo-api）
 */
export interface HistoricalHoroResponse {
  planets: HistoricalPlanet[];
  cusps: number[]; // 12宫头十进制度
  aspects: Aspect[];
  antiscoins: Aspect[];
  contraantiscias: Aspect[];
}

/**
 * 本命星盘的返回数据
 */
export interface Horoscope {
  date: HoroDateTime;
  geo: GeoPosition;
  house_name: string;

  cusps: Array<number>;
  asc: Planet;
  mc: Planet;
  dsc: Planet;
  ic: Planet;
  planets: Array<Planet>;
  // 福点
  part_of_fortune: Planet;

  is_diurnal: boolean;
  // 日主星、时主星（衍生盘不含此数据）
  planetary_day?: PlanetName;
  planetary_hours?: PlanetName;
  aspects: Array<Aspect>;
  // 映点
  antiscoins: Array<Aspect>;
  // 反映点
  contraantiscias: Array<Aspect>;
  // 恒星
  fixed_stars: Array<FixedStar>;
}

/**
 * 衍生盘的返回数据
 * 以指定行星的斜升(OA)为基准计算的星盘，
 * 行星、恒星数据直接复用本命盘，不含日主星、时主星
 */
export interface DerivedHoroscope extends Horoscope {
  // 衍生盘的基准行星
  planet_name: PlanetName;
}

export interface Profection {
  // 年小限所在宫位
  year_house: number;
  // 月小限所在宫位
  month_house: number;
  // 日小限所在宫位
  day_house: number;
  // 时小限所在宫位
  hour_house: number;
  // 每宫对应的日小限开始时间
  date_per_house: Array<HoroDateTime>;
  // 每宫对应的时小限开始时间
  hour_per_house: Array<HoroDateTime>;
}

export interface SecondaryProgression {
  native_date: HoroDateTime;
  process_date: HoroDateTime;
  solar_return_date: HoroDateTime;
  progression_date: HoroDateTime;
  horoscope: Horoscope;
}

/**
 * 比较星盘的返回数据
 * 可用于Transit
 */
export interface HoroscopeComparison {
  // 原星盘时间
  original_date: HoroDateTime;
  // 比较盘时间
  comparison_date: HoroDateTime;

  // 原星盘的地理位置
  original_geo: GeoPosition;
  // 比较星盘的地理位置
  comparison_geo: GeoPosition;

  // 星盘的宫位
  house_name: string;
  // 原盘12宫头黄经度数
  houses_cusps: Array<number>;
  // 比较盘12宫头黄经度数
  comparison_cusps: Array<number>;

  // 上升点
  original_asc: Planet;
  comparison_asc: Planet;

  // 中天
  original_mc: Planet;
  comparison_mc: Planet;

  // 下降点
  original_dsc: Planet;
  comparison_dsc: Planet;

  // 天底
  original_ic: Planet;
  comparison_ic: Planet;
  // 福点
  original_part_of_fortune: Planet;
  comparison_part_of_fortune: Planet;

  // 七颗行星
  original_planets: Array<Planet>;
  comparison_planets: Array<Planet>;

  // 行星相位，仅包含四轴、行星间的相位
  aspects: Array<Aspect>;
  // 映点
  antiscoins: Array<Aspect>;
  // 反映点
  contraantiscias: Array<Aspect>;
}

/**
 * 太阳弧比较盘返回数据
 * 本命盘为内圈，太阳弧推进为外圈（太阳弧盘无独立宫位）
 */
export interface SolarArcComparison {
  native_date: HoroDateTime;
  process_date: HoroDateTime;
  geo: GeoPosition;
  house_name: string;
  // 太阳弧弧长（度）
  solar_arc: number;
  // 本命盘12宫头黄经度数（内圈）
  cusps: Array<number>;
  // 本命侧
  asc: Planet;
  mc: Planet;
  dsc: Planet;
  ic: Planet;
  part_of_fortune: Planet;
  planets: Array<Planet>;
  // 太阳弧侧（外圈，黄经 = 本命黄经 + 弧）
  solar_arc_asc: Planet;
  solar_arc_mc: Planet;
  solar_arc_dsc: Planet;
  solar_arc_ic: Planet;
  solar_arc_part_of_fortune: Planet;
  solar_arc_planets: Array<Planet>;
  // 跨盘相位（本命侧p0与太阳弧侧p1）
  aspects: Array<Aspect>;
  // 映点
  antiscoins: Array<Aspect>;
  // 反映点
  contraantiscias: Array<Aspect>;
}

/**
 * 返照盘返回数据
 */
export interface ReturnHoroscope {
  // 原星盘的时间
  native_date: HoroDateTime;
  // 推运时间
  process_date: HoroDateTime;
  // 返照时间
  return_date: HoroDateTime;
  // 绘制星盘的地理位置
  geo: GeoPosition;
  // 星盘的宫位
  house_name: string;
  // 12宫头黄经度数
  cusps: Array<number>;

  // 上升点
  asc: Planet;

  // 中天
  mc: Planet;

  // 下降点
  dsc: Planet;

  // 天底
  ic: Planet;

  // 七颗行星
  planets: Array<Planet>;
  // 福点
  part_of_fortune: Planet;

  // 行星相位，仅包含四轴、行星间的相位
  aspects: Array<Aspect>;
  // 映点
  antiscoins: Array<Aspect>;
  // 反映点
  contraantiscias: Array<Aspect>;
  // 恒星（返照盘通常不返回，可选）
  fixed_stars?: Array<FixedStar>;
}

/**
 * 法达主周期
 */
export interface FirdariaPeriod {
  period: PlanetName;
  sub_period: Array<FirdariaSubPeriod>;
}

/**
 * 法达子周期
 */
export interface FirdariaSubPeriod {
  period: PlanetName;
  start_date: HoroDateTime;
}

export type Promittor =
  | { conjunction: PlanetName }
  | { conjunctionLat: PlanetName }
  | { sinisterTrine: PlanetName }
  | { dexterTrine: PlanetName }
  | { sinisterSextile: PlanetName }
  | { dexterSextile: PlanetName }
  | { sinisterSquare: PlanetName }
  | { dexterSquare: PlanetName }
  | { opposition: PlanetName }
  | { oppositionLat: PlanetName }
  | { term: [PlanetName, number] }
  | { antiscoins: PlanetName }
  | { antiscoinsLat: PlanetName }
  | { contraantiscias: PlanetName }
  | { contraantisciasLat: PlanetName }
  | { cusp: number }
  | { sign: number }
  // 30度相（次要相位）
  | { sinisterSemisextile: PlanetName }
  | { dexterSemisextile: PlanetName }
  // 36度相（次要相位）
  | { sinisterNovile: PlanetName }
  | { dexterNovile: PlanetName }
  // 45度相（次要相位）
  | { sinisterSemiSquare: PlanetName }
  | { dexterSemiSquare: PlanetName }
  // 72度相（次要相位）
  | { sinisterQuintile: PlanetName }
  | { dexterQuintile: PlanetName }
  // 108度相（次要相位）
  | { sinisterSesquiquintile: PlanetName }
  | { dexterSesquiquintile: PlanetName }
  // 135度相（次要相位）
  | { sinisterSesquiquadrate: PlanetName }
  | { dexterSesquiquadrate: PlanetName }
  // 144度相（次要相位）
  | { sinisterBiquintile: PlanetName }
  | { dexterBiquintile: PlanetName };

export type Significator =
  | { planet: PlanetName }
  | { cusp: number };

export interface Direction {
  significator: Significator;
  promittor: Promittor;
  arc: number;
  date: HoroDateTime;
}

/**
 * 单个象征星某个方向（正向/反向）的推进位置
 */
export interface ProgressedPosition {
  // 推进位置赤经
  ra: number;
  // 推进位置赤纬（等于本命赤纬，沿周日圈推进）
  dec: number;
  // 推进位置黄道经度
  long: number;
  // 推进位置黄纬
  lat: number;
}

/**
 * 单个象征星的主向推进位置
 */
export interface DirectionProgressedPosition {
  // 象征星
  name: PlanetName;
  // 方向弧 = 已完成回归年数 N + 当年太阳黄经进度 f（度，1度=1年）
  arc: number;
  // 正向推进位置（w_p = w + arc）
  forward: ProgressedPosition;
  // 反向推进位置（w_p = w - arc）
  backward: ProgressedPosition;
}

/**
 * 象限推运返回数据
 */
export interface QuadrantProcess {
  promittor: Promittor;
  date: HoroDateTime;
}

/**
 * 中世纪小限星盘数据
 */
export interface HoroscopeProfection {
  native_date: HoroDateTime;
  process_date: HoroDateTime;
  profection_date: HoroDateTime;
  geo: GeoPosition;
  house_name: string;
  cusps: Array<number>;
  // 小限12宫头黄经度数
  profection_cusps: Array<number>;
  asc: Planet;
  profection_asc: Planet;
  mc: Planet;
  profection_mc: Planet;
  dsc: Planet;
  profection_dsc: Planet;
  ic: Planet;
  profection_ic: Planet;
  part_of_fortune: Planet;
  profection_part_of_fortune: Planet;
  planets: Array<Planet>;
  profection_planets: Array<Planet>;
  aspects: Array<Aspect>;
  antiscoins: Array<Aspect>;
  contraantiscias: Array<Aspect>;
}

/**
 * 中世纪小限返回数据
 */
export interface MedievalProfection {
  horoscope: HoroscopeProfection;
  directions: Array<Direction>;
}

/**
 * 主向推运相位类型
 */
export enum PromittorType {
  Conjunction = 'conjunction',
  ConjunctionLat = 'conjunctionLat',
  SinisterTrine = 'sinisterTrine',
  DexterTrine = 'dexterTrine',
  SinisterSextile = 'sinisterSextile',
  DexterSextile = 'dexterSextile',
  SinisterSquare = 'sinisterSquare',
  DexterSquare = 'dexterSquare',
  Opposition = 'opposition',
  OppositionLat = 'oppositionLat',
  Term = 'term',
  Antiscoins = 'antiscoins',
  AntiscoinsLat = 'antiscoinsLat',
  Contraantiscias = 'contraantiscias',
  ContraantisciasLat = 'contraantisciasLat',
  Cusp = 'cusp',
  Sign = 'sign',
  // 30度相（次要相位）
  SinisterSemisextile = 'sinisterSemisextile',
  DexterSemisextile = 'dexterSemisextile',
  // 36度相（次要相位）
  SinisterNovile = 'sinisterNovile',
  DexterNovile = 'dexterNovile',
  // 45度相（次要相位）
  SinisterSemiSquare = 'sinisterSemiSquare',
  DexterSemiSquare = 'dexterSemiSquare',
  // 72度相（次要相位）
  SinisterQuintile = 'sinisterQuintile',
  DexterQuintile = 'dexterQuintile',
  // 108度相（次要相位）
  SinisterSesquiquintile = 'sinisterSesquiquintile',
  DexterSesquiquintile = 'dexterSesquiquintile',
  // 135度相（次要相位）
  SinisterSesquiquadrate = 'sinisterSesquiquadrate',
  DexterSesquiquadrate = 'dexterSesquiquadrate',
  // 144度相（次要相位）
  SinisterBiquintile = 'sinisterBiquintile',
  DexterBiquintile = 'dexterBiquintile',
}

export namespace PromittorType {
  const nameMap: { [key in PromittorType]: string } = {
    [PromittorType.Conjunction]: '合相',
    [PromittorType.ConjunctionLat]: '合相（纬度）',
    [PromittorType.SinisterTrine]: '左三合',
    [PromittorType.DexterTrine]: '右三合',
    [PromittorType.SinisterSextile]: '左六合',
    [PromittorType.DexterSextile]: '右六合',
    [PromittorType.SinisterSquare]: '左刑',
    [PromittorType.DexterSquare]: '右刑',
    [PromittorType.Opposition]: '对冲',
    [PromittorType.OppositionLat]: '对冲（纬度）',
    [PromittorType.Term]: '界',
    [PromittorType.Antiscoins]: '映点',
    [PromittorType.AntiscoinsLat]: '映点（纬度）',
    [PromittorType.Contraantiscias]: '反映点',
    [PromittorType.ContraantisciasLat]: '反映点（纬度）',
    [PromittorType.Cusp]: '宫头',
    [PromittorType.Sign]: '星座',
    [PromittorType.SinisterSemisextile]: '左半六合',
    [PromittorType.DexterSemisextile]: '右半六合',
    [PromittorType.SinisterNovile]: '左36度',
    [PromittorType.DexterNovile]: '右36度',
    [PromittorType.SinisterSemiSquare]: '左45度',
    [PromittorType.DexterSemiSquare]: '右45度',
    [PromittorType.SinisterQuintile]: '左72度',
    [PromittorType.DexterQuintile]: '右72度',
    [PromittorType.SinisterSesquiquintile]: '左108度',
    [PromittorType.DexterSesquiquintile]: '右108度',
    [PromittorType.SinisterSesquiquadrate]: '左135度',
    [PromittorType.DexterSesquiquadrate]: '右135度',
    [PromittorType.SinisterBiquintile]: '左144度',
    [PromittorType.DexterBiquintile]: '右144度',
  };

  export function name(type: PromittorType): string {
    return nameMap[type];
  }

  export function values(): PromittorType[] {
    return Object.values(PromittorType).filter(
      (v) => typeof v === 'string'
    ) as PromittorType[];
  }
}
