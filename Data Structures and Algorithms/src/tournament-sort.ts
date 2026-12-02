import { ArrayTreeRelatives } from "./ArrayTree";

interface MermaidOptions {
  brackets: [string, string]
}

function mermaidNode(index: number, value: string, { brackets: [open, close] }: MermaidOptions): string {
  return `${index}${open}${value}${close}`;
}

export function arrayTreeToMermaid<T>(flatData: T[], opts: MermaidOptions = { brackets: ['((', '))'] }): string {
  return flatData.map((value, index) => {
    if (value === undefined)
      return '';

    const node = mermaidNode(index, String(value), opts);

    if (index === 0)
      return node;

    const parentId = ArrayTreeRelatives.parent(index);
    // const parent = mermaidNode(parentId)

    return `${parentId} --> ${node}`;
  }).join('\n');
}

export default class TournamentSortingTree<T> {
  flatData: T[];

  constructor(input: T[]) {
    // this.flatData = TournamentSortingTree.layers(input).toArray().reverse().flat(1);

    let len = 1;
    const flatData: T[] = [];
    for (const l of TournamentSortingTree.layers(input).toArray().reverse()) {
      // flatData.splice(len, len, ...l);
      // len = len === 0 ? 1 : len * 2;
      flatData.push(...l);
      flatData.push(...Array(len - l.length));
      len *= 2;
    }

    this.flatData = flatData;
  }

  static *pairMaxes<T>(input: T[]) {
    for (let i = 0; i < input.length; i += 2) {
      const a = input[i];
      const b = input[i + 1];

      let max;

      if (a === undefined || a === null) {
        throw Error("wtf?!");
      }

      if (b === undefined || b === null) {
        max = a;
      } else {
        max = b < a ? b : a;
      }

      yield max;
    }
  }

  static *layers<T>(input: T[]) {
    let result = input;

    yield input;

    while (result.length > 1) {
      result = TournamentSortingTree.pairMaxes(result).toArray();
      yield result;
    }
  }

  popRoot(): T | null {
    const result = this.flatData[0];

    if (result === undefined)
      return null;

    let cur = 0;

    while (true) {
      const left = ArrayTreeRelatives.leftChildOf(cur);
      const right = ArrayTreeRelatives.rightChildOf(cur);

      if (result === this.flatData[left]) {
        cur = left;
      } else if (result === this.flatData[right]) {
        cur = right;
      } else {
        delete this.flatData[cur];
        break;
      }
    }

    while (cur > 0) {
      cur = ArrayTreeRelatives.parent(cur);
      const newValue = this.minChildOf(cur);

      if (newValue !== null)
        this.flatData[cur] = newValue;
      else
        delete this.flatData[cur];
    }

    return result;
  }

  private minChildOf(index: number): T | null {
    const left = ArrayTreeRelatives.leftChildOf(index);
    const right = ArrayTreeRelatives.rightChildOf(index);

    const atLeft = this.flatData[left];
    const atRight = this.flatData[right];

    if (!present(atLeft))
      return atRight ?? null;

    if (!present(atRight))
      return atLeft ?? null;

    return atLeft < atRight ? atLeft : atRight;
  }
}

function present<T>(value: T | null | undefined) {
  return value !== undefined && value !== null;
}
