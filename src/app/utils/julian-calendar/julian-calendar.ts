export interface CalendarDate {
  year: number
  month: number
  day: number
}

/**
 * 儒略历日期转公历（格里高利历）日期
 * 先由儒略历日期计算儒略日数（JDN），再由 JDN 反推公历日期
 */
export function julianToGregorian(year: number, month: number, day: number): CalendarDate {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  const jdn =
    day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083

  const a2 = jdn + 32044
  const b = Math.floor((4 * a2 + 3) / 146097)
  const c = a2 - Math.floor((146097 * b) / 4)
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const n = Math.floor((5 * e + 2) / 153)

  return {
    year: 100 * b + d - 4800 + Math.floor(n / 10),
    month: n + 3 - 12 * Math.floor(n / 10),
    day: e - Math.floor((153 * n + 2) / 5) + 1,
  }
}
