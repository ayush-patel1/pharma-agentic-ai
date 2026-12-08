// Render text directly rather than slicing a screenshot across pages.
import { jsPDF } from 'jspdf'
import normalFont from 'dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url'
import boldFont from 'dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url'

async function addFont(pdf, url, filename, style) {
  const response = await fetch(url)
  if (!response.ok) throw Error('PDF font could not be loaded.')
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  pdf.addFileToVFS(filename, btoa(binary))
  pdf.addFont(filename, 'DejaVu', style)
}

function getBlocks(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const blocks = []
  function inline(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent
    if (node.nodeType !== Node.ELEMENT_NODE) return ''
    if (node.tagName === 'BR') return '\n'
    if (['SCRIPT', 'STYLE', 'IMG', 'SVG'].includes(node.tagName)) return ''
    const content = Array.from(node.childNodes, inline).join('')
    if (node.tagName === 'A' && /^https?:\/\//i.test(node.getAttribute('href') || '')) return `${content} (${node.getAttribute('href')})`
    return content
  }
  function walk(node, listIndex) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent.trim()) blocks.push({ tag: 'P', text: node.textContent.trim() })
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE || ['SCRIPT', 'STYLE', 'IMG', 'SVG'].includes(node.tagName)) return
    const tag = node.tagName
    if (['H1','H2','H3','H4','H5','H6','P','LI','BLOCKQUOTE','SUMMARY','PRE','TR'].includes(tag)) {
      let text = tag === 'TR' ? Array.from(node.children, child => inline(child)).join(' | ') : inline(node)
      text = text.replace(/\r/g, '').replace(/[\t ]+/g, ' ').trim()
      if (tag === 'LI') text = (listIndex == null ? '• ' : `${listIndex}. `) + text
      if (text) blocks.push({ tag, text })
    } else if (tag === 'OL' || tag === 'UL') {
      Array.from(node.children).forEach((child, index) => walk(child, tag === 'OL' ? index + 1 : null))
    } else Array.from(node.childNodes).forEach(child => walk(child))
  }
  walk(doc.body)
  return blocks
}

export async function buildReportPdf(html) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true, putOnlyUsedFonts: true })
  await Promise.all([addFont(pdf, normalFont, 'DejaVuSans.ttf', 'normal'), addFont(pdf, boldFont, 'DejaVuSans-Bold.ttf', 'bold')])
  const width = pdf.internal.pageSize.getWidth()
  const height = pdf.internal.pageSize.getHeight()
  const margin = 17, top = 24, bottom = height - 20
  let y = top
  const pageHeader = () => {
    pdf.setFont('DejaVu', 'bold').setFontSize(9).setTextColor('#276553')
    pdf.text('NEUROREPURPOSE AI  /  RESEARCH MONOGRAPH', margin, 11)
    pdf.setDrawColor('#b5cfc4').setLineWidth(.3).line(margin, 15, width - margin, 15)
  }
  const nextPage = () => { pdf.addPage(); pageHeader(); y = top }
  pageHeader()
  for (const { tag, text } of getBlocks(html)) {
    const heading = /^H[1-6]$/.test(tag) || tag === 'SUMMARY'
    const size = tag === 'H1' ? 20 : tag === 'H2' ? 15 : heading ? 12 : 10
    const lineHeight = size * .352778 * 1.5
    const gap = heading ? 3.6 : 2.6
    const indent = ['LI', 'BLOCKQUOTE'].includes(tag) ? 4 : 0
    pdf.setFont('DejaVu', heading ? 'bold' : 'normal').setFontSize(size)
    const lines = pdf.splitTextToSize(text, width - 2 * margin - indent)
    const minimum = heading ? Math.min(lines.length, 3) * lineHeight + 7 : Math.min(lines.length, 2) * lineHeight
    if (y + minimum > bottom) nextPage()
    const paint = () => pdf.setFont('DejaVu', heading ? 'bold' : 'normal').setFontSize(size).setTextColor(heading ? '#164e43' : '#263942')
    paint()
    for (const line of lines) {
      if (y + lineHeight > bottom) { nextPage(); paint() }
      pdf.text(line, margin + indent, y, { baseline: 'top' })
      y += lineHeight
    }
    y += gap
  }
  const total = pdf.getNumberOfPages()
  for (let page = 1; page <= total; page++) {
    pdf.setPage(page)
    pdf.setDrawColor('#b5cfc4').line(margin, height - 15, width - margin, height - 15)
    pdf.setFont('DejaVu', 'normal').setFontSize(8).setTextColor('#48675d')
    pdf.text('Exploratory research • Not clinical advice', margin, height - 9)
    pdf.text(`${page} / ${total}`, width - margin, height - 9, { align: 'right' })
  }
  return pdf
}

export async function downloadReportPdf(html, filename) {
  const pdf = await buildReportPdf(html)
  pdf.save(filename.replace(/[\\/:*?"<>|]/g, '_'))
}
