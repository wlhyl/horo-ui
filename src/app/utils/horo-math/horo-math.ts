import { Zodiac } from '../../type/enum/zodiac';

/**
 *
 * @param x 单位：度
 * @returns 正弦值
 */
export function sin(x: number): number {
  return Math.sin((x * Math.PI) / 180);
}

/**
 *
 * @param x 单位：度
 * @returns 余弦值
 */
export function cos(x: number): number {
  return Math.cos((x * Math.PI) / 180);
}

// /**
//  *
//  * @param x [-1, 1]
//  * @returns 反正弦，单位：度
//  */
// export function asin(x :number) :number{
//     return Math.asin(x) * 180 / Math.PI
// }

/**
 *
 * @param x 度数
 * @returns 将度数调整到[0, 360)
 */
export function degNorm(x: number): number {
  return ((x % 360) + 360) % 360;
}

/**
 * 计算两个黄道经度之间的角距离（最短弧度）
 * @param a 黄道经度 a
 * @param b 黄道经度 b
 * @returns 两点之间的最短角距离，范围 [0, 180]
 */
export function angularDistance(a: number, b: number): number {
  const diff = degNorm(a - b);
  return diff > 180 ? 360 - diff : diff;
}

/**
 *
 * @param degree 度数
 * @returns 返回度数的，度、分、秒，秒不作四舍五入
 */
export function degreeToDMS(degree: number): {
  d: number;
  m: number;
  s: number;
} {
  const l = Math.abs(degree);
  const d = Math.floor(l);
  // 不使用 (l - d) * 60
  // 如：l=1.2，使用此种方法,l-d=11.999999999
  // 丢失精度
  const m = Math.floor(l * 60 - d * 60);
  const s = Math.floor(l * 3600 - d * 3600 - m * 60);

  return degree >= 0 ? { d, m, s } : { d: -d, m: -m, s: -s };
}

/**
 * 格式化容许度（偏移度数）为 X°YY'ZZ"（分、秒两位补零）
 * @param degree 度数
 * @returns 形如 "5°02'01"" 的字符串
 */
export function formatOrb(degree: number): string {
  const { d, m, s } = degreeToDMS(degree);
  return `${d}°${m.toString().padStart(2, '0')}'${s.toString().padStart(2, '0')}"`;
}

/**
 * 得到给定黄道经度的星座度数
 * @param long 黄道经度
 * @returns 星座id和星座上的度数
 */
export function zodiacLong(long: number): { zodiac: Zodiac; long: number } {
  const normalizedDegree = degNorm(long);
  const zodiacIndex = Math.floor(normalizedDegree / 30);

  return { zodiac: zodiacIndex, long: normalizedDegree - zodiacIndex * 30 };
}

/**
 * 判断黄道经度是否位于圆形范围内（支持跨越 0°/360° 边界）
 * @param long 待判断的黄道经度
 * @param start 范围起点
 * @param end 范围终点
 * @returns 若经度在 [start, end) 范围内返回 true
 *          当 start <= end 时为正常区间（如 10° 到 50°）
 *          当 start > end 时为跨越边界区间（如 350° 到 20°，表示从 350° 经过 0° 到 20°）
 */
export function inCircularRange(long: number, start: number, end: number): boolean {
  return start <= end
    ? long >= start && long < end
    : long >= start || long < end;
}

/**
 * NewtonIteration 牛顿迭代法求解方程的根
 */
export function newtonIteration(
  init_value: number,
  f: (x: number) => number,
): number {
  const epsilon = 1e-7;
  const delta = 5e-6;
  let x = 0.0;
  let x0 = init_value;

  for (let i = 0; i < 1000; i++) {
    x = x0;
    const fx = f(x);

    // 导数
    const fx_delta = f(x + delta);

    const fpx = (fx_delta - fx) / delta;
    x0 = x - fx / fpx;
    if (Math.abs(x0 - x) <= epsilon) {
      break;
    }
  }
  if (Math.abs(x0 - x) <= epsilon) {
    return x;
  } else {
    throw '1000次迭代，求解失败，调整初值重试';
  }
}
