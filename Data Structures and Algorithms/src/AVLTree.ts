import assert from "assert";
import LinkedBinarySearchTree from "./LinkedBinarySearchTree";
import { Node } from "./LinkedBinaryTree";

type NodeWithParent<T> = {
    parent: Node<T> | null,
    // path: 'left' | 'right',
    child: Node<T>,
}

type ChildType = 'left' | 'right';

export function relation<T>(parent: Node<T>, child: Node<T>): 'left' | 'right' {
    // if (nodeInfo.parent.left === nodeInfo.child)
    //     // nodeParentId = 0;
    //     return 'left'
    // else if (nodeInfo.parent.right === nodeInfo.child)
    //     nodeParentId = 1;
    // else
    //     assert.fail();

    // if (nodeInfo.parent === null)
        // throw Error();

    const candidates: ('left' | 'right')[] = ['left', 'right'];

    for (const subscript of candidates) {
        if (parent[subscript] === child)
            return subscript;
    }

    throw Error();
}

const inverseTab: Record<ChildType, ChildType> = {left: 'right', right: 'left'}


export function inverseRelation(t: ChildType) {
    return inverseTab[t];
}

// | {
//     parent: null,
//     child: LinkedBinaryTreeNode<T>,
// }

export default class AVLTree<T> extends LinkedBinarySearchTree<T> {
    static balanceFactor<T>(tree: Node<T>) {
        return AVLTree.height(tree.right) - AVLTree.height(tree.left);
    }

    static height<T>(tree: Node<T> | null): number {
        if (tree === null)
            return 0;

        return 1 + Math.max(AVLTree.height(tree.left), AVLTree.height(tree.right));
    }

    private static inverseTab: Record<ChildType, ChildType> = {left: 'right', right: 'left'}

    static rotate<T>(heavy: 'left' | 'right', nodeInfo: NodeWithParent<T>) {
        if (nodeInfo.parent === null)
            throw Error;

        const light = this.inverseTab[heavy];

        nodeInfo.parent[heavy] = nodeInfo.child[light];
        nodeInfo.child[light] = nodeInfo.parent;

        return nodeInfo.child;
    }

    balance(path: Node<T>[], inverse = false) {
        // let rel = heavy;
        // let childBal = 0;

        // const bal = new Map<LinkedBinaryTreeNode<T>, number>();

        // const order = path.reverse();

        let siblingToCheck = null;

        if (inverse) {
            const parentOfDeleted = path.at(-1)!;
            const { left, right } = parentOfDeleted;
            if (left === null)
                siblingToCheck = right;
            if (right === null)
                siblingToCheck = left;

            if (siblingToCheck !== null)
                path = path.toSpliced(path.length, 0, siblingToCheck);
        }

        for (let i = path.length - 1; i >= 1; i--) {
            const cursor: NodeWithParent<T> = { child: path[i]!, parent: path[i - 1] ?? null };
            // const parent = path[i - 1]!;
            // const child = path[i]!;
            // if (cursor.parent === null)
            //     throw Error('not implemented');

            if (cursor.parent === null)
                continue;

            let rel;
            try {
                rel = relation(cursor.parent, cursor.child);
            } catch {
                continue;
            }

            if (inverse && siblingToCheck === null) {
                rel = inverseRelation(rel)
                const other = cursor.parent[rel];
                
                if (other === null)
                    continue;
                
                cursor.child = other;
                // bal = -bal;
            }
            
            let bal = AVLTree.balanceFactor(cursor.child);

            const parentBal = AVLTree.balanceFactor(cursor.parent);
            // const nodeBal = AVLTree.balanceFactor(cursor.parent);
            // bal.set(cursor.child, AVLTree.balanceFactor(cursor.child));
            if (Math.abs(parentBal) < 2) {
                // childBal = nodeBal;
                continue;
            }
            // oldBal = bal;

            // const parent = path[i - 1];

            // if (inverse)
            //     rel = inverseRelation(rel);
            // heavy = relation(cursor.parent, cursor.child);
            // const rel = heavy;

            // const cursorParent: NodeWithParent<T> | null = cursor.parent !== null
            //     ? { child: cursor.parent, parent: path[i - 2] ?? null }
            //     : null;

            let newRoot;

            if (rel === 'right') {
                if (bal >= 0) {
                    // single left

                    // replace heavy subtree with a lighter one
                    // cursor.parent.right = cursor.child.left;

                    // // move parent down
                    // cursor.child.left = cursor.parent;

                    // const newRoot = cursor.child;
                    newRoot = AVLTree.rotate('right', cursor);
                } else {
                    // right-left
                    newRoot = AVLTree.rotate('left', { parent: cursor.child, child: cursor.child.left! });
                    newRoot = AVLTree.rotate('right', { ...cursor, child: newRoot });
                }
            } else if (rel === 'left') {
                if (bal <= 0) {
                    // cursor.parent.left = cursor.child.right;
                    // cursor.child.right = cursor.parent;
                    newRoot = AVLTree.rotate('left', cursor);
                } else {
                    newRoot = AVLTree.rotate('right', { parent: cursor.child, child: cursor.child.right! });
                    newRoot = AVLTree.rotate('left', { ...cursor, child: newRoot });
                }
            } else throw Error;

            const grandparent = path[i - 2];

            if (grandparent !== undefined) {
                // const rel = relation({ parent: grandparent, child: cursor.parent! });
                const newRel = relation(grandparent, cursor.parent!);
                grandparent[newRel] = newRoot;
                // rel = newRel;
            } else {
                this.root = newRoot;
                break;
            }

            // childBal = nodeBal;
        }
    }

    override insert(element: T) {
        const path = super.insertWithPath(element);
        const newNode = path.at(-1)!;
        const parent = path.at(-2);

        if (parent === undefined)
            return;

        const heavy = relation(parent, newNode);
        this.balance(path);
    }

    override delete(element: T) {
        // this.deleteInner(element);
        const [path, setNode] = this.traceNode(element);

        if (path === null)
            return;

        this.deleteByPath(path as Node<T>[]);

    }

    private deleteByPath(path: Node<T>[]) {
        // const [node] = this.deleteInner(path as Node<T>[]);
        const node = path.at(-1);
        const balPath = path.slice(0, path.length - 1);

        if (node === undefined)
            return;

        // const children = [node.left, node.right];
        // const childCount = children.filter(it => it !== null).length;

        const parent = path.at(-2);
        let setNode = (replacement: Node<T> | null) => this.root = replacement;

        let linkFromParent: 'left' | 'right' | undefined;

        if (parent !== undefined) {
            linkFromParent = relation(parent, node);
            const linkClosed = linkFromParent!;
            const parentClosed = parent;

            setNode = (replacement: Node<T> | null) => parentClosed[linkClosed] = replacement;
        }



        // if (childCount === 1) {
        //     const parent = path[i - 1];
        //     if (parent !== undefined)
        //         (parent as Node<T>).color = Color.Black;
        //     return [deleted, setNode];
        // }

        if (node.left === null) {
            setNode(node.right);
            if (node.right !== null) {
                balPath.push(node.right);
                // linkFromParent = 'left';
            }
                // node.right.color = Color.Black;
            if (linkFromParent !== undefined)
                // this.balance(balPath, inverseRelation(linkFromParent))
                this.balance(balPath, true);
                undefined;
            return;
        }

        if (node.right === null) {
            setNode(node.left);
            if (node.left !== null) {
                balPath.push(node.left);
                // linkFromParent = 'right';
            }
                // node.left.color = Color.Black;
            if (linkFromParent !== undefined)
                this.balance(balPath, true);
                // this.balance(balPath, inverseRelation(linkFromParent))
                undefined;
            return;
        }

        // const replacement = RBTree.popLeftmost(node.right, (replacement) => node.right = replacement as Node<T>);
        // setNode(replacement);
        // node.data = replacement;

        const relPath = AVLTree.traceLeftmost(node.right);
        const absPath = [...path, ...relPath] as Node<T>[];
        node.data = absPath.at(-1)!.data;
        this.deleteByPath(absPath);
    }
    

    // override delete(element: T) {
    //     const pathAndRel = this.deleteAndGetPath(element);

    //     if (pathAndRel === null)
    //         return;

    //     const [path, rel] = pathAndRel;

    //     const removed = path.pop()!;

    //     const parent = path.at(-1);

    //     if (parent === undefined || removed === undefined)
    //         return;

    //     // const rel = relation(parent, removed);

    //     if (rel === null)
    //         return;

    //     this.balance(path, inverseRelation(rel));
    // }
}
