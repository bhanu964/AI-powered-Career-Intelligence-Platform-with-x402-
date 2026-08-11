import { useCallback, useRef, useState } from 'react'
import { extractTextFromFile, SUPPORTED_RESUME_TYPES } from '../utils/resumeFile'

interface ResumeUploaderProps {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  sampleText?: string
  sampleLabel?: string
  rows?: number
  hint?: string
}

export default function ResumeUploader({
  value,
  onChange,
  label,
  placeholder,
  sampleText,
  sampleLabel = 'Load sample',
  rows = 10,
  hint,
}: ResumeUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [fileName, setFileName] = useState('')
  const [parsing, setParsing] = useState(false)
  const [fileError, setFileError] = useState('')

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return
      setParsing(true)
      setFileError('')
      try {
        const text = await extractTextFromFile(file)
        if (!text) {
          setFileError('Could not read text from that file — it may be a scanned image. Paste text manually instead.')
          return
        }
        onChange(text)
        setFileName(file.name)
      } catch (err) {
        setFileError(err instanceof Error ? err.message : 'Failed to read the file.')
      } finally {
        setParsing(false)
      }
    },
    [onChange],
  )

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="font-display font-semibold text-slate-200">{label}</label>
        <div className="flex items-center gap-2">
          {sampleText && (
            <button
              type="button"
              className="text-xs text-cyan-300 hover:text-cyan-200"
              onClick={() => {
                onChange(sampleText)
                setFileName('')
              }}
            >
              {sampleLabel}
            </button>
          )}
          {value && (
            <button
              type="button"
              className="text-xs text-slate-500 hover:text-rose-300"
              onClick={() => {
                onChange('')
                setFileName('')
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {!value && (
        <div
          className={`group relative rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer p-4 text-center ${
            dragOver
              ? 'border-indigo-400 bg-indigo-500/10'
              : 'border-white/10 hover:border-indigo-500/40 hover:bg-indigo-500/5'
          }`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={SUPPORTED_RESUME_TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <div className="text-2xl mb-1.5">{parsing ? '⏳' : '📄'}</div>
          <div className="text-sm font-medium text-slate-300">
            {parsing ? 'Extracting text…' : 'Upload resume'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Drop a PDF, DOCX or TXT here — or click to browse</div>
        </div>
      )}

      {value && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {fileName || 'Pasted text'}
          </span>
          <button type="button" className="text-cyan-300 hover:text-cyan-200" onClick={() => inputRef.current?.click()}>
            Replace file
          </button>
        </div>
      )}

      <textarea
        className="volt-textarea"
        placeholder={placeholder ?? 'Paste your resume here…'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
      />

      {fileError && <div className="text-xs text-rose-300">{fileError}</div>}
      {hint && <div className="text-xs text-slate-500">{hint}</div>}
    </div>
  )
}
