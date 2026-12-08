// Extract locally: no PDF images are uploaded to the AI gateway.
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = pdfWorker
const hasText = text => (text.match(/[\p{L}\p{N}]/gu) || []).length >= 45

async function createOcrWorker() {
  const [{ createWorker }, { default: workerPath }, { simd }, { default: languageUrl }] = await Promise.all([
    import('tesseract.js'),
    import('tesseract.js/dist/worker.min.js?url'),
    import('wasm-feature-detect'),
    import('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url'),
  ])
  const langPath = new URL('.', new URL(languageUrl, window.location.href)).href
  const { default: corePath } = await (await simd()
    ? import('tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url')
    : import('tesseract.js-core/tesseract-core-lstm.wasm.js?url'))
  let timer, failed = false
  const workerPromise = new Promise((resolve, reject) => {
    timer = setTimeout(() => { failed = true; reject(new Error('OCR initialization timed out. Please retry or paste the document text.')) }, 60000)
    createWorker('eng', 1, {
      workerPath, corePath, langPath, workerBlobURL: false, cacheMethod: 'none',
      errorHandler: error => { failed = true; reject(new Error(String(error))) },
    }).then(worker => failed ? worker.terminate() : resolve(worker), reject)
  })
  try { return await workerPromise } finally { clearTimeout(timer) }
}

export async function extractPdfText(file, { maxPages = 8, maxChars = 24000, onProgress = () => {} } = {}) {
  let doc, ocr
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false })
  try {
    doc = await task.promise
    const count = Math.min(doc.numPages, maxPages)
    const pages = []
    let ocrPages = 0
    let skippedPages = 0
    for (let n = 1; n <= count; n++) {
      onProgress(`Reading page ${n} of ${count}…`)
      const page = await doc.getPage(n)
      const content = await page.getTextContent()
      let text = content.items.map(item => item.str ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim()
      if (!hasText(text)) {
        onProgress(`Recognizing scanned text on page ${n} of ${count}…`)
        ocr ||= await createOcrWorker()
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: Math.min(2.4, 2000 / Math.max(base.width, base.height)) })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        try {
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
          let timer
          const result = await Promise.race([
            ocr.recognize(canvas),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('OCR took too long on this page. Try a shorter PDF or paste its text.')), 120000) }),
          ]).finally(() => clearTimeout(timer))
          text = result.data.text.trim()
          ocrPages++
        } finally {
          canvas.width = canvas.height = 0
        }
      }
      if (hasText(text)) pages.push(`[Page ${n}]\n${text}`)
      else skippedPages++
      page.cleanup()
      if (pages.join('\n\n').length >= maxChars) break
    }
    const text = pages.join('\n\n').slice(0, maxChars)
    if (!hasText(text)) throw new Error('No readable text was found, even after OCR. Try a clearer English-language PDF or paste the document text below.')
    return { text, ocrPages, skippedPages, totalPages: doc.numPages }
  } catch (error) {
    if (error.name === 'PasswordException') throw new Error('This PDF is password-protected. Please unlock it first.')
    if (error.name === 'InvalidPDFException') throw new Error('This file could not be read as a valid PDF.')
    throw error instanceof Error ? error : new Error(String(error))
  } finally {
    if (ocr) await ocr.terminate()
    await task.destroy()
  }
}
