// export default class Node<T> {
//     value: T;
//     children: Node<T>[];
// }

export type Node<T> = {
    value: T,
    children: Node<T>[],
}

export function treeFromBrackets<T>(brackets: string[], values: T[]): Node<T> {
    // let b, v;
    // [b, ...brackets] = brackets;
    // [v, ...values] = values;

    const children: Node<T>[] = [];
    let value = values.shift();

    if (value === undefined)
        throw 'no values';

    let b = brackets.shift();

    while (b === '(') {
        children.push(treeFromBrackets(brackets, values));
        b = brackets.shift();
    }

    // if (b === '(') {
    //     // value = 
    // }

    if (b === undefined)
        return { value, children };
        // throw 'no brackets';
        // return null;

    if (b === ')') {
        return { value, children };
    }

    return {value, children};

    // throw 'invalid string';

    // let level = 0;

    // for (const b of brackets) {
    //     if (b === '(') {

    //     }
    // }
}
