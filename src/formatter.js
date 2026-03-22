const JSON5 = require('json5')

function decodeStringLiteral(raw) {
  if (!raw || raw.length < 2) return null
  const q = raw[0]
  if ((q !== '"' && q !== "'") || raw[raw.length - 1] !== q) return null
  const inner = raw.slice(1, -1)
  if (q === '"') {
    try {
      return JSON.parse(`"${inner.replace(/\\(?!u[0-9a-fA-F]{4})/g, '\\\\')}"`)
    } catch {
      try {
        return inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      } catch {
        return inner
      }
    }
  } else {
    try {
      const escaped = inner.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      return JSON.parse(`"${escaped}"`)
    } catch {
      try {
        return inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\')
      } catch {
        return inner
      }
    }
  }
}

function findRawJsonSegments(text) {
  const results = []
  const len = text.length
  let i = 0
  while (i < len) {
    const c = text[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      let escaped = false
      while (j < len) {
        const ch = text[j]
        if (!escaped && ch === c) break
        if (!escaped && ch === '\\') {
          escaped = true
        } else {
          escaped = false
        }
        j++
      }
      const raw = text.slice(i, Math.min(j + 1, len))
      const decoded = decodeStringLiteral(raw)
      if (decoded && /[{[]/.test(decoded)) {
        const innerSegments = findBraceSegments(decoded)
        for (const seg of innerSegments) {
          results.push({
            start: i,
            end: Math.min(j + 1, len),
            raw: seg.text,
            container: raw
          })
        }
      }
      i = Math.max(j + 1, i + 1)
      continue
    }
    if (c === '{' || c === '[') {
      const seg = matchBalanced(text, i)
      if (seg) {
        results.push({ start: seg.start, end: seg.end, raw: seg.text, container: null })
        i = seg.end
        continue
      }
    }
    i++
  }
  return results
}

function matchBalanced(text, start) {
  const open = text[start]
  const close = open === '{' ? '}' : ']'
  let depth = 0
  let i = start
  let inStr = false
  let strQ = null
  let esc = false
  while (i < text.length) {
    const ch = text[i]
    if (inStr) {
      if (!esc && ch === strQ) {
        inStr = false
        strQ = null
      } else if (!esc && ch === '\\') {
        esc = true
      } else {
        esc = false
      }
    } else {
      if (ch === '"' || ch === "'") {
        inStr = true
        strQ = ch
        esc = false
      } else if (ch === open) {
        depth++
      } else if (ch === close) {
        depth--
        if (depth === 0) {
          const end = i + 1
          return { start, end, text: text.slice(start, end) }
        }
      }
    }
    i++
  }
  return null
}

function findBraceSegments(text) {
  const segs = []
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (c === '{' || c === '[') {
      const seg = matchBalanced(text, i)
      if (seg) {
        segs.push(seg)
        i = seg.end
        continue
      }
    }
    i++
  }
  return segs.map(s => ({ start: s.start, end: s.end, text: text.slice(s.start, s.end) }))
}

function prettyBracketFormat(src) {
  let out = ''
  let indent = 0
  const pad = () => '  '.repeat(indent)
  let inStr = false
  let strQ = null
  let esc = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inStr) {
      out += ch
      if (!esc && ch === strQ) {
        inStr = false
        strQ = null
      } else if (!esc && ch === '\\') {
        esc = true
      } else {
        esc = false
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = true
      strQ = ch
      esc = false
      out += ch
      continue
    }
    if (ch === '{' || ch === '[') {
      out += ch + '\n'
      indent++
      out += pad()
      continue
    }
    if (ch === '}' || ch === ']') {
      out += '\n'
      indent = Math.max(0, indent - 1)
      out += pad() + ch
      continue
    }
    if (ch === ',') {
      out += ch + '\n' + pad()
      continue
    }
    if (ch === ':') {
      out += ch + ' '
      continue
    }
    out += ch
  }
  return out
}

function formatCandidate(text) {
  try {
    const v = JSON.parse(text)
    return JSON.stringify(v, null, 2)
  } catch {
    try {
      const v = JSON5.parse(text)
      return JSON.stringify(v, null, 2)
    } catch {
      return prettyBracketFormat(text)
    }
  }
}

function extractAndFormat(text) {
  const segs = findRawJsonSegments(text)
  if (segs.length === 0) return ''
  const blocks = []
  for (const s of segs) {
    const formatted = formatCandidate(s.raw)
    blocks.push(formatted)
  }
  return blocks.join('\n\n---\n\n')
}

module.exports = {
  extractAndFormat,
  formatCandidate,
  decodeStringLiteral
}
