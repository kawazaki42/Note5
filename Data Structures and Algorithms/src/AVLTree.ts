import LinkedBinarySearchTree from "./LinkedBinarySearchTree";
import type { LinkedBinaryTreeNode } from "./LinkedBinaryTree";

export default class AVLTree<T> extends LinkedBinarySearchTree<T> {
    static balanceFactor<T>(tree: LinkedBinaryTreeNode<T>) {
        return AVLTree.height(tree.right) - AVLTree.height(tree.left);
    }

    static height<T>(tree: LinkedBinaryTreeNode<T> | null): number {
        if (tree === null)
            return 0;

        return 1 + Math.max(AVLTree.height(tree.left), AVLTree.height(tree.right));
    }

    override insert(element: T) {
        const path = super.insertWithPath(element);

        let oldBal = 0;

        for (const node of path.reverse()) {
            const bal = AVLTree.balanceFactor(node);
            // if (Math.abs() > 1) {
            //     throw new Error("TODO!!!");
            // }
            oldBal = bal;
        }
    }
}
