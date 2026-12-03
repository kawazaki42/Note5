import TournamentSortingTree, {
  arrayTreeToMermaid,
} from "../src/TournamentSortingTree";

const tree = new TournamentSortingTree([4, 2, 1, 3, 6, 5, 7, 8, 9]);

const [, , steps] = process.argv;

const result = [];

for (const _ of Array(Number(steps ?? 15))) {
  console.log("```mermaid");
  console.log("graph TD");
  console.log(arrayTreeToMermaid(tree.flatData));
  console.log("```");
  console.log();
  result.push(tree.popRoot());

  if (result.at(-1) === null)
    break;
}

console.log(result);
