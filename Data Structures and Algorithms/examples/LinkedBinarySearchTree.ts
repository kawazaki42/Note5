import LinkedBinarySearchTree from "../src/LinkedBinarySearchTree.ts";
import { toMermaid } from "../src/LinkedBinaryTree.ts";
// import { describe, it, expect } from "bun:test";

function sample(trace: boolean = false): LinkedBinarySearchTree<number> {
  const tree = new LinkedBinarySearchTree<number>();

  const elems = [5, 7, 2, 8, 6, 3, 1, 9, 4, 0];

  // const paths = elems.map((it) => tree.insert(it));

  // if (trace) {
  //   toMermaid(tree.)
  // }

  for (const e of elems) {

    if (trace)
      console.log(`inserting ${e}`);

    const path = tree.insert(e);

    if (trace) {
      if (tree.root !== null)
        console.log(toMermaid(tree.root));
      console.log(`inserted at: ${path}`);
      console.log();
    }
  }

  return tree;
}

function dumpYaml<T>(tree: LinkedBinarySearchTree<T>): void {
  const debugString = Bun.YAML.stringify(tree.repr(), null, 2);

  console.debug(debugString);
}

const toc = {
  insert() {
    // expect(sample).not.toThrow();

    const tree = sample(true);

    // console.debug(root.flattenBroad({}));
    // console.debug(tree);
    // console.debug(JSON.stringify(root));

    // dumpYaml(tree);

    // Bun.stderr.
    // Bun.write
    // Blob
  },

  delete() {
    const tree = sample();

    tree.delete(5);

    // dumpYaml(tree);
  },

  search() {
    const tree = sample();

    console.debug('searching for: 3');

    console.debug(tree.search(3));
  },

  traverse() {
    const tree = sample();

    console.debug(tree.elements({ putParentAt: 1 }).toArray());
  }
};

for (const [feature, action] of Object.entries(toc)) {
  console.log(feature);
  action();
  console.log();
}

// describe("linked binary search tree", () => {
//   it("inserts", () => {
//     // expect(sample).not.toThrow();

//     const tree = sample();

//     // console.debug(root.flattenBroad({}));
//     // console.debug(tree);
//     // console.debug(JSON.stringify(root));

//     dumpYaml(tree);

//     // Bun.stderr.
//     // Bun.write
//     // Blob
//   });

//   it("deletes", () => {
//     const tree = sample();

//     tree.delete(5);

//     dumpYaml(tree);
//   });

//   it("searches", () => {
//     const tree = sample();

//     console.debug(tree.search(3));
//   });
// });
