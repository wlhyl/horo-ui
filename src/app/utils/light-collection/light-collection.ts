import { PlanetName } from 'src/app/type/enum/planet';
import { Aspect, Horoscope, Planet, ReturnHoroscope } from 'src/app/type/interface/response-data';
import { TRADITIONAL_PLANETS } from 'src/app/utils/image/zodiac';
import { LightRelationKind } from 'src/app/utils/light-translation/light-translation';

/**
 * 光线集中（Collection of Light）
 * 行星 A 与行星 B 同时入相位行星 C，则 C 集中了 A、B 的光线
 * 入相关系可为相位、映点或反映点；C 的速度须严格慢于 A、B
 */
export interface LightCollectionSource {
  // 来源星（入相 C 的移动方）
  planet: PlanetName;
  // 关系数据
  aspect: Aspect;
  // 关系种类：相位 / 映点 / 反映点
  kind: LightRelationKind;
}

export interface LightCollection {
  // C 集中光线的星（移动速度严格慢于所有来源星）
  collector: PlanetName;
  // 来源星列表（至少 2 个不同来源）
  sources: LightCollectionSource[];
}

/**
 * 从相位/映点/反映点列表中收集入相关系，按接收方（非移动方）分组（双方均须为传统行星）
 * apply 直接采用后台返回数据（见 utils/lots/lots.ts：apply 指移动方入相/离相）；
 * 由于 p0/p1 为原始顺序，移动方是谁需按速度推导（|speed(p0)| >= |speed(p1)| 时移动方为 p0，镜像后台排序规则）
 * 仅收集移动方速度严格快于接收方的入相关系（接收方 C 须严格慢于来源星）
 */
function collectApplyingByOther(
  relations: Array<{ aspect: Aspect; kind: LightRelationKind }>,
  planetMap: Map<PlanetName, Planet>,
): Map<PlanetName, LightCollectionSource[]> {
  const byOtherApplying = new Map<PlanetName, LightCollectionSource[]>();

  for (const { aspect, kind } of relations) {
    const p0 = planetMap.get(aspect.p0);
    const p1 = planetMap.get(aspect.p1);
    if (!p0 || !p1) {
      continue;
    }

    // 移动方：|speed| 较大一方（速度相等时为 p0，镜像后台仅严格大于才交换的规则）
    const mover = Math.abs(p1.speed) > Math.abs(p0.speed) ? p1 : p0;
    const other = mover === p0 ? p1 : p0;

    if (aspect.apply && Math.abs(mover.speed) > Math.abs(other.speed)) {
      if (!byOtherApplying.has(other.name)) {
        byOtherApplying.set(other.name, []);
      }
      byOtherApplying.get(other.name)!.push({ planet: mover.name, aspect, kind });
    }
  }

  return byOtherApplying;
}

/**
 * 由入相关系集合生成光线集中
 */
function buildCollections(
  byOtherApplying: Map<PlanetName, LightCollectionSource[]>,
): LightCollection[] {
  const collections: LightCollection[] = [];

  for (const [collector, sources] of byOtherApplying) {
    // 来源须为 ≥2 个不同行星
    const distinct = new Set(sources.map(s => s.planet));
    if (distinct.size >= 2) {
      collections.push({ collector, sources });
    }
  }

  return collections;
}

/**
 * 计算本命/返照盘的光线集中
 * 行星 A、B 同时入相位行星 C（C 速度严格慢于 A、B），C 集中 A、B 的光线
 * 参与关系：相位、映点、反映点（双方均限七传统行星）
 */
export function calculateLightCollections(horo: Horoscope | ReturnHoroscope): LightCollection[] {
  const planetMap = new Map<PlanetName, Planet>(horo.planets.filter(p => TRADITIONAL_PLANETS.includes(p.name)).map(p => [p.name, p] as const));

  const relations: Array<{ aspect: Aspect; kind: LightRelationKind }> = [
    ...horo.aspects.map(aspect => ({ aspect, kind: LightRelationKind.Aspect })),
    ...horo.antiscoins.map(aspect => ({ aspect, kind: LightRelationKind.Antiscia })),
    ...horo.contraantiscias.map(aspect => ({ aspect, kind: LightRelationKind.Contraantiscia })),
  ];

  const byOtherApplying = collectApplyingByOther(relations, planetMap);
  return buildCollections(byOtherApplying);
}
