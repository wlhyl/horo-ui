import { PlanetName } from 'src/app/type/enum/planet';
import { Aspect, Horoscope, Planet, ReturnHoroscope } from 'src/app/type/interface/response-data';
import { TRADITIONAL_PLANETS } from 'src/app/utils/image/zodiac';

/**
 * 光线传递中的关系种类：相位、映点、反映点
 */
export enum LightRelationKind {
  Aspect = 'aspect',
  Antiscia = 'antiscia',
  Contraantiscia = 'contraantiscia',
}

export namespace LightRelationKind {
  const labels: Record<LightRelationKind, string> = {
    [LightRelationKind.Aspect]: '相位',
    [LightRelationKind.Antiscia]: '映点',
    [LightRelationKind.Contraantiscia]: '反映点',
  };

  export function label(kind: LightRelationKind): string {
    return labels[kind];
  }
}

/**
 * 光线传递（Translation of Light）
 * 行星 A 离相位行星 B，同时行星 A 入相位行星 C，则 A 将 B 的光线传递给 C
 * 离相/入相的关系可为相位、映点或反映点
 */
export interface LightTranslation {
  // A 传递者
  transmitter: PlanetName;
  // B 光线来源（A 离相 B）
  source: PlanetName;
  // C 光线接收方（A 入相 C）
  target: PlanetName;
  // A 与 B 的关系数据（出相）
  sepAspect: Aspect;
  // A 与 C 的关系数据（入相）
  appAspect: Aspect;
  // 关系种类：相位 / 映点 / 反映点
  sepKind: LightRelationKind;
  appKind: LightRelationKind;
}

interface RelationEntry {
  other: PlanetName;
  aspect: Aspect;
  kind: LightRelationKind;
}

/**
 * 从相位/映点/反映点列表中收集每个星体的离相对象与入相对象（双方均须为传统行星）
 * apply 直接采用后台返回数据（见 utils/lots/lots.ts：apply 指移动方入相/离相）；
 * 由于 p0/p1 为原始顺序，移动方是谁需按速度推导（|speed(p0)| >= |speed(p1)| 时移动方为 p0，镜像后台排序规则）
 */
function collectSeparatingApplying(
  relations: Array<{ aspect: Aspect; kind: LightRelationKind }>,
  planetMap: Map<PlanetName, Planet>,
): Map<PlanetName, { separating: RelationEntry[]; applying: RelationEntry[] }> {
  const result = new Map<PlanetName, { separating: RelationEntry[]; applying: RelationEntry[] }>();

  for (const { aspect, kind } of relations) {
    const p0 = planetMap.get(aspect.p0);
    const p1 = planetMap.get(aspect.p1);
    if (!p0 || !p1) {
      continue;
    }

    // 移动方：|speed| 较大一方（速度相等时为 p0，镜像后台仅严格大于才交换的规则）
    const mover = Math.abs(p1.speed) > Math.abs(p0.speed) ? p1 : p0;
    const other = mover === p0 ? p1 : p0;

    if (!result.has(mover.name)) {
      result.set(mover.name, { separating: [], applying: [] });
    }
    const entry = result.get(mover.name)!;
    const relation: RelationEntry = { other: other.name, aspect, kind };
    if (aspect.apply) {
      entry.applying.push(relation);
    } else {
      entry.separating.push(relation);
    }
  }

  return result;
}

/**
 * 由入相/离相集合生成光线传递（B ≠ C）
 */
function buildTranslations(
  sepApp: Map<PlanetName, { separating: RelationEntry[]; applying: RelationEntry[] }>,
): LightTranslation[] {
  const translations: LightTranslation[] = [];

  for (const [transmitter, { separating, applying }] of sepApp) {
    for (const sep of separating) {
      for (const app of applying) {
        if (sep.other === app.other) {
          continue;
        }
        translations.push({
          transmitter,
          source: sep.other,
          target: app.other,
          sepAspect: sep.aspect,
          appAspect: app.aspect,
          sepKind: sep.kind,
          appKind: app.kind,
        });
      }
    }
  }

  return translations;
}

/**
 * 计算本命/返照盘的光线传递
 * 参与关系：相位、映点、反映点（双方均限七传统行星）
 */
export function calculateLightTranslations(horo: Horoscope | ReturnHoroscope): LightTranslation[] {
  const planetMap = new Map<PlanetName, Planet>(horo.planets.filter(p => TRADITIONAL_PLANETS.includes(p.name)).map(p => [p.name, p] as const));

  const relations: Array<{ aspect: Aspect; kind: LightRelationKind }> = [
    ...horo.aspects.map(aspect => ({ aspect, kind: LightRelationKind.Aspect })),
    ...horo.antiscoins.map(aspect => ({ aspect, kind: LightRelationKind.Antiscia })),
    ...horo.contraantiscias.map(aspect => ({ aspect, kind: LightRelationKind.Contraantiscia })),
  ];

  const sepApp = collectSeparatingApplying(relations, planetMap);
  return buildTranslations(sepApp);
}
