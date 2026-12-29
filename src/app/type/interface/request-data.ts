import { ProcessName } from '../../process/enum/process';
import { DirectionMethod } from '../../process/enum/direction-method';
import { ArcToDateMethod } from '../../process/enum/arc-to-date-method';
import { ProfectionArcToDateMethod } from '../../process/enum/profection-arc-to-date-method';
import { DailyDirectionMethod } from '../../process/enum/daily-direction-method';
import { SecondaryProgressionMethod } from '../../process/enum/secondary-progression-method';
import { CustomLunarDayProfectionMethod } from '../../process/enum/custom-lunar-day-profection-method';
import { TermSystem } from '../enum/term-system';
import { PlanetName } from '../enum/planet';
import {
  HistoricalHouseCusp,
  HistoricalPlanetPosition,
} from './horo-admin/historical-horoscope';

export interface DateRequest {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  tz: number;
  st: boolean;
}

export interface GeoRequest {
  long: number;
  lat: number;
}

/**
 * 本命星盘请求数据
 */
export interface HoroRequest {
  id: number; // 档案ID
  // 出生时间
  date: DateRequest;
  geo_name: string;
  geo: GeoRequest;
  house: string;
  name: string;
  sex: boolean;
}

/**
 * 衍生盘请求数据（horo-api）
 * 以指定行星的斜升为基准计算衍生盘
 */
export interface DerivedHoroRequest {
  // 出生时间
  date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;

  // 宫位系统，Alcabitus：阿卡比特
  house: string;

  // 衍生盘的基准行星
  planet_name: PlanetName;
}

/**
 * 推运星盘请求数据，用于推运页面数据输入
 */
export interface ProcessRequest {
  date: DateRequest;
  geo_name: string;
  geo: GeoRequest;
  process_name: ProcessName;
  isSolarReturn: boolean;
  direction_method: DirectionMethod;
  arc_to_date_method: ArcToDateMethod;
  profection_arc_to_date_method: ProfectionArcToDateMethod;
  daily_direction_method: DailyDirectionMethod;
  secondary_progression_method: SecondaryProgressionMethod;
  lunar_day_profection_method: CustomLunarDayProfectionMethod;
}

export interface SecondaryProgressionRequest {
  native_date: DateRequest;
  process_date: DateRequest;
  geo: GeoRequest;
  method: SecondaryProgressionMethod;
  house: string;
}

export interface ProfectionRequest {
  native_date: DateRequest;
  process_date: DateRequest;
}

// 行运请求数据
export interface HoroscopeComparisonRequest {
  original_date: DateRequest;
  comparison_date: DateRequest;
  original_geo: GeoRequest;
  comparison_geo: GeoRequest;
  // 位系统，Alcabitus：阿卡比特
  house: string;
}

// 返照盘请求数据
export interface ReturnRequest {
  /// 出生时间
  native_date: DateRequest;
  /// 推运时间
  process_date: DateRequest;
  /// 居住地大地经纬度
  geo: GeoRequest;
  /// 宫位系统，Alcabitus：阿卡比特
  house: string;
}

/**
 * 法达
 */
export interface FirdariaRequest {
  // 出生时间
  native_date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;
}

/**
 * 主向推运
 */
export interface DirectionRequest {
  // 出生时间
  native_date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;

  // 主限法算法
  method: DirectionMethod;

  // 弧转日期换算方式
  arc_to_date_method: ArcToDateMethod;

  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;

  // 宫位系统
  house: string;
}

/**
 * 太阳弧推运
 */
export interface SolarArcRequest {
  // 出生时间
  native_date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;

  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;

  // 宫位系统
  house: string;
}

/**
 * 太阳弧比较盘请求数据
 */
export interface SolarArcComparisonRequest {
  // 出生时间
  native_date: DateRequest;

  // 推运时间
  process_date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;

  // 宫位系统
  house: string;
}

/**
 * 每日回归方向弧
 */
export interface DailyDirectionRequest {
  // 每日回归时间（视为本命时间）
  native_date: DateRequest;

  // 大地经纬度
  geo: GeoRequest;

  // 方向弧算法
  method: DailyDirectionMethod;

  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;

  // 宫位系统
  house: string;
}

/**
 * Regiomontanus 黄道向运推进位置
 */
export interface DirectionProgressedPositionRequest {
  // 出生时间
  native_date: DateRequest;

  // 推运时间
  process_date: DateRequest;

  // 出生地大地经纬度
  geo: GeoRequest;

  // 主限法算法（仅支持黄道向运 ZodiacalUnderPole）
  method: DirectionMethod;

  // 弧转日期换算方式（仅支持1度=1年 DegreePerYear）
  arc_to_date_method: ArcToDateMethod;

  // 宫位系统（仅支持 Regiomontanus）
  house: string;
}

/**
 * 七政
 */
export interface QiZhengRequst {
  // 出生时间
  native_date: DateRequest;

  // 大地经纬度
  geo: GeoRequest;

  // 推运时间
  process_date: DateRequest;

  // 性别，男为true，女为false，用于八字大运排运方向（阳男阴女顺排，阴男阳女逆排）
  gender: boolean;
}

/**
 * 象限推运请求数据
 */
export interface QuadrantProcessRequest {
  date: DateRequest;
  geo: GeoRequest;
  house: string;
  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;
}

/**
 * 象限推运黄经请求数据
 */
export type QuadrantProcessLongitudeRequest = ReturnRequest;

/**
 * 中世纪小限请求数据
 */
export interface MedievalProfectionRequest {
  native_date: DateRequest;
  process_date: DateRequest;
  geo: GeoRequest;
  house: string;
  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;
  arc_to_date_method: ProfectionArcToDateMethod;
}

/**
 * 自定义月返日小限请求
 */
export interface CustomLunarDayProfectionRequest {
  // 出生时间
  native_date: DateRequest;
  // 推运时间
  process_date: DateRequest;
  // 居住地大地经纬度
  geo: GeoRequest;
  // 宫位系统
  house: string;
  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;
  // 日小限行星推运度数算法
  method: CustomLunarDayProfectionMethod;
}

/**
 * 自定义日小限请求
 */
export interface DayProfectionRequest extends ReturnRequest {
  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;
}

/**
 * 自定义月小限请求
 */
export interface MonthProfectionRequest extends ReturnRequest {
  // 界系统，Ptolemy：托勒密界，Egyptian：埃及界
  term_system: TermSystem;
}

/**
 * 古代星盘计算请求数据（horo-api）
 */
export interface HistoricalHoroRequest {
  planet_positions: HistoricalPlanetPosition[];
  house_cusps: HistoricalHouseCusp[];
}
