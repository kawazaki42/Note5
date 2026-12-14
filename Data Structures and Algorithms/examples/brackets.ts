import { treeFromBrackets } from "../src/WideTree";

const result = treeFromBrackets('(()()())()'.split(''), [1, 2, 3, 4, 5, 6, 7]);

console.log(JSON.stringify(result, null, 2));
