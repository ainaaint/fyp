"use client"

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react"

type SearchResult = {
  id: number
  date: string
  time: string
  plate: string
  confidence: string
  imageUrl: string | null
}

type ProcessingContextType = {
  isProcessing: boolean
  isBuffering: boolean
  bufferProgress: number
  streamUrl: string | null
  searchResults: SearchResult[]
  justCompleted: boolean
  selectedFile: File | null
  videoPreview: string | null
  startProcessing: (runId: string) => void
  setSearchResults: (results: SearchResult[]) => void
  setStreamUrl: (url: string | null) => void
  setSelectedFile: (file: File | null) => void
  setVideoPreview: (url: string | null) => void
}

const ProcessingContext = createContext<ProcessingContextType | null>(null)

export function ProcessingProvider({ children }: { children: ReactNode }) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [bufferProgress, setBufferProgress] = useState(0)
  const [streamUrl, setStreamUrl] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [justCompleted, setJustCompleted] = useState(false)
  const [currentRunId, setCurrentRunId] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)

  const isProcessingRef = useRef(false)
  const currentRunIdRef = useRef<string | null>(null)

  useEffect(() => {
    isProcessingRef.current = isProcessing
  }, [isProcessing])

  useEffect(() => {
    currentRunIdRef.current = currentRunId
  }, [currentRunId])

  const startProcessing = (runId: string) => {
    setCurrentRunId(runId)
    setIsProcessing(true)
    setIsBuffering(true)
    setBufferProgress(0)
    setSearchResults([])
  }

  useEffect(() => {
    const syncStatus = async () => {
      try {
        const res = await fetch("http://localhost:8001/processing_status")
        const data = await res.json()

        if (data.status === "processing") {
          setIsProcessing(true)

          if (data.stream_ready) {
            setIsBuffering(false)
            setBufferProgress(100)
            setStreamUrl((prev) => prev || `http://localhost:8001/video_feed?v=${Date.now()}`)
          } else {
            setIsBuffering(true)
            setBufferProgress((prev) => (prev < 90 ? prev + 2 : prev))
          }
        } else if (data.status === "idle" && isProcessingRef.current) {
          setBufferProgress(100)
          setIsBuffering(false)

          setTimeout(() => {
            setIsProcessing(false)
            setStreamUrl(null)
            setBufferProgress(0)
            setJustCompleted(true)
            setTimeout(() => setJustCompleted(false), 3000)

            if (currentRunIdRef.current) {
              fetch(`http://localhost:8001/search_plate_by_run?run_id=${currentRunIdRef.current}`)
                .then((res) => res.json())
                .then((data) => {
                  setSearchResults(
                    data.map((item: any) => ({
                      id: item.id,
                      date: item.timestamp?.split(" ")[0] || "N/A",
                      time: item.timestamp?.split(" ")[1] || "N/A",
                      plate: item.plate_number,
                      confidence: `${Number(item.confidence).toFixed(1)}%`,
                      imageUrl: item.image_url || null,
                    }))
                  )
                })
                .catch((e) => console.error("Failed to fetch run results", e))
            }
          }, 1000)
        }
      } catch (e) {
        console.error("Sync error", e)
      }
    }

    const interval = setInterval(syncStatus, 1000)
    return () => clearInterval(interval)
  }, [])

 // Update the context value passed to the Provider:
return (
  <ProcessingContext.Provider
    value={{
      isProcessing,
      isBuffering,
      bufferProgress,
      streamUrl,
      searchResults,
      justCompleted,
      selectedFile,
      videoPreview,
      startProcessing,
      setSearchResults,
      setStreamUrl,
      setSelectedFile,
      setVideoPreview,
    }}
  >
    {children}
  </ProcessingContext.Provider>
)
}

export function useProcessing() {
  const ctx = useContext(ProcessingContext)
  if (!ctx) throw new Error("useProcessing must be used within ProcessingProvider")
  return ctx
}