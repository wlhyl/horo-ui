import { Path } from './path';

export enum ProcessName {
  Profection = 'Profection',
  MedievalProfection = 'MedievalProfection',
  CustomMonthProfection = 'CustomMonthProfection',
  CustomDayProfection = 'CustomDayProfection',
  CustomLunarDayProfection = 'CustomLunarDayProfection',
  Transit = 'Transit',
  Firdaria = 'Firdaria',
  SolarReturn = 'SolarReturn',
  LunarReturn = 'LunarReturn',
  DailyReturn = 'DailyReturn',
  SolarcomparNative = 'SolarcomparNative',
  NativecomparSolar = 'NativecomparSolar',
  LunarcomparNative = 'LunarcomparNative',
  NativecomparLunar = 'NativecomparLunar',
  DailycomparNative = 'DailycomparNative',
  NativecomparDaily = 'NativecomparDaily',
  Direction = 'Direction',
  DailyDirection = 'DailyDirection',
  SolarArc = 'SolarArc',
  ProgressedPosition = 'ProgressedPosition',
  SolarArcComparNative = 'SolarArcComparNative',
  QuadrantProcess = 'QuadrantProcess',
  SecondaryProgression = 'SecondaryProgression',
  SecondaryProgressionComparNative = 'SecondaryProgressionComparNative',
}

export namespace ProcessName {
  const nameMap: { [key in ProcessName]: string } = {
    [ProcessName.Profection]: '小限',
    [ProcessName.MedievalProfection]: '中世纪小限',
    [ProcessName.CustomDayProfection]: '自定义日小限',
    [ProcessName.CustomLunarDayProfection]: '自定义月返日小限',
    [ProcessName.CustomMonthProfection]: '自定义月小限',
    [ProcessName.Transit]: '行运',
    [ProcessName.Firdaria]: '法达',
    [ProcessName.SolarReturn]: '日返',
    [ProcessName.LunarReturn]: '月返',
    [ProcessName.DailyReturn]: '每日回归',
    [ProcessName.SolarcomparNative]: '日返比本命',
    [ProcessName.NativecomparSolar]: '本命比日返',
    [ProcessName.LunarcomparNative]: '月返比本命',
    [ProcessName.NativecomparLunar]: '本命比月返',
    [ProcessName.DailycomparNative]: '每日回归比本命',
    [ProcessName.NativecomparDaily]: '本命比每日回归',
    [ProcessName.Direction]: '主向推运',
    [ProcessName.DailyDirection]: '每日回归方向弧',
    [ProcessName.SolarArc]: '太阳弧',
    [ProcessName.ProgressedPosition]: '主向推进位置',
    [ProcessName.SolarArcComparNative]: '太阳弧比本命',
    [ProcessName.QuadrantProcess]: '象限推运',
    [ProcessName.SecondaryProgression]: '次限推运',
    [ProcessName.SecondaryProgressionComparNative]: '次限比本命',
  };

  const pathMap: { [key in ProcessName]: Path } = {
    [ProcessName.Profection]: Path.Profection,
    [ProcessName.MedievalProfection]: Path.MedievalProfection,
    [ProcessName.CustomMonthProfection]: Path.CustomMonthProfection,
    [ProcessName.CustomDayProfection]: Path.CustomDayProfection,
    [ProcessName.CustomLunarDayProfection]: Path.LunarDayProfection,
    [ProcessName.Transit]: Path.Transit,
    [ProcessName.Firdaria]: Path.Firdaria,
    [ProcessName.SolarReturn]: Path.SolarReturn,
    [ProcessName.LunarReturn]: Path.LunarReturn,
    [ProcessName.DailyReturn]: Path.DailyReturn,
    [ProcessName.SolarcomparNative]: Path.SolarcomparNative,
    [ProcessName.NativecomparSolar]: Path.NativecomparSolar,
    [ProcessName.LunarcomparNative]: Path.LunarcomparNative,
    [ProcessName.NativecomparLunar]: Path.NativecomparLunar,
    [ProcessName.DailycomparNative]: Path.DailycomparNative,
    [ProcessName.NativecomparDaily]: Path.NativecomparDaily,
    [ProcessName.Direction]: Path.Direction,
    [ProcessName.DailyDirection]: Path.DailyDirection,
    [ProcessName.SolarArc]: Path.SolarArc,
    [ProcessName.ProgressedPosition]: Path.ProgressedPosition,
    [ProcessName.SolarArcComparNative]: Path.SolarArcComparNative,
    [ProcessName.QuadrantProcess]: Path.QuadrantProcess,
    [ProcessName.SecondaryProgression]: Path.SecondaryProgression,
    [ProcessName.SecondaryProgressionComparNative]: Path.SecondaryProgressionComparNative,
  };

  export function name(process: ProcessName): string {
    return nameMap[process] || '未知process';
  }

  export function path(process: ProcessName): string {
    return pathMap[process] || 'unknown';
  }
}
