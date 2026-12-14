import Dictionary from "../src/Dictionary";

const dict = new Dictionary();

console.log(JSON.stringify(dict, null, 2));

dict.set('lego', '67');

console.log(JSON.stringify(dict, null, 2));

dict.set('oleg', '76');

console.log(JSON.stringify(dict, null, 2));

dict.set('gelo', '8');

console.log(JSON.stringify(dict, null, 2));

dict.set('endofunctor', 'idk')

console.log(JSON.stringify(dict, null, 2));

console.log( dict.get('lego'), dict.get('oleg'), dict.get('gelo'), dict.get('endofunctor'), dict.get('AAA') )

console.log( dict.remove('oleg') );
console.log(JSON.stringify(dict, null, 2));

console.log( dict.remove('gelo') );
console.log(JSON.stringify(dict, null, 2));

console.log( dict.remove('lego') );
console.log(JSON.stringify(dict, null, 2));

console.log( dict.remove('endofunctor') );
console.log(JSON.stringify(dict, null, 2));
