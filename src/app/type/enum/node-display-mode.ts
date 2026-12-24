/**
 * 月交点显示模式
 */
export enum NodeDisplayMode {
  Mean = 'Mean',
  True = 'True',
  Both = 'Both',
}

export namespace NodeDisplayMode {
  const nameMap: { [key in NodeDisplayMode]: string } = {
    [NodeDisplayMode.Mean]: '平均交点',
    [NodeDisplayMode.True]: '真交点',
    [NodeDisplayMode.Both]: '全部',
  };

  export function name(mode: NodeDisplayMode): string {
    return nameMap[mode];
  }

  export function options(): { text: string; value: NodeDisplayMode }[] {
    return Object.values(NodeDisplayMode)
      .filter((v) => typeof v === 'string')
      .map((v) => ({
        text: name(v as NodeDisplayMode),
        value: v as NodeDisplayMode,
      }));
  }
}
