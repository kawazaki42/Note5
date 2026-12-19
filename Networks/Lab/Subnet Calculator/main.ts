import { ArrayTreeRelatives } from "dsa";

class ArgumentError extends Error { };

const BITS_PER_IPV4_ADDRESS = 32;

class IPNetwork {
    octets: [number, number, number, number];
    prefixLength: number;

    get suffixLength(): number {
        return BITS_PER_IPV4_ADDRESS - this.prefixLength;
    }

    constructor(octets: [number, number, number, number], maskLength: number) {
        // if (typeof(octets) === 'number')
            

        this.octets = octets;
        this.prefixLength = maskLength;
    }

    static fromInt32(int: number): [number, number, number, number] {
        return [
            (int & 0xff00_0000) >>> 24,
            (int & 0x00ff_0000) >>> 16,
            (int & 0x0000_ff00) >>> 8,
            (int & 0x0000_00ff),
        ];
    }

    static parse(s: string): IPNetwork | null {
        const int = "(\\d+)";
        const dot = "\\.";

        const re = [int, int, int, int].join(dot) + '/' + int;

        const match = s.match('^' + re + '$');

        if (match === null)
            return null;

        const _full = match.shift();
        const maskLengthStr = match.pop();
        const octetStrs = match;

        // const [, maskLengthStr, ...octetStrs] = match;

        const maskLength = Number(maskLengthStr);
        const octets = octetStrs.map(Number) as [number, number, number, number];

        if (octets.length != 4)
            throw new ArgumentError();

        return new IPNetwork(octets, maskLength);
    }

    asInt32(): number {
        let result = 0;

        for (const byte of this.octets) {
            result <<= 8;
            result |= byte;
        }

        return result;
    }

    // bisectLeft(): IPNetwork {
    //     return new IPNetwork(this.octets, this.prefixLength + 1);
    // }

    // bisectRight(): IPNetwork {
    //     const left = this.bisectLeft()
    // }

    bisect(): [IPNetwork, IPNetwork] {
        const left = new IPNetwork(this.octets, this.prefixLength + 1);

        const int = this.asInt32() | (1 << left.suffixLength);
        const rightBytes = IPNetwork.fromInt32(int);
        const right = new IPNetwork(rightBytes, left.prefixLength);

        return [left, right];
    }

    // bisect(direction: boolean): IPNetwork {
    //     // if (!direction)
    //     //     return new IPNetwork(this.octets, this.prefixLength + 1);

    //     const int = this.asInt32() | (1 << (this.suffixLength - 1));
    //     console.assert(int !== this.asInt32());

    // }

    toString() {
        return `${this.octets.join('.')}/${this.prefixLength}`;
    }
}

class Subnet {
    name: string;
    size: number;

    constructor(name: string, size: number) {
        this.name = name;
        this.size = size;
    }

    static parse(desc: string): Subnet {
        const [name, size] = desc.split(':');

        if (name === undefined)
            throw new ArgumentError("No subnet name specified (should be name:size)");

        if (size === undefined)
            throw new ArgumentError("No subnet size specified (should be name:size)");

        return new Subnet(
            name,
            Number(size),
        );
    }

    get bitLength(): number {
        return closestPow2(this.size + 2)
    }

    get maskLength(): number {
        return BITS_PER_IPV4_ADDRESS - this.bitLength;
    }
}

class BinaryTree<T> {
    value: T;
    left: BinaryTree<T> | null = null;
    right: BinaryTree<T> | null = null;

    constructor(value: T) {
        this.value = value;
    }
}

function parseArgs(argv: string[]): [IPNetwork, Subnet[]] {
    const args = argv.toSpliced(0, 2);

    const [networkStr, ...subnetStrs] = args;

    const subnets = subnetStrs.map(desc => Subnet.parse(desc));

    // const [networkStr, ...subnetStrs] = args;

    // console.debug(subnetStrs);

    if (networkStr === undefined) {
        throw new ArgumentError("No toplevel network specified");
    }

    if (subnetStrs.length < 1)
        throw new ArgumentError("No subnetwork sizes specified");

    const network = IPNetwork.parse(networkStr);

    if (network === null)
        throw new ArgumentError("Invalid IPv4 address");

    return [network, subnets];
}

function closestPow2(x: number): number {
    const bits = Math.log2(x);
    return Math.ceil(bits);
}


interface MermaidOptions {
  brackets: [string, string];
}

function mermaidNode(
  index: number,
  value: string,
  { brackets: [open, close] }: MermaidOptions,
): string {
  return `${index}${open}${value}${close}`;
}

function arrayTreeToMermaid<T>(
  flatData: T[],
  opts: MermaidOptions = { brackets: ["[", "]"] },
): string {
  return flatData
    .map((value, index) => {
      // if (value === undefined) return "";

      const label = value === undefined ? 'null' : String(value);

      const node = mermaidNode(index, label, opts);

      if (index === 0) return node;

      const parentId = ArrayTreeRelatives.parent(index);
      // const parent = mermaidNode(parentId)

      if (flatData[parentId] === undefined)
        return '';

      return `${parentId} --> ${node}`;
    })
    .join("\n");
}


// function* streamMermaid<T>(
//   tree: LinkedBinaryTreeNode<T>,
//   prefix: string | null = "```mermaid\ngraph TD",
//   suffix: string | null = "```",
// ): Generator<string> {
//   if (prefix !== null) yield prefix;

//   // const links = linksIn(tree).toArray();

//   const order = tree.traverseBroadNullable({});

//   const last = links.pop();

//   yield* links.map(
//     ([parent, child, childData]) => `${parent} --> ${child}((${childData}))`,
//   );

//   if (last !== undefined) {
//     const [parent, child, data] = last;

//     console.assert(parent === child);

//     yield `${parent}((${data}))`;
//   }

//   if (suffix !== null) yield suffix;
// }

export function toMermaid<T>(
//   tree: Node<T>,
  flatData: T[],
  prefix: string | null = "```mermaid\ngraph TD",
  suffix: string | null = "```",
): string {
  // return streamMermaid(tree, prefix, suffix).toArray().join("\n");
//   const data = tree
//     .traverseBroadNullable({})
//     .map(it => it === null ? undefined : it.data)
//     .toArray();

  return arrayTreeToMermaid(flatData);
}


async function main() {
    const [network, subnets] = await parseJsonFile('example.in.json');
    // const [network, subnets] = parseArgs(process.argv);

    subnets.sort((a, b) => a.maskLength - b.maskLength);

    if (subnets[0] === undefined)
        throw new ArgumentError("No subnets specified");

    // debugger;

    // network.size < subnets[0].size
    if (network.prefixLength >= subnets[0].maskLength)
        throw new ArgumentError("Subnetwork too big");

    // let { maskLength } = network;

    // const tree: {
    //     network: IPNetwork,
    //     assigned: Subnet | null,
    //     left
    // } = { network, assigned: null };

    // const tree: BinaryTree<[IPNetwork, Subnet | null]> = new BinaryTree([network, null]);
    // {
    //     value: [network, null],
    //     left: null,
    //     right: null,
    // };

    // let todo = [tree];
    // let task: Subnet;
    // let arrayTree: [IPNetwork, Subnet | null][] = [[network, null]]
    let arrayTree: [{
        network: IPNetwork,
        // task: Subnet | 'unused' | null,
        task: Subnet | null,
    }| undefined] = [{
        network,
        task: null,
    }];
    
    let i = 0;
    // for (let i = 0;; i++) {

    for (const task of subnets) {
        while (true) {
            const assignment = arrayTree[i];

            if (assignment === undefined) {
                arrayTree.push(undefined, undefined);
                i++;
                continue;
            }

            const parent = arrayTree[ArrayTreeRelatives.parent(i)];

            if (i !== 0 && (parent?.task ?? null !== null)) {
                arrayTree.push(undefined, undefined);
            } else {
                const [left, right] = assignment.network.bisect();
                arrayTree.push({network: left, task: null});
                arrayTree.push({network: right, task: null});
                // arrayTree[ArrayTreeRelatives.leftChildOf(i)] = {network: left, task: null};
                // arrayTree[ArrayTreeRelatives.rightChildOf(i)] = {network: right, task: null};
                // arrayTree.length = ArrayTreeRelatives.rightChildOf(i);
            }

            // arrayTree[i]!.task = 'unused';

            // arrayTree.push([right, null]);
    
            // JSON.stringify(1, null, )
            
            console.debug(assignment.network.prefixLength);
            console.debug(task.maskLength);
            console.debug();
            
            if (
                assignment.network.prefixLength === task.maskLength
                && assignment.task === null
            ) break;

            i++;
        }
        
        arrayTree[i]!.task = task;
        arrayTree[ArrayTreeRelatives.leftChildOf(i)] = undefined;
        arrayTree[ArrayTreeRelatives.rightChildOf(i)] = undefined;
        i++

    }


    // while ((task = subnets.shift()) !== undefined)
    // while (true) {
    //     const task = subnets.shift();

    //     if (task === undefined)
    //         break;

    //     for (const node of todo) {
    //         const [left, right] = node.value[0].bisect();
    //         node.left = new BinaryTree([left, null]);
    //         node.right = new BinaryTree([right, null]);

    //         todo.push(node.left, node.right);

    //         if (node.value[0].prefixLength === task.maskLength) {
    //             node.value[1] = task;
    //         }
    //         // break;
    //     }
    // }
    
    // console.debug(Bun.YAML.stringify(tree, null, 2));
    // console.debug(JSON.stringify(tree, null, 2))
    // console.debug(JSON.stringify(arrayTree, null, 2))
    // console.debug(tree);

    const file = Bun.file('example.out.md');
    // file.writer({ highWaterMark: })
    
    
    file.write('');
    
    const stream = file.writer();
    stream.start();

    const repr = arrayTree.map(it => {
        if (it === undefined)
            return undefined;

        const { network, task } = it;

        let taskStr;

        if (task === null)
            taskStr = `unused (${2 ** network.suffixLength - 2})`;
        else {
            const { name, size } = task;
            taskStr = `${name} (${size}/${2 ** task.bitLength - 2})`;
        }

        return `"${taskStr}: ${network}"`;
    });

    stream.write('```mermaid\n');
    stream.write('graph LR\n');
    stream.write(toMermaid(repr));
    stream.write('\n```\n');

    stream.end();

    // for (const net of subnets) {
    //     if net
    // }


    // const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

    // letters.forEach((letter, index)  )

    // if (subnetSizes.length > letters.length)
    // throw new ArgumentError("Can't assign ");

    // const maskSizes = subnets
    // .map(size => closestPow2(size + 2));
    //   .map(bits => BITS_PER_IPV4_ADDRESS - bits);

    // console.debug(maskSizes.map(it => 2 ** it));
}

await main();

async function parseJsonFile(filename: string): Promise<[IPNetwork, Subnet[]]> {
    
    // const args = argv.toSpliced(0, 2);

    const config = await Bun.file(filename).json() as {
        mainNetwork: string,
        subnets: {
            [name: string]: number
        }
    };

    const { mainNetwork: networkStr, subnets: subnetMap } = config;

    // const [networkStr, ...subnetStrs] = args;

    // const subnets = subnetStrs.map(desc => Subnet.parse(desc));

    const subnets = Object.entries(subnetMap).map( ([name, size]) => new Subnet(name, size) )

    // const [networkStr, ...subnetStrs] = args;

    // console.debug(subnetStrs);

    if (networkStr === undefined) {
        throw new ArgumentError("No toplevel network specified");
    }

    if (subnets.length < 1)
        throw new ArgumentError("No subnetwork sizes specified");

    const network = IPNetwork.parse(networkStr);

    if (network === null)
        throw new ArgumentError("Invalid IPv4 address");

    return [network, subnets];
}
