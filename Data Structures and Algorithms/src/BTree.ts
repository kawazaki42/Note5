import assert from "assert";

type Repr<T> = {
  data: string;
  children: (Repr<T> | "null")[];
};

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

  // repr(): Repr<T> {
  //   const result: Repr<T> = {
  //     data: JSON.stringify(this.data),
  //     children: this.children.map((it) => it?.repr() ?? "null"),
  //   };

  //   return result;
  // }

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
  merge(child: BTreeNode<T>) {
    if (this.data.length + child.data.length > this.capacity)
      return false;

    const where = this.getPushPosFor(child.data[0]!);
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

  split(): BTreeNode<T> {
  // [T, BTreeNode<T>, BTreeNode<T>]
    assert(!this.data.some((it) => it === undefined));
    assert(!this.children.some((it) => it === undefined));

    const centerIndex = Math.floor(this.capacity / 2);

    const leftElems = this.data.slice(0, centerIndex);
    const newRootValue = this.data[centerIndex];
    const rightElems = this.data.slice(centerIndex + 1);

    assert(newRootValue !== undefined);
    // assert(newRootValue !== null);

    const leftChildren = this.children.slice(0, centerIndex + 1);
    const rightChildren = this.children.slice(centerIndex + 1);

    const leftNode = new BTreeNode(leftElems, leftChildren, this.capacity);
    const rightNode = new BTreeNode(rightElems, rightChildren, this.capacity);

    // return [newRootValue, leftNode, rightNode];
    return new BTreeNode([newRootValue], [leftNode, rightNode], this.capacity);
  }

  // splitInsert(elem: T): BTreeNode<T> {

  //   // if (this.data.length < this.capacity) {
  //   //   // this.data.push(elem);
  //   //   this.push(elem);
  //   //   return this;
  //   // }

  //   let data: T[] = [newRootValue];
  //   let children: (BTreeNode<T> | null)[] = [leftNode, rightNode];

  //   const rightNodePlus = rightNode.splitInsert(elem);
  //   if (rightNodePlus !== rightNode) {
  //     // const rightRoot = rightNodePlus.data[0]!;
  //     // if (rightRoot! > newRootValue!) {
  //     //   data = [newRootValue, rightRoot]
  //     // }
  //     data.push(...rightNodePlus.data);
  //     children.splice(1, 1, ...rightNodePlus.children);
  //   }
  //   // if (rightNode.data.length === 1 && rightNode.isLeaf())

  //   return new BTreeNode(data, children, this.capacity);

  //   // return [newRoot!, leftNode, rightNode];
  // }

  // split(): [T, BTreeNode<T>, BTreeNode<T>] | null {
  //   this.validate();

  //   // if (this.children.length !== 4) return null;
  //   if (this.data.length !== this.capacity)
  //     return null;

  //   // assert(this.data.length === 3);
  //   assert(!this.data.some((it) => it === undefined));
  //   assert(!this.children.some((it) => it === undefined));

  //   // const [left, center, right] = this.data as [T, T, T];
  //   // const [ll, lr, rl, rr] = this.children as [
  //   //   BTreeNode<T>,
  //   //   BTreeNode<T>,
  //   //   BTreeNode<T>,
  //   //   BTreeNode<T>,
  //   // ];

  //   const centerIndex = Math.floor(this.capacity / 2);

    

  //   const leftElems = this.data.slice(0, centerIndex);
  //   const newRoot = this.data[centerIndex];
  //   const rightElems = this.data.slice(centerIndex + 1);

  //   const leftNode = new BTreeNode(leftElems, [ll, lr], this.capacity);
  //   const rightNode = new BTreeNode(rightElems, [rl, rr], this.capacity);

  //   return [newRoot!, leftNode, rightNode];
  // }

  // childFor(element: T): ChildInfo<T> {
  //   for (let i = 0; i < this.data.length; i++) {
  //     const cur = this.data[i];
  //     const child = this.children[i];

  //     if (!cur) throw Error();

  //     if (child === undefined) throw Error();

  //     if (element < cur) {
  //       return {
  //         link: i,
  //         node: child,
  //       };
  //     }
  //   }

  //   const node = this.children.at(-1);

  //   if (node === undefined) throw Error();

  //   return {
  //     link: this.children.length - 1,
  //     node,
  //   };
  // }
}

// interface ChildInfo<T> {
//   node: BTreeNode<T> | null;
//   link: number;
// }

export class BTree<T> {
  root: BTreeNode<T> | null = null;
  nodeCapacity: number;

  constructor(nodeCapacity: number, root: BTreeNode<T> | null = null) {
    this.root = root;
    this.nodeCapacity = nodeCapacity;
  }

  // toYaml(): string {
  //   if (!this.root) return "empty";

  //   return Bun.YAML.stringify(this.root.repr(), null, 2);
  // }
  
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

  // insert(element: T) {
  //   if (!this.root) {
  //     this.root = new BTreeNode([element], [null, null], this.nodeCapacity);
  //     return;
  //   }

  //   interface ParentInfo<T> {
  //     node: BTreeNode<T>;
  //     backLink: number;
  //   }

  //   let parent: ParentInfo<T> | null = null;
  //   let cursor = this.root;

  //   while (true) {
  //     // const split = cursor.split();

  //     if (cursor.data.length === this.nodeCapacity) {
  //       const [center, left, right] = split;

  //       if (parent) {
  //         const { node, backLink: link } = parent;

  //         assert(node.children.length < 4);

  //         node.data.splice(link, 0, center);
  //         node.children.splice(link, 1, left, right);

  //         cursor = node;
  //       } else {
  //         this.root = new BTreeNode([center], [left, right]);
  //         cursor = this.root;
  //       }
  //     }

  //     if (cursor.isLeaf()) {
  //       cursor.data.push(element);
  //       cursor.children.push(null);
  //       cursor.data.sort();
  //       return;
  //     }

  //     const { node, link } = cursor.childFor(element);

  //     // TODO: not needed?
  //     if (!node) {
  //       cursor.children[link] = new BTreeNode([element], [null, null]);
  //       return;
  //     }

  //     parent = { node: cursor, backLink: link };
  //     cursor = node;
  //   }
  // }
}

export function *toMermaid<T>(tree: BTree<T>) {
  let nextId = 0;
  const ids = new Map<BTreeNode<T>, number>();

  // let prevLayer: (BTreeNode<T> | null)[] = [];

  for (const layer of tree.layers()) {
    // for (const node of layer) {
    //   if (node === null)
    //     continue;
    //   // const id = ids.getOrInsert(node, nextId++);
    //   let id = ids.get(node);

    //   if (id === undefined) {
    //     id = nextId++;
    //     ids.set(node, id);
    //     yield `${id}[${node.data}]`;
    //     // continue;
    //   }


    // }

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

    // prevLayer = layer;
  }

  tree.layers()
}
