import { BTree, toMermaid } from "../src/BTree";

const tree = new BTree(2);

[1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((it) => tree.insert(it));

console.log('```mermaid');
console.log('graph TD');
toMermaid(tree).forEach(line => console.log(line));

console.log('```');
console.log();

console.log(tree.search(9));

tree.delete(4);

console.log('```mermaid');
console.log('graph TD');
toMermaid(tree).forEach(line => console.log(line));

console.log('```');
console.log();
