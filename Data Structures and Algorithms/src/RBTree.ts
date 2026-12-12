import { inverseRelation, relation } from './AVLTree';
import LinkedBinarySearchTree from './LinkedBinarySearchTree';
import { Node as NodeBase } from './LinkedBinaryTree';

enum Color {
    Red,
    Black,
}

export class Node<T> extends NodeBase<T> {
    color = Color.Black;
}

export default class RBTree<T> extends LinkedBinarySearchTree<T> {
    override root: Node<T> | null = null;

    static rotate<T>(heavy: 'left' | 'right', parent: Node<T>, child: Node<T>) {
        // if (nodeInfo.parent === null)
        //     throw Error;

        const light = inverseRelation(heavy);

        parent[heavy] = child[light];
        child[light] = parent;

        return child;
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
}
