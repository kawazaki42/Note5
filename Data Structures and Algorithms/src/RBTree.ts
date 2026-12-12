import { isDeepStrictEqual } from 'util';
import { inverseRelation, relation } from './AVLTree';
import LinkedBinarySearchTree from './LinkedBinarySearchTree';
import { Node as NodeBase } from './LinkedBinaryTree';
import { ArrayTreeRelatives } from './ArrayTree';

enum Color {
    Red,
    Black,
}

export class Node<T> extends NodeBase<T> {
    override left: Node<T> | null = null;
    override right: Node<T> | null = null;
    color = Color.Black;
}

export default class RBTree<T> extends LinkedBinarySearchTree<T> {
    override root: Node<T> | null = null;

    static rotate<T>(heavy: 'left' | 'right', parent: NodeBase<T>, child: NodeBase<T>) {
        // if (nodeInfo.parent === null)
        //     throw Error;

        const light = inverseRelation(heavy);

        parent[heavy] = child[light];
        child[light] = parent;

        return child as Node<T>;
    }

    override insert(element: T) {
        const path = this.insertWithPath(element) as Node<T>[];

        let curIdx = path.length - 1;

        // const newNode = path.at(-1)!;
        const newNode = path[curIdx]!;
        newNode.color = Color.Red;

        
        for (; curIdx >= 0; curIdx--) {
            let parent = path[curIdx - 1];

            if (parent === undefined) {
                // newNode.color = Color.Black;
                return;
            }
    
            if (parent.color === Color.Black) {
                return;
            }

            const grandparent = path[curIdx - 2];
    
            if (grandparent === undefined) {
                // throw new Error('idk');
                parent.color = Color.Black;
                return;
            }
    
            const uncle = grandparent[inverseRelation(relation(grandparent, parent))] as (Node<T> | null);
    
            // if (uncle === null)
    
            if (uncle?.color === Color.Red) {
                parent.color = Color.Black;
                grandparent.color = Color.Red;
                uncle.color = Color.Black;
                curIdx--;
                continue;
            }

            let cur = path[curIdx]!;

            const linkFromParent = relation(parent, cur);
            const linkFromGrandparent = relation(grandparent, parent);

            if (linkFromParent !== linkFromGrandparent) {
                grandparent[linkFromGrandparent] = RBTree.rotate(linkFromParent, parent, cur);
                [cur, parent] = [parent, cur];
            }

            const newRoot = RBTree.rotate(linkFromGrandparent, grandparent, parent);
            
            parent.color = Color.Black;
            grandparent.color = Color.Red;
            
            const grandparent2 = path[curIdx - 3];

            if (grandparent2 !== undefined)
                grandparent2[relation(grandparent2, grandparent)] = newRoot;
            else
                this.root = newRoot;

            return;
        }

    }

//   private deleteLeftmost<T>(root: Node<T>, replaceRoot: (value: Node<T> | null) => void): T {
//     // if (root.left === null) {
//     //   replaceRoot(root.right);
//     //   return root.data;
//     // }

//     // return RBTree.popLeftmost(root.left, value => root.left = value)

//     // let parent = null;
//     let cursor = root;
//     let replaceCursor = replaceRoot;

//     if (cursor.left === null)
//   }

    override delete(element: T) {
        // this.deleteInner(element);
        const [path, setNode] = this.traceNode(element);

        if (path === null)
            return;

        this.deleteByPath(path as Node<T>[]);

    }

    private deleteByPath(path: Node<T>[]) {
        const [node] = this.deleteInner(path as Node<T>[]);

        if (node === null)
            return;

        const children = [node.left, node.right];
        const childCount = children.filter(it => it !== null).length;

        const parent = path.at(-2);
        let setNode = (replacement: Node<T> | null) => this.root = replacement;

        if (parent !== undefined) {
            const linkFromParent = relation(parent, node);

            setNode = (replacement: Node<T> | null) => parent[linkFromParent] = replacement;
        }



        // if (childCount === 1) {
        //     const parent = path[i - 1];
        //     if (parent !== undefined)
        //         (parent as Node<T>).color = Color.Black;
        //     return [deleted, setNode];
        // }

        if (node.left === null) {
            setNode(node.right);
            if (node.right !== null)
                node.right.color = Color.Black;
            return;
        }

        if (node.right === null) {
            setNode(node.left);
            if (node.left !== null)
                node.left.color = Color.Black;
            return;
        }

        // const replacement = RBTree.popLeftmost(node.right, (replacement) => node.right = replacement as Node<T>);
        // setNode(replacement);
        // node.data = replacement;

        const relPath = RBTree.traceLeftmost(node.right);
        const absPath = [...path, ...relPath] as Node<T>[];
        node.data = absPath.at(-1)!.data;
        this.deleteByPath(absPath);
    }

    // override delete(element: T): [Node<T> | null, (replacement: Node<T> | null) => void] {
    // override delete(element: T): void {
    private deleteInner(path: Node<T>[]): [Node<T> | null] {
        // const pathAndRel = this.deleteAndGetPath(element);

        // if (pathAndRel === null)
        //     return;
            // return [null];

        // let [path, rel] = pathAndRel;

        let i = path.length - 1;

        const deleted = path[i] as (Node<T> | undefined);

        if (deleted === undefined)
            // return;
            return [null];

        const children = [deleted.left, deleted.right];
        const childCount = children.filter(it => it !== null).length;

        if (childCount === 1) {
        //     const parent = path[i - 1];
        //     if (parent !== undefined)
        //         (parent as Node<T>).color = Color.Black;
            if (deleted.left !== null)
                deleted.left.color = Color.Black;
            
            if (deleted.right !== null)
                deleted.right.color = Color.Black;
            return [deleted];
        }

        if (childCount !== 0 || deleted.color !== Color.Black)
            return [deleted];

        while (true) {
            const cursor = path[i];

            if (cursor === undefined)
                return [deleted];

            const parent = path[i - 1] as (Node<T> | undefined);

            if (parent === undefined)
                return [deleted];

            const linkFromParent = relation(parent, cursor);

            const sibling = parent[inverseRelation(linkFromParent)];

            if (sibling === null)
                throw new Error('idk');

            const closeNephew = sibling[linkFromParent];
            const distantNephew = sibling[inverseRelation(linkFromParent)];

            const colors = [parent, sibling, closeNephew, distantNephew].map(it => it?.color ?? Color.Black);

            const { Red, Black } = Color;

            // if (new Set([parent, sibling, closeNephew, distantNephew].map(it => it?.color)).values().)
            // if (
            //     parent.color === Color.Black &&
            //     sibling.color === Color.Black &&
            //     closeNephew?.color === Color.Black &&
            //     distantNephew?.color === Color.Black
            // ) {
            if (isDeepStrictEqual([Black, Black, Black, Black], colors)) {
                sibling.color = Red;
                i--;
                continue;
            }

            if (
                // parent.color === Color.Black &&
                sibling.color === Red // &&
                // closeNephew?.color === Color.Black &&
                // distantNephew?.color === Color.Black
            ) {
                // sibling.color = Color.Red;
                const linkFromParent = relation(parent, sibling);
                const newRoot = RBTree.rotate(linkFromParent, parent, sibling);

                sibling.color = Color.Black;
                parent.color = Color.Red;

                const grandparent = path[i - 2];
                if (grandparent !== undefined) {
                    const linkFromGrandparent = relation(grandparent, parent);
                    grandparent[linkFromGrandparent] = newRoot
                } else {
                    this.root = newRoot;
                }

                continue;
            }

            if (isDeepStrictEqual(colors, [Red, Black, Black, Black])) {
                parent.color = Black;
                sibling.color = Red;
                return [deleted];
            }

            if (
                isDeepStrictEqual(
                    [sibling.color, closeNephew?.color, distantNephew?.color],
                    [Black, Red, Black]
                )
            ) {
                const newRoot = RBTree.rotate(linkFromParent, sibling, closeNephew!);
                parent[inverseRelation(linkFromParent)] = newRoot;
                sibling.color = Red;
                closeNephew!.color = Black;
                continue;
            }

            if (
                isDeepStrictEqual(
                    [sibling.color, distantNephew?.color],
                    [Black, Red],
                )
            ) {
                const newRoot = RBTree.rotate(inverseRelation(linkFromParent), parent, sibling);

                [parent.color, sibling.color] = [sibling.color, parent.color];
                distantNephew!.color = Black;

                const grandparent = path[i - 2];
                if (grandparent !== undefined) {
                    const linkFromGrandparent = relation(grandparent, parent);
                    grandparent[linkFromGrandparent] = newRoot
                } else {
                    this.root = newRoot;
                }

                return [deleted];
            }

            // return () => {};
            throw new Error();
        }
    }
}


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
  flatData: (Node<T> | null)[],
  opts: MermaidOptions = { brackets: ["((", "))"] },
): string {
  return flatData
    .map((value, index) => {
      // if (value === undefined) return "";

      let label = 'null';
      let styles = '';

      if (value !== null) {
        label = String(value.data);
        if (value.color === Color.Red)
            styles = `style ${index} fill:#900`;
      }

    //   label = value === undefined ? 'null' : String(value);

      const node = mermaidNode(index, label, opts);

      if (index === 0) return node;

      const parentId = ArrayTreeRelatives.parent(index);
      // const parent = mermaidNode(parentId)

      if (flatData[parentId] === undefined || flatData[parentId] === null)
        return styles;

      return `${parentId} --> ${node}\n${styles}`;
    })
    .join("\n");
}

export function toMermaid<T>(
  tree: Node<T>,
  prefix: string | null = "```mermaid\ngraph TD",
  suffix: string | null = "```",
): string {
  // return streamMermaid(tree, prefix, suffix).toArray().join("\n");
  const data = tree
    .traverseBroadNullable({})
    // .map(it => it === null ? undefined : it)
    .toArray() as (Node<T> | null)[];

  return arrayTreeToMermaid(data);
}
