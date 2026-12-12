import LinkedBinaryTree, { LinkedBinaryTreeNode } from "./LinkedBinaryTree.ts";

export type Path = (0 | 1)[];

export default class LinkedBinarySearchTree<T> extends LinkedBinaryTree<T> {
  insert(elem: T): void {
    this.insertWithPath(elem);
  }

  protected insertWithPath(elem: T): LinkedBinaryTreeNode<T>[] {
    const path: LinkedBinaryTreeNode<T>[] = [];
    const newNode = new LinkedBinaryTreeNode(elem);

    if (!this.root) {
      this.root = newNode;
      path.push(newNode);
      return path;
    }

    let cursor = this.root;

    while (true) {
      if (elem <= cursor.data) {
        if (!cursor.left) {
          path.push(cursor);
          cursor.left = newNode;
          path.push(newNode);
          return path;
        }

        path.push(cursor);
        cursor = cursor.left;
      } else {
        if (!cursor.right) {
          path.push(cursor);
          cursor.right = newNode;
          path.push(newNode);
          return path;
        }

        path.push(cursor);
        cursor = cursor.right;
      }
    }
  }

  search(elem: T): Path | null {
    const path: (0 | 1)[] = [];

    if (!this.root) return null;

    let cursor = this.root;

    while (elem !== cursor.data) {
      if (elem < cursor.data) {
        path.push(0);

        if (!cursor.left) return null;

        cursor = cursor.left;
      }

      if (elem > cursor.data) {
        path.push(1);

        if (!cursor.right) return null;

        cursor = cursor.right;
      }
    }

    return path;
  }

  private static appendRightRecursively<T>(
    root: LinkedBinaryTreeNode<T>,
    newChild: LinkedBinaryTreeNode<T>,
  ): void {
    while (root.right) {
      root = root.right;
    }

    root.right = newChild;
  }

  /**
   *
   * @param cursor
   * @param elem
   * @returns Appropriate replacement for `cursor` (or `null` for deleted value)
   */
  private static recursiveDelete<T>(
    cursor: LinkedBinaryTreeNode<T>,
    elem: T,
  ): LinkedBinaryTreeNode<T> | null {
    if (elem < cursor.data) {
      if (cursor.left)
        cursor.left = LinkedBinarySearchTree.recursiveDelete(cursor.left, elem);

      return cursor;
    } else if (elem > cursor.data) {
      if (cursor.right)
        cursor.right = LinkedBinarySearchTree.recursiveDelete(
          cursor.right,
          elem,
        );

      return cursor;
    }

    // found

    if (cursor.left === null) return cursor.right;

    if (cursor.right === null) return cursor.left;

    const replacement = this.popLeftmost(cursor.right, value => cursor.right = value);

    cursor.data = replacement;

    // const newRoot = cursor.left;

    // LinkedBinarySearchTree.appendRightRecursively(newRoot, cursor.right);

    return cursor;
  }

  static popLeftmost<T>(root: LinkedBinaryTreeNode<T>, replace: (value: LinkedBinaryTreeNode<T> | null) => void): T {
    if (root.left === null) {
      replace(root.right);
      return root.data;
    }

    return LinkedBinarySearchTree.popLeftmost(root.left, value => root.left = value)
  }

  // delete(elem: T): LinkedBinaryTreeNode<T> | null {
  delete(elem: T): void {
    if (!this.root) return;

    this.root = LinkedBinarySearchTree.recursiveDelete(this.root, elem);
  }

  // delete(elem: T): LinkedBinaryTreeNode<T> | null {
  //     let cursor = this.root;

  //     if (!cursor)
  //         return null;

  //     // if (elem < cursor.data) {
  //     //     if (cursor.left && cursor.left > )
  //     // }

  //     let result;

  //     while (true) {
  //         if (elem < cursor.data) {
  //             if (!cursor.left)
  //                 return null;

  //             if (elem === cursor.left) {
  //                 cursor.left = null;
  //             }

  //             cursor = cursor.left;
  //         }

  //         if (elem > cursor.data) {
  //             if (!cursor.right)
  //                 return null;

  //             if (elem === cursor.right) {
  //                 cursor.right = null;
  //                 return true;
  //             }

  //             cursor = cursor.right;
  //         }
  //     }
  // }
}
