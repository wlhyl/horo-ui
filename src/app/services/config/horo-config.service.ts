import { Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';

import { PlanetName } from '../../type/enum/planet';
import { Zodiac } from '../../type/enum/zodiac';
import { NodeDisplayMode } from '../../type/enum/node-display-mode';
import { Aspect } from '../../type/interface/response-data';
import { HoroStorageService } from '../horostorage/horostorage.service';

@Injectable({
  providedIn: 'root',
})
export class Horoconfig {
  /**
   * 西占行星列表
   */
  // 必需依此顺序排序，因为绘制相位图时，会依此顺序
  public readonly horoPlanets = [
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
    PlanetName.ASC,
    PlanetName.MC,
    PlanetName.DSC,
    PlanetName.IC,
    PlanetName.PartOfFortune,
  ];

  constructor(public readonly storage: HoroStorageService) {}

  /**
   * 按月交点显示模式过滤行星列表（星盘绘制用）
   * @param planets 行星名列表或含 name 字段的行星对象列表
   * @returns 过滤后的列表
   */
  public filterByNodeDisplay<T extends PlanetName | { name: PlanetName }>(
    planets: readonly T[]
  ): T[] {
    const mode = this.storage.nodeDisplayMode;
    const isNodeVisible = (name: PlanetName): boolean => {
      if (
        name === PlanetName.MeanNorthNode ||
        name === PlanetName.MeanSouthNode
      ) {
        return mode === NodeDisplayMode.Mean || mode === NodeDisplayMode.Both;
      }
      if (
        name === PlanetName.TrueNorthNode ||
        name === PlanetName.TrueSouthNode
      ) {
        return mode === NodeDisplayMode.True || mode === NodeDisplayMode.Both;
      }
      return true;
    };
    return planets.filter((p) =>
      isNodeVisible(typeof p === 'string' ? (p as PlanetName) : p.name)
    );
  }

  /**
   * 按月交点显示模式过滤相位列表
   * @param aspects 相位列表
   * @returns 过滤后的相位列表
   */
  public filterAspectsByNodeDisplay(aspects: readonly Aspect[]): Aspect[] {
    const visible = new Set(
      this.filterByNodeDisplay(this.horoPlanets)
    );
    return aspects.filter((a) => visible.has(a.p0) && visible.has(a.p1));
  }

  /**
   * 占星字体
   */
  public readonly astrologyFont = 'HamburgSymbols';
  /**
   * 普通文本字体
   */
  public readonly textFont = 'Verdana';

  /**
   * 行星的可输出字符串
   * @param planet 行星的名称
   * @returns 返回行星的可输出字符串
   */
  public planetFontString(planet: PlanetName): string {
    let planetString = new Map([
      [PlanetName.Sun, 'Q'],
      [PlanetName.Moon, 'W'],
      [PlanetName.Mercury, 'E'],
      [PlanetName.Venus, 'R'],
      [PlanetName.Mars, 'T'],
      [PlanetName.Jupiter, 'Y'],
      [PlanetName.Saturn, 'U'],
      [PlanetName.MeanNorthNode, '‹'],
      [PlanetName.MeanSouthNode, 'Œ'],
      [PlanetName.TrueNorthNode, '{'],
      [PlanetName.TrueSouthNode, '}'],
      [PlanetName.ASC, 'ASC'],
      [PlanetName.MC, 'MC'],
      [PlanetName.DSC, 'DSC'],
      [PlanetName.IC, 'IC'],
      [PlanetName.PartOfFortune, '<'],
    ]);
    if (planetString.has(planet)) {
      return planetString.get(planet) as string;
    } else {
      return planet.toString();
    }
  }

  /**
   * 相位的可输出字符串
   * @param aspect 相位值
   * @returns 相位的可输出字符串
   */
  public aspectFontString(aspect: number): string {
    switch (aspect) {
      case 0:
        return 'q';
      case 60:
        return 't';
      case 90:
        return 'r';
      case 120:
        return 'e';
      case 180:
        return 'w';
      // 30度相（次要相位）
      case 30:
        return 'i';
      // 36度相（次要相位），相位字体无对应字形，直接以36°显示
      case 36:
        return '36°';
      // 45度相（次要相位）
      case 45:
        return 'y';
      // 72度相（次要相位），相位字体无对应字形，以普通字符Q显示
      case 72:
        return 'Q';
      // 108度相（次要相位），相位字体无对应字形，直接以108°显示
      case 108:
        return '108°';
      // 135度相（次要相位）
      case 135:
        return 'u';
      // 144度相（次要相位），相位字体无对应字形，以普通字符bQ显示
      case 144:
        return 'bQ';
      default:
        return '';
    }
  }

  /**
   * 行星的可输出字体
   * @param planet 行星的id
   * @returns  返回输星的输出字体
   */
  public planetFontFamily(planet: PlanetName): string {
    if (
      [PlanetName.ASC, PlanetName.MC, PlanetName.DSC, PlanetName.IC].includes(
        planet
      )
    ) {
      return this.textFont;
    } else {
      return this.astrologyFont;
    }
  }

  /**
   * 相位字体
   * @returns 相位字体
   */
  public aspectFontFamily(): string {
    return this.astrologyFont;
  }

  /**
   * 相位显示字体，无对应字形的相位（36/72/108/144度相）使用文本字体
   * @param aspect 相位值
   * @returns 相位的显示字体
   */
  public aspectDisplayFontFamily(aspect: number): string {
    if ([36, 72, 108, 144].includes(aspect)) {
      return this.textFont;
    }
    return this.astrologyFont;
  }

  /**
   * 星座的可输出字符串
   * @param zodiac 12星座名
   * @returns 星座的可打印字符
   */
  public zodiacFontString(zodiac: Zodiac): string {
    let zodiacString = new Map([
      [Zodiac.Aries, 'a'],
      [Zodiac.Taurus, 's'],
      [Zodiac.Gemini, 'd'],
      [Zodiac.Cancer, 'f'],
      [Zodiac.Leo, 'g'],
      [Zodiac.Virgo, 'h'],
      [Zodiac.Libra, 'j'],
      [Zodiac.Scorpio, 'k'],
      [Zodiac.Sagittarius, 'l'],
      [Zodiac.Capricorn, 'z'],
      [Zodiac.Aquarius, 'x'],
      [Zodiac.Pisces, 'c'],
    ]);
    if (zodiacString.has(zodiac)) return zodiacString.get(zodiac) as string;
    return zodiac.toString();
  }

  /**
   * 星座的可打印字体
   * @returns 星座的可打印字体
   */
  public zodiacFontFamily(): string {
    return this.astrologyFont;
  }

  // 初始宽、高，绘制完成后会根据屏幕大小缩放
  readonly aspectImage = { width: 700, height: 700 };
  readonly horoscoImage = { width: 700, height: 700 };
  // 承诺星辅助盘：基础星盘(r≤320) + 托勒密界环(320-350) + 承诺星环(350-380)
  readonly promittorImage = { width: 760, height: 760 };

  // 合盘的初始宽、高，绘制完成后会根据屏幕大小缩放
  readonly synastryAspectImage = { width: 700 * 1.3, height: 700 * 1.3 };
  readonly synastryHoroscoImage = { width: 700 * 1.3, height: 700 * 1.3 };

  // 支持的宫位系统，应用启动时会通过http获取
  public houses: Array<string> = [];

  public readonly httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };
}
