// import BinaryTree from "./BinaryTree.ts";
// import type { Action, DeepTraverseOptions } from "./BinaryTree.ts";

import { ArrayTreeRelatives } from "./ArrayTree";

type RecursiveArray<T> =
  [T, RecursiveArray<T> | undefined, RecursiveArray<T> | undefined] | [T];

type Repr<T> = {
  data: T;
  left?: Repr<T>;
  right?: Repr<T>;
};

type DeepTraverseOptions = {
  horizontal?: false;
  flipHorizontal?: boolean;
  putParentAt?: 0 | 1 | 2;
};

type BroadTraverseOptions = {
  horizontal: true;
  flipHorizontal?: boolean;
  flipVertical?: boolean;
};

export type TraverseOptions = DeepTraverseOptions | BroadTraverseOptions;

export default class LinkedBinaryTree<T> {
  public root: LinkedBinaryTreeNode<T> | null = null;

  // override flattenBroad(options: {
  //   inverseHorizontal?: boolean;
  //   inverseVertical?: boolean;
  // }): T[] {
  //   return this.root?.flattenBroad(options) ?? [];
  // }

  // override flattenDeep(options: DeepTraverseOptions): T[] {
  //   return this.root?.flattenDeep(options) ?? [];
  // }

  *elements(options: TraverseOptions): IteratorObject<T> {
    if (!this.root) return;

    yield* this.root.elements(options);
  }

  // override traverseBroad(options: {
  //   action: Action<T>;
  //   inverseHorizontal: boolean;
  //   inverseVertical: boolean;
  // }): void {
  //   return this.root?.traverseBroad(options);
  // }

  // override traverseDeep(
  //   options: DeepTraverseOptions & { action: Action<T> },
  // ): void {
  //   return this.root?.traverseDeep(options);
  // }

  repr(): Repr<T> | string {
    return this.root?.repr() ?? "empty";
  }
}

export class LinkedBinaryTreeNode<T> {
  data: T;
  left: LinkedBinaryTreeNode<T> | null = null;
  right: LinkedBinaryTreeNode<T> | null = null;

  constructor(
    data: T,
    left?: LinkedBinaryTreeNode<T>,
    right?: LinkedBinaryTreeNode<T>,
  ) {
    // super();

    this.data = data;
    this.left = left ?? null;
    this.right = right ?? null;
  }

  elements(options: TraverseOptions): IteratorObject<T> {
    return this.nodes(options).map((node) => node.data);
  }

  nodes(options: TraverseOptions) {
    if (options.horizontal) return this.traverseBroad(options);
    else return this.traverseDeep(options);
  }

  static fromRecursiveArray<T>([
    data,
    left,
    right,
  ]: RecursiveArray<T>): LinkedBinaryTreeNode<T> {
    const left_ = left
      ? LinkedBinaryTreeNode.fromRecursiveArray(left)
      : undefined;
    const right_ = right
      ? LinkedBinaryTreeNode.fromRecursiveArray(right)
      : undefined;
    return new LinkedBinaryTreeNode(data, left_, right_);
  }

  *traverseDeep({
    flipHorizontal,
    putParentAt,
    // action,
  }: DeepTraverseOptions): Generator<LinkedBinaryTreeNode<T>> {
    const subtrees = [this.left, this.right];

    if (flipHorizontal) subtrees.reverse();

    // insert
    subtrees.splice(putParentAt ?? 0, 0, this);

    for (const sub of subtrees) {
      if (sub === this) {
        // action(this.data);
        yield this;
        continue;
      }

      // sub?.traverseDeep({ action, flipHorizontal, putParentAt });
      yield* sub?.traverseDeep({ flipHorizontal, putParentAt }) ?? [];
    }
  }

  // *traverseDeepNullable({
  //   flipHorizontal,
  //   putParentAt,
  //   // action,
  // }: DeepTraverseOptions): Generator<LinkedBinaryTreeNode<T> | null> {
  //   const subtrees = [this.left, this.right];

  //   if (flipHorizontal) subtrees.reverse();

  //   // insert
  //   subtrees.splice(putParentAt ?? 0, 0, this);

  //   for (const sub of subtrees) {
  //     if (sub === this) {
  //       // action(this.data);
  //       yield this;
  //       continue;
  //     }

  //     // sub?.traverseDeep({ action, flipHorizontal, putParentAt });
  //     yield* sub?.traverseDeep({ flipHorizontal, putParentAt }) ?? [null];
  //   }
  // }

  // flattenBroad({
  //   inverseHorizontal,
  //   inverseVertical,
  // }: {
  //   inverseHorizontal?: boolean;
  //   inverseVertical?: boolean;
  // }): T[] {
  //   if (inverseVertical) {
  //     return this.flattenBroad({
  //       inverseHorizontal: !inverseHorizontal,
  //     }).reverse();
  //   } else {
  //     return super.flattenBroad({ inverseVertical, inverseHorizontal });
  //   }
  // }

  traverseBroad(opts: {
    // action: Action<T>;
    flipHorizontal?: boolean;
    flipVertical?: boolean;
  }) {
    return this.traverseBroadNullable(opts).filter(node => node !== null);
  }

  *traverseBroadNullable({
    // action,
    flipHorizontal = false,
    flipVertical = false,
  }: {
    // action: Action<T>;
    flipHorizontal?: boolean;
    flipVertical?: boolean;
  }): Generator<LinkedBinaryTreeNode<T> | null> {
    if (flipVertical) {
      // O(n) space algorithm
      // return this.flattenBroad({ inverseVertical }).forEach(action);
      yield* this.traverseBroadNullable({
        flipVertical: false,
        flipHorizontal: !flipHorizontal,
      })
        .toArray()
        .reverse();
      return;
    }

    let order: (LinkedBinaryTreeNode<T> | null)[] = [this];
    let more: (LinkedBinaryTreeNode<T> | null)[] = [];

    while (order.length !== 0) {
      // console.log(order.map(it => it.data));
      for (const node of order) {
        if (node === null) {
          yield null;
          more.push(null, null);
          continue;
        }

        const children = flipHorizontal
          ? [node.right, node.left]
          : [node.left, node.right];

        // children.forEach((it) => (it ? more.push(it) : void 0));

        // for (const child of children)
        //   more.push(child);

        more.push(...children);

        // action(node.data);
        yield node;
      }

      if (order.every(it => it === null)) break;

      order = more;
      more = [];
    }
  }

  /**
   * Helper for serialization e.g. YAML
   */
  repr(): Repr<T> {
    const result: Repr<T> = {
      data: this.data,
    };

    if (this.left) result.left = this.left.repr();

    if (this.right) result.right = this.right.repr();

    return result;
  }
}

// function* linksIn<T>(
//   tree: LinkedBinaryTreeNode<T>,
// ): Generator<[number, number, T | null]> {
//   const nodes = tree.nodes({ horizontal: true, flipVertical: true }).toArray();

//   for (const [i, n] of nodes.entries()) {
//     for (const child of [n.left, n.right])
//       // if (child !== null)
//         yield [i, nodes.indexOf(child), child.data]
//       // else
//         // yield null;
//   }

//   const lastIndex = nodes.length - 1;
//   const last = nodes[lastIndex]?.data;

//   if (last !== undefined) yield [lastIndex, lastIndex, last];
// }

// function linksIn<T>(tree: LinkedBinaryTreeNode<T>): Map<LinkedBinaryTreeNode<T>, number> {
//   // const result = new Map();
//   const result: Record<number, LinkedBinaryTreeNode<T>> = {};

//   let nextId = 0;

//   // result.set()

//   return result;
// }


interface MermaidOptions {
  brackets: [string, string];
}

function mermaidNode(
  index: number,
  value: string,
  { brackets: [open, close] }: MermaidOptions,
): string {
  return `${index}${open}${value}${close}`;
}

function arrayTreeToMermaid<T>(
  flatData: T[],
  opts: MermaidOptions = { brackets: ["((", "))"] },
): string {
  return flatData
    .map((value, index) => {
      // if (value === undefined) return "";

      const label = value === undefined ? 'null' : String(value);

      const node = mermaidNode(index, label, opts);

      if (index === 0) return node;

      const parentId = ArrayTreeRelatives.parent(index);
      // const parent = mermaidNode(parentId)

      if (flatData[parentId] === undefined)
        return '';

      return `${parentId} --> ${node}`;
    })
    .join("\n");
}


// function* streamMermaid<T>(
//   tree: LinkedBinaryTreeNode<T>,
//   prefix: string | null = "```mermaid\ngraph TD",
//   suffix: string | null = "```",
// ): Generator<string> {
//   if (prefix !== null) yield prefix;

//   // const links = linksIn(tree).toArray();

//   const order = tree.traverseBroadNullable({});

//   const last = links.pop();

//   yield* links.map(
//     ([parent, child, childData]) => `${parent} --> ${child}((${childData}))`,
//   );

//   if (last !== undefined) {
//     const [parent, child, data] = last;

//     console.assert(parent === child);

//     yield `${parent}((${data}))`;
//   }

//   if (suffix !== null) yield suffix;
// }

export function toMermaid<T>(
  tree: LinkedBinaryTreeNode<T>,
  prefix: string | null = "```mermaid\ngraph TD",
  suffix: string | null = "```",
): string {
  // return streamMermaid(tree, prefix, suffix).toArray().join("\n");
  const data = tree
    .traverseBroadNullable({})
    .map(it => it === null ? undefined : it.data)
    .toArray();

  return arrayTreeToMermaid(data);
}
