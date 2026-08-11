import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import * as mammoth from 'mammoth/mammoth.browser'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export const SUPPORTED_RESUME_TYPES = ['.txt', '.md', '.pdf', '.docx']

async function extractPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const doc = await pdfjs.getDocument({ data: arrayBuffer }).promise
  const parts: string[] = []
  const maxPages = Math.min(doc.numPages, 20)
  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    const text = content.items
      .map((item) => ('str' in item ? (item as { str: string }).str : ''))
      .join(' ')
    parts.push(text)
  }
  return parts.join('\n\n')
}

async function extractDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

/** Reads a resume file (.txt / .md / .pdf / .docx) into plain text. */
export async function extractTextFromFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'txt' || ext === 'md') {
    return (await file.text()).trim()
  }
  if (ext === 'pdf') return (await extractPdf(file)).trim()
  if (ext === 'docx') return (await extractDocx(file)).trim()
  throw new Error(`Unsupported file "${file.name}". Use .txt, .pdf or .docx.`)
}
