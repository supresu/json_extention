const { extractAndFormat } = require('../src/formatter')

const samples = [
  'payload: "{\\"a\\":1,\\"b\\":[1,2,{\\"x\\":\\"y\\"}]}" end',
  "note: '{\\'a\\':1,\\'b\\':[1,2,3],}'",
  'raw: {"a":1,"b":[1,2,{"x":"y"}]} tail',
  'mixed: foo {"k": [1, {"m": 2, "n": 3}]} bar',
  'bad: {a:1,b:[1,2,3]}'
]

for (const s of samples) {
  const out = extractAndFormat(s)
  console.log('INPUT:')
  console.log(s)
  console.log('OUTPUT:')
  console.log(out)
  console.log('-----')
}
