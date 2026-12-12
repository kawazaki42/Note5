import { relation } from "./AVLTree.ts";
import LinkedBinaryTree, { Node } from "./LinkedBinaryTree.ts";

export type Path = (0 | 1)[];

export default class LinkedBinarySearchTree<T> extends LinkedBinaryTree<T> {
  insert(elem: T): void {
    this.insertWithPath(elem);
  }

  protected insertWithPath(elem: T): Node<T>[] {
    const path: Node<T>[] = [];
    const newNode = new Node(elem);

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

  protected static traceLeftmost<T>(start: Node<T>): Node<T>[] {
    const path: Node<T>[] = [];

    // let replaceCursor: (newValue: Node<T> | null) => void =
    //   newValue => this.root = newValue;
    
    // if (this.root === null)
    //   return [null, replaceCursor];

    let cursor = start;

    while (true) {
      
      path.push(cursor);
      // if (elem < cursor.data) {
        // const closedCursor = cursor;
        // replaceCursor = newValue => closedCursor.left = newValue;
        
        if (cursor.left === null)
          return path;
        
        cursor = cursor.left;
      // } else if (elem > cursor.data) {
      //   const closedCursor = cursor;
      //   replaceCursor = newValue => closedCursor.right = newValue;

      //   if (cursor.right === null)
      //     return [null, replaceCursor];

      //   cursor = cursor.right;
      // } else
      //   return [path, replaceCursor];

      // if (elem === cursor.data)
    }
  }

  traceNode(elem: T): [Node<T>[] | null, (newValue: Node<T> | null) => void] {
    const path: Node<T>[] = [];

    let replaceCursor: (newValue: Node<T> | null) => void =
      newValue => this.root = newValue;
    
    if (this.root === null)
      return [null, replaceCursor];

    let cursor = this.root;

    while (true) {
      path.push(cursor);

      if (elem < cursor.data) {
        const closedCursor = cursor;
        replaceCursor = newValue => closedCursor.left = newValue;

        if (cursor.left === null)
          return [null, replaceCursor];

        cursor = cursor.left;
      } else if (elem > cursor.data) {
        const closedCursor = cursor;
        replaceCursor = newValue => closedCursor.right = newValue;

        if (cursor.right === null)
          return [null, replaceCursor];

        cursor = cursor.right;
      } else
        return [path, replaceCursor];

      // if (elem === cursor.data)
    }
  }

  search(elem: T): Path | null {
    const path: (0 | 1)[] = [];

    if (this.root === null) return null;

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
    root: Node<T>,
    newChild: Node<T>,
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
    cursor: Node<T>,
    elem: T,
  ): Node<T> | null {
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

  static popLeftmost<T>(root: Node<T>, replaceRoot: (value: Node<T> | null) => void): T {
    if (root.left === null) {
      replaceRoot(root.right);
      return root.data;
    }

    return LinkedBinarySearchTree.popLeftmost(root.left, value => root.left = value)
  }

  // delete(elem: T): LinkedBinaryTreeNode<T> | null {
  delete(elem: T): void {
    // if (!this.root) return;

    // this.root = LinkedBinarySearchTree.recursiveDelete(this.root, elem);
    this.deleteAndGetPath(elem);
  }

  deleteAndGetPath(element: T): [Node<T>[], 'left' | 'right' | null] | null {
    const [path, setNode] = this.traceNode(element);

    if (path === null)
      return null;

    const cursor = path.at(-1)!;

    const parent = path.at(-2);

    let rel = null;

    if (parent !== undefined) {
      rel = relation(parent, cursor);
    }

    // if (cursor === undefined) {
    //   setNode(null);
    //   return [];
    // }

    if (cursor.left === null) {
      setNode(cursor.right);
      return [path, rel];
    }

    if (cursor.right === null) {
      setNode(cursor.left);
      return [path, rel];
    }

    const newValue = LinkedBinarySearchTree.popLeftmost(cursor.right, newValue => cursor.right = newValue);
    cursor.data = newValue;
    return [path, rel];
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
