import { BTree, toMermaid } from "../src/BTree";

const tree = new BTree(3);

const data = [4, 2, 1, 3, 6, 5, 7, 8, 9];

data.forEach((it) => tree.insert(it));

function dump() {
    console.log('```mermaid');
    console.log('graph TD');
    toMermaid(tree).forEach(line => console.log(line));

    console.log('```');
    console.log();
}

dump();

console.log(tree.search(9));

// tree.delete(4);

data.forEach(value => {
  console.log(`deleting ${value}`);
  tree.delete(value);
  dump();
});
