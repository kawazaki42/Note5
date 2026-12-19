import { file } from "bun";
import AVLTree from "../src/AVLTree";
import { toMermaid } from "../src/LinkedBinaryTree";

// const output = file('Examples Output/avl.md');

const tree = new AVLTree();

[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(it => tree.insert(it));

dump();

console.log(tree.root?.traverseBroadNullable({}).map(it => it?.data).toArray());

// console.log(JSON.stringify(tree));

// tree.delete(4);
// tree.delete(6);
// tree.delete(9);

// repr = toMermaid(tree.root!);

// console.log('```mermaid');
// console.log('graph');
// console.log(repr);
// console.log('```');

tree.elements({}).forEach(it => {
    console.log(`${it} is at ${tree.search(it)}`);
    console.log();
});

function dump() {
    console.log('```mermaid');
    console.log('graph TD');
    if (tree.root !== null)
        console.log(toMermaid(tree.root)) //.forEach(line => console.log(line));

    console.log('```');
    console.log();
}

[0, 2, 1, 6, 8, 9, 3, 4, 5, 6, 7, 8, 9].forEach(value => {
  console.log(`deleting ${value}`);
  tree.delete(value);
  dump();
});
