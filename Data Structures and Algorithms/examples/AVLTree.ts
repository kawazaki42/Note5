import AVLTree from "../src/AVLTree";
import { toMermaid } from "../src/LinkedBinaryTree";

const tree = new AVLTree();

[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(it => tree.insert(it));

let repr;

repr = toMermaid(tree.root!);

console.log('```mermaid');
console.log('graph');
console.log(repr);
console.log('```');

console.log();

console.log(tree.root?.traverseBroadNullable({}).map(it => it?.data).toArray());

// console.log(JSON.stringify(tree));

tree.delete(4);
tree.delete(6);
tree.delete(9);

repr = toMermaid(tree.root!);

console.log('```mermaid');
console.log('graph');
console.log(repr);
console.log('```');
