import { PlanetName } from 'src/app/type/enum/planet';
import {
  Promittor,
  PromittorType,
} from 'src/app/type/interface/response-data';
import { degreeToDMS, zodiacLong } from 'src/app/utils/horo-math/horo-math';
import { Horoconfig } from 'src/app/services/config/horo-config.service';

export function getTermInfo(
  promittor: Promittor,
  config: Horoconfig,
): { zodiac: string; dms: string } | null {
  if ('term' in promittor) {
    const termLong = promittor.term[1];
    const zodiacInfo = zodiacLong(termLong);
    const dms = degreeToDMS(zodiacInfo.long);
    let dmsStr: string;
    if (dms.m === 0 && dms.s === 0) {
      dmsStr = `${dms.d}°`;
    } else {
      dmsStr = `${dms.d}°${dms.m.toString().padStart(2, '0')}'${dms.s.toString().padStart(2, '0')}"`;
    }
    return {
      zodiac: config.zodiacFontString(zodiacInfo.zodiac),
      dms: dmsStr,
    };
  }
  return null;
}

export function getPromittorPlanet(promittor: Promittor): PlanetName | null {
  if ('conjunction' in promittor) return promittor.conjunction;
  if ('conjunctionLat' in promittor) return promittor.conjunctionLat;
  if ('sinisterTrine' in promittor) return promittor.sinisterTrine;
  if ('dexterTrine' in promittor) return promittor.dexterTrine;
  if ('sinisterSextile' in promittor) return promittor.sinisterSextile;
  if ('dexterSextile' in promittor) return promittor.dexterSextile;
  if ('sinisterSquare' in promittor) return promittor.sinisterSquare;
  if ('dexterSquare' in promittor) return promittor.dexterSquare;
  if ('opposition' in promittor) return promittor.opposition;
  if ('oppositionLat' in promittor) return promittor.oppositionLat;
  if ('term' in promittor) return promittor.term[0];
  if ('antiscoins' in promittor) return promittor.antiscoins;
  if ('antiscoinsLat' in promittor) return promittor.antiscoinsLat;
  if ('contraantiscias' in promittor) return promittor.contraantiscias;
  if ('contraantisciasLat' in promittor) return promittor.contraantisciasLat;
  // 30度相（次要相位）
  if ('sinisterSemisextile' in promittor) return promittor.sinisterSemisextile;
  if ('dexterSemisextile' in promittor) return promittor.dexterSemisextile;
  // 36度相（次要相位）
  if ('sinisterNovile' in promittor) return promittor.sinisterNovile;
  if ('dexterNovile' in promittor) return promittor.dexterNovile;
  // 45度相（次要相位）
  if ('sinisterSemiSquare' in promittor) return promittor.sinisterSemiSquare;
  if ('dexterSemiSquare' in promittor) return promittor.dexterSemiSquare;
  // 72度相（次要相位）
  if ('sinisterQuintile' in promittor) return promittor.sinisterQuintile;
  if ('dexterQuintile' in promittor) return promittor.dexterQuintile;
  // 108度相（次要相位）
  if ('sinisterSesquiquintile' in promittor)
    return promittor.sinisterSesquiquintile;
  if ('dexterSesquiquintile' in promittor)
    return promittor.dexterSesquiquintile;
  // 135度相（次要相位）
  if ('sinisterSesquiquadrate' in promittor)
    return promittor.sinisterSesquiquadrate;
  if ('dexterSesquiquadrate' in promittor)
    return promittor.dexterSesquiquadrate;
  // 144度相（次要相位）
  if ('sinisterBiquintile' in promittor) return promittor.sinisterBiquintile;
  if ('dexterBiquintile' in promittor) return promittor.dexterBiquintile;
  return null;
}

// 次要相位类型（30/36/45/72/108/135/144 度）
export const MINOR_ASPECT_PROMITTOR_TYPES: readonly PromittorType[] = [
  PromittorType.SinisterSemisextile,
  PromittorType.DexterSemisextile,
  PromittorType.SinisterNovile,
  PromittorType.DexterNovile,
  PromittorType.SinisterSemiSquare,
  PromittorType.DexterSemiSquare,
  PromittorType.SinisterQuintile,
  PromittorType.DexterQuintile,
  PromittorType.SinisterSesquiquintile,
  PromittorType.DexterSesquiquintile,
  PromittorType.SinisterSesquiquadrate,
  PromittorType.DexterSesquiquadrate,
  PromittorType.SinisterBiquintile,
  PromittorType.DexterBiquintile,
];

// 传统承诺星类型：除次要相位外的全部承诺星类型
export const TRADITIONAL_PROMITTOR_TYPES: readonly PromittorType[] =
  PromittorType.values().filter(
    (type) => !MINOR_ASPECT_PROMITTOR_TYPES.includes(type),
  );

export function getPromittorAspect(
  promittor: Promittor,
): { aspect: number; isLeft: boolean } | null {
  if ('conjunction' in promittor) return { aspect: 0, isLeft: true };
  if ('conjunctionLat' in promittor) return { aspect: 0, isLeft: true };
  if ('sinisterTrine' in promittor) return { aspect: 120, isLeft: true };
  if ('dexterTrine' in promittor) return { aspect: 120, isLeft: false };
  if ('sinisterSextile' in promittor) return { aspect: 60, isLeft: true };
  if ('dexterSextile' in promittor) return { aspect: 60, isLeft: false };
  if ('sinisterSquare' in promittor) return { aspect: 90, isLeft: true };
  if ('dexterSquare' in promittor) return { aspect: 90, isLeft: false };
  if ('opposition' in promittor) return { aspect: 180, isLeft: true };
  if ('oppositionLat' in promittor) return { aspect: 180, isLeft: true };
  if ('antiscoins' in promittor) return { aspect: 0, isLeft: true };
  if ('antiscoinsLat' in promittor) return { aspect: 0, isLeft: true };
  if ('contraantiscias' in promittor) return { aspect: 0, isLeft: true };
  if ('contraantisciasLat' in promittor) return { aspect: 0, isLeft: true };
  // 30度相（次要相位）
  if ('sinisterSemisextile' in promittor) return { aspect: 30, isLeft: true };
  if ('dexterSemisextile' in promittor) return { aspect: 30, isLeft: false };
  // 36度相（次要相位）
  if ('sinisterNovile' in promittor) return { aspect: 36, isLeft: true };
  if ('dexterNovile' in promittor) return { aspect: 36, isLeft: false };
  // 45度相（次要相位）
  if ('sinisterSemiSquare' in promittor) return { aspect: 45, isLeft: true };
  if ('dexterSemiSquare' in promittor) return { aspect: 45, isLeft: false };
  // 72度相（次要相位）
  if ('sinisterQuintile' in promittor) return { aspect: 72, isLeft: true };
  if ('dexterQuintile' in promittor) return { aspect: 72, isLeft: false };
  // 108度相（次要相位）
  if ('sinisterSesquiquintile' in promittor) return { aspect: 108, isLeft: true };
  if ('dexterSesquiquintile' in promittor) return { aspect: 108, isLeft: false };
  // 135度相（次要相位）
  if ('sinisterSesquiquadrate' in promittor) return { aspect: 135, isLeft: true };
  if ('dexterSesquiquadrate' in promittor) return { aspect: 135, isLeft: false };
  // 144度相（次要相位）
  if ('sinisterBiquintile' in promittor) return { aspect: 144, isLeft: true };
  if ('dexterBiquintile' in promittor) return { aspect: 144, isLeft: false };
  return null;
}

export function getCuspInfo(promittor: Promittor): number | null {
  if ('cusp' in promittor) return promittor.cusp;
  return null;
}

export function getAntisciaInfo(promittor: Promittor): string | null {
  if ('antiscoins' in promittor) return 'Ant';
  if ('antiscoinsLat' in promittor) return 'Ant';
  if ('contraantiscias' in promittor) return 'C-Ant';
  if ('contraantisciasLat' in promittor) return 'C-Ant';
  return null;
}

export function getLatitudeFlag(promittor: Promittor): string | null {
  if ('conjunctionLat' in promittor) return 'lat';
  if ('oppositionLat' in promittor) return 'lat';
  if ('antiscoinsLat' in promittor) return 'lat';
  if ('contraantisciasLat' in promittor) return 'lat';
  return null;
}

export function getSignInfo(promittor: Promittor): number | null {
  if ('sign' in promittor) return promittor.sign;
  return null;
}