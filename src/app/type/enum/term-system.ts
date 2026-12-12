/**
 * 界系统
 */
export enum TermSystem {
  Ptolemy = 'Ptolemy',
  Egyptian = 'Egyptian',
}

export namespace TermSystem {
  const nameMap: { [key in TermSystem]: string } = {
    [TermSystem.Ptolemy]: '托勒密界',
    [TermSystem.Egyptian]: '埃及界',
  };

  export function name(system: TermSystem): string {
    return nameMap[system];
  }

  export function options(): { text: string; value: TermSystem }[] {
    return Object.values(TermSystem)
      .filter((v) => typeof v === 'string')
      .map((v) => ({ text: name(v as TermSystem), value: v as TermSystem }));
  }
}
