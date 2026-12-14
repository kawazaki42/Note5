import assert from "assert";

export class BTreeNode<T> {
  data: T[];
  children: (BTreeNode<T> | null)[];

  capacity: number;

  constructor(data: T[], children: (BTreeNode<T> | null)[], capacity: number) {
    if (children.length - data.length !== 1) throw TypeError();

    this.data = data;
    this.children = children;
    this.capacity = capacity;
  }

  isLeaf(): boolean {
    return !this.children.some((it) => it !== null);
  }

  private validate(): void {
    assert(this.data.length <= this.capacity);
    assert(this.children.length - this.data.length === 1);
    // assert(this.children.length >= 2);
  }

  private getPushPosFor(elem: T) {
    let i = 0;
    for (; i < this.data.length; i++) {
      if (elem < this.data[i]!)
        break;
    }

    // while (elem > this.data[i]!) i++

    return i;
  }

  searchFlat(element: T): [boolean, number] {
    let i = 0;
    for (; i < this.data.length; i++) {
      // by default: this.data[i] < element
      if (this.data[i]! > element)
        break;
      if (element === this.data[i]!)
        return [true, i];
    }

    // while (elem > this.data[i]!) i++

    return [false, i];
  }

  // only use for leaves
  private push(elem: T) {
    const i = this.getPushPosFor(elem);
    this.data.splice(i, 0, elem);

    // children[i] < data[i]
    // children[i + 1] > data[i]

    // this.children.splice(i, 0, null);
    this.children.push(null);
  }

  // might return an overgrown node
  // (or not??)
  merge(child: BTreeNode<T>) {
    if (this.data.length + child.data.length > this.capacity)
      return false;

    const where = this.getPushPosFor(child.data.at(-1)!);
    this.data.splice(where, 0, ...child.data);
    this.children.splice(where, 1, ...child.children);

    return true;
  }

  insert(elem: T): BTreeNode<T> {
    this.validate();

    if (!this.isLeaf()) {
      const where = this.getPushPosFor(elem);
      const child = this.children[where];

      assert(child !== undefined);

      if (child === null) {
        this.children[where] = new BTreeNode([elem], [null, null], this.capacity);
        return this;
      }

      const newChild = child!.insert(elem);
      if (newChild !== child) {
        if (!this.merge(newChild)) {
          const newRoot = this.split()
          newRoot.children.at(-1)!.insert(elem);
          return newRoot;
        }
        // this.merge(newChild);
        // if (this.data.length > this.capacity)
        //   return this.split();
      }
      return this;
    }

    if (this.data.length < this.capacity) {
      // this.data.push(elem);
      this.push(elem);
      return this;
    }

    const newRoot = this.split();
    newRoot.children.at(-1)!.insert(elem);
    return newRoot;

    // const i = this.getPushPosFor(elem);
    // return this.splitInsert(elem);
  }

  splitExact(centerIndex: number) {
    const leftElems = this.data.slice(0, centerIndex);
    const newRootValue = this.data[centerIndex];
    const rightElems = this.data.slice(centerIndex + 1);

    assert(newRootValue !== undefined);
    // assert(newRootValue !== null);

    const leftChildren = this.children.slice(0, centerIndex + 1);
    const rightChildren = this.children.slice(centerIndex + 1);

    let leftNode: BTreeNode<T> | null = new BTreeNode(leftElems, leftChildren, this.capacity);
    let rightNode: BTreeNode<T> | null = new BTreeNode(rightElems, rightChildren, this.capacity);

    if (leftElems.length === 0) {
      leftNode = leftChildren[0]!;
    }

    if (rightElems.length === 0) {
      rightNode = rightChildren[0]!;
    }

    // return [newRootValue, leftNode, rightNode];
    return new BTreeNode([newRootValue], [leftNode, rightNode], this.capacity);
  }

  split(): BTreeNode<T> {
  // [T, BTreeNode<T>, BTreeNode<T>]
    assert(!this.data.some((it) => it === undefined));
    assert(!this.children.some((it) => it === undefined));

    const centerIndex = Math.floor(this.capacity / 2);

    return this.splitExact(centerIndex);
  }

  popLeftmost(): T {
    const left = this.children[0];

    assert(left !== undefined);

    if (left !== null) {
      const result = left.popLeftmost();

      if (left.data.length === 0) {
        assert(left.children.length === 1);
        const [grandchild] = left.children;
        assert(grandchild !== undefined);
        // assert(none.length === 0);

        // Replace left
        this.children[0] = grandchild;
      }

      return result;
    }

    const result = this.data.shift();

    assert(result !== undefined);

    this.children.shift();

    return result;
  }
}

export class BTree<T> {
  root: BTreeNode<T> | null = null;
  nodeCapacity: number;

  constructor(nodeCapacity: number, root: BTreeNode<T> | null = null) {
    this.root = root;
    this.nodeCapacity = nodeCapacity;
  }
  
  insert(element: T) {
    if (this.root === null) {
      this.root = new BTreeNode([element], [null, null], this.nodeCapacity);
      return;
    }

    this.root = this.root.insert(element);
  }

  *layers(): Generator<(BTreeNode<T> | null)[]> {
    if (this.root === null)
      return;

    let layer: (BTreeNode<T> | null)[] = [this.root];

    while (true) {
      yield layer;

      const next = [];

      for (const cursor of layer) {
        if (cursor !== null)
          next.push(...cursor.children);
      }

      layer = next;

      if (next.every(it => it === null))
        break;
    }
  }

  search(element: T) {
    if (this.root === null)
      return null;

    let cursor = this.root;
    // let layer = [this.root];
    
    const path: number[] = [];

    while (true) {
      // for (const cursor of layer) {
        const [found, index] = cursor.searchFlat(element);

        if (found)
          return [path, index];

        path.push(index);
        const newCursor = cursor.children[index];

        if (newCursor === null || newCursor === undefined)
          return null;

        cursor = newCursor;
      // }
    }
  }

  delete(element: T): boolean {
    if (this.root === null)
      return false;

    let cursor = this.root;
    // let layer = [this.root];
    
    // const path: (BTreeNode<T>)[] = [];

    let cursorParent: [BTreeNode<T> | null, number] = [null, 0];

    while (true) {
      // for (const cursor of layer) {
      const [found, index] = cursor.searchFlat(element);

      if (found) {
        let newChild;

        if (cursor.data.length === 1) {
          newChild = cursor;
        } else {
          newChild = cursor.splitExact(index);
        }

        const [left, right] = newChild.children;
        
        assert(left !== undefined);
        assert(right !== undefined);

        if (right === null) {
          newChild = left;
        } else {
          const newValue = right.popLeftmost();

          if (right.data.length === 0) {
            const grandchild = right.children[0];
            assert(grandchild !== undefined);
            newChild.children[1] = grandchild;
          }
  
          assert(newChild.data.length === 1);
  
          newChild.data[0] = newValue;
        }


        const [parent, pos] = cursorParent;

        if (parent === null)
          this.root = newChild;
        // else if (newChild === null || !parent.merge(newChild))
        else 
          parent.children[pos] = newChild;

        if (newChild !== null) {
          const [left, right] = newChild.children;
          if (right !== null && right !== undefined)
            newChild.merge(right);
          if (left !== null && left !== undefined)
            newChild.merge(left);
        }


        return true;
      }
        // return [path, index];

      // path.push(index);
      const newCursor = cursor.children[index];

      if (newCursor === null || newCursor === undefined)
        return false;

      cursorParent = [cursor, index];

      cursor = newCursor;
      // }
    }
  }
}

export function *toMermaid<T>(tree: BTree<T>) {
  let nextId = 0;
  const ids = new Map<BTreeNode<T>, number>();

  for (const layer of tree.layers()) {
    for (const node of layer) {
      if (node === null)
        continue;

      let parentId = ids.get(node);
      if (parentId === undefined) {
        parentId = nextId++;
        ids.set(node, parentId);
        yield `${parentId}[${node.data}]`;
      }

      for (const child of node.children) {
        if (child === null) {
          const id = nextId++;
          yield `${id}[null]`;
          yield `${parentId} --> ${id}`;
          continue;
        }

        let childId = ids.get(child);
        if (childId === undefined) {
          childId = nextId++;
          ids.set(child, childId);
          yield `${childId}[${child.data}]`;
        }

        yield `${parentId} --> ${childId}`;
      }
    }
  }
}
