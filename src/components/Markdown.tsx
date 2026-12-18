import { Fragment, type ReactNode } from 'react'

/**
 * Minimal markdown renderer for tutor replies (bold, italic, inline code,
 * fenced code blocks, headings, bullet/numbered lists, horizontal rules).
 * It never uses dangerouslySetInnerHTML.
 */
export default function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let i = 0
  let key = 0

  const renderInline = (line: string): ReactNode[] => {
    const nodes: ReactNode[] = []
    // Split on `code`, **bold**, *italic*
    const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g
    let last = 0
    let match: RegExpExecArray | null
    let idx = 0
    while ((match = regex.exec(line)) !== null) {
      if (match.index > last) nodes.push(line.slice(last, match.index))
      const token = match[0]
      if (token.startsWith('`')) {
        nodes.push(<code key={`c${idx++}`}>{token.slice(1, -1)}</code>)
      } else if (token.startsWith('**')) {
        nodes.push(<strong key={`b${idx++}`}>{token.slice(2, -2)}</strong>)
      } else {
        nodes.push(<em key={`i${idx++}`}>{token.slice(1, -1)}</em>)
      }
      last = match.index + token.length
    }
    if (last < line.length) nodes.push(line.slice(last))
    return nodes
  }

  while (i < lines.length) {
    const line = lines[i]

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing fence
      blocks.push(
        <pre key={key++}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    if (/^\s*#{1,4}\s+/.test(line)) {
      blocks.push(<h4 key={key++}>{renderInline(line.replace(/^\s*#{1,4}\s+/, ''))}</h4>)
      i++
      continue
    }

    if (/^\s*([-*])\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*([-*])\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*])\s+/, ''))
        i++
      }
      blocks.push(
        <ul key={key++}>
          {items.map((it, n) => (
            <li key={n}>{renderInline(it)}</li>
          ))}
        </ul>,
      )
      continue
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''))
        i++
      }
      blocks.push(
        <ol key={key++}>
          {items.map((it, n) => (
            <li key={n}>{renderInline(it)}</li>
          ))}
        </ol>,
      )
      continue
    }

    if (/^\s*(---|\*\*\*)\s*$/.test(line)) {
      blocks.push(<hr key={key++} />)
      i++
      continue
    }

    if (line.trim() === '') {
      i++
      continue
    }

    // Paragraph: collect consecutive plain lines
    const para: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^\s*#{1,4}\s+/.test(lines[i]) &&
      !/^\s*([-*])\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^\s*(---|\*\*\*)\s*$/.test(lines[i])
    ) {
      para.push(lines[i])
      i++
    }
    blocks.push(
      <p key={key++}>
        {para.map((l, n) => (
          <Fragment key={n}>
            {n > 0 && <br />}
            {renderInline(l)}
          </Fragment>
        ))}
      </p>,
    )
  }

  return <div className="tutor-md text-[13.5px] leading-relaxed text-slate-700 sm:text-sm">{blocks}</div>
}
