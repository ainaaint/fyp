// "use client"

// import { useState, useRef, useEffect } from "react"
// import { Search, Upload, RotateCcw, Play, Camera, Loader2 } from "lucide-react"
// import { Card, CardContent } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// export default function SearchPage() {
//   const [searchQuery, setSearchQuery] = useState("")
//   const [results, setResults] = useState<any[]>([])
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [selectedFile, setSelectedFile] = useState<File | null>(null)
//   const fileInputRef = useRef<HTMLInputElement>(null)
//   const [streamUrl, setStreamUrl] = useState<string | null>(null)
//   const [videoPreview, setVideoPreview] = useState<string | null>(null);
//   const [isSearching, setIsSearching] = useState(false);
//   const [searchResults, setSearchResults] = useState<any[]>([]);
//   const [bufferProgress, setBufferProgress] = useState(0);
//   const [isBuffering, setIsBuffering] = useState(false);
//   const [currentRunId, setCurrentRunId] = useState<string | null>(null)
//   const isProcessingRef = useRef(false)
//   const currentRunIdRef = useRef<string | null>(null)
//   const [justCompleted, setJustCompleted] = useState(false)
//   const [selectedImage, setSelectedImage] = useState<string | null>(null);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       setSelectedFile(file);
//       // Create a temporary local URL for the video thumbnail
//       setVideoPreview(URL.createObjectURL(file));
//     } else {
//       setSelectedFile(null);
//       setVideoPreview(null);
//     }
//   };

// // TO:
// const fetchResults = async (query: string = "") => {
//   try {
//     setIsSearching(true);
//     const res = await fetch(`http://localhost:8001/search_plate?query=${query}`);
//     const data = await res.json();

//     setSearchResults(data.map((item: any) => ({
//       id: item.id,
//       date: item.timestamp?.split(' ')[0] || "N/A",
//       time: item.timestamp?.split(' ')[1] || "N/A",
//       plate: item.plate_number,
//       confidence: `${(item.confidence).toFixed(1)}%`,
//       imageUrl: item.image_url || null
//     })));
//   } catch (e) { setSearchResults([]); }
//   finally {
//     setIsSearching(false);
//   }
// };

//   const handleSearch = () => fetchResults(searchQuery);

//   useEffect(() => {
//     isProcessingRef.current = isProcessing
//   }, [isProcessing])

//   useEffect(() => {
//   currentRunIdRef.current = currentRunId
// }, [currentRunId])

//   useEffect(() => {
//     const syncStatus = async () => {
//       try {
//         const res = await fetch("http://localhost:8001/processing_status")
//         const data = await res.json()

//         if (data.status === "processing") {
//           setIsProcessing(true)

//           if (data.stream_ready) {
//             setIsBuffering(false)
//             setBufferProgress(100)
//             setStreamUrl((prev) => prev || `http://localhost:8001/video_feed?v=${Date.now()}`)
//           } else {
//             setIsBuffering(true)
//             setBufferProgress((prev) => (prev < 90 ? prev + 2 : prev))
//           }
//         } else if (data.status === "idle" && isProcessingRef.current) {
//           setBufferProgress(100)
//           setIsBuffering(false)

//           // TO:
// // TO:
// setTimeout(() => {
//   setIsProcessing(false)
//   setStreamUrl(null)
//   setBufferProgress(0)
//   setJustCompleted(true)
//   setTimeout(() => setJustCompleted(false), 3000)
//   if (currentRunIdRef.current) {
//     fetch(`http://localhost:8001/search_plate_by_run?run_id=${currentRunIdRef.current}`)
//       .then(res => res.json())
//       .then(data => {
//         setSearchResults(data.map((item: any) => ({
//           id: item.id,
//           date: item.timestamp?.split(' ')[0] || "N/A",
//           time: item.timestamp?.split(' ')[1] || "N/A",
//           plate: item.plate_number,
//           confidence: `${(item.confidence).toFixed(1)}%`,
//           imageUrl: item.image_url || null
//         })))
//       })
//       .catch(e => console.error("Failed to fetch run results", e))
//   }
// }, 1000)
//         }
//       } catch (e) {
//         console.error("Sync error", e)
//       }
//     }

//     const interval = setInterval(syncStatus, 1000)
//     return () => clearInterval(interval)
//   }, [])

//  // TO:
// const handleStartDetection = async () => {
//   if (!selectedFile) return;
  
//   const formData = new FormData();
//   formData.append("file", selectedFile);
//   setIsProcessing(true);
//   setIsBuffering(true);
//   setBufferProgress(0);
//   setSearchResults([]);
//   // TO:
// try {
//   const res = await fetch("http://localhost:8001/upload_video", { 
//     method: "POST", 
//     body: formData 
//   });
//   if (!res.ok) {
//     const err = await res.json();
//     alert(err.detail || "Upload failed");
//     setIsProcessing(false);
//     setIsBuffering(false);
//   } else {
//     const data = await res.json();
//     setCurrentRunId(data.run_id);
//   }
// } catch (error) {
//   console.error("Upload failed", error);
//   setIsProcessing(false);
//   setIsBuffering(false);
// }
//   };
//   return (
//     <div className="h-full flex gap-5 p-4">
//       {/* Search & Upload Controls */}
//       <div className="w-[400px] flex flex-col gap-5">
//         <Card className="rounded-2xl bg-card border-border/60 shadow-lg p-5">
//             <h2 className="text-lg font-semibold mb-4">Search Records</h2>
//             <Input 
//               placeholder="Search plate..." 
//               value={searchQuery} 
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="mb-4 h-11 bg-secondary"
//               onKeyDown={(e) => e.key === "Enter" && handleSearch()}
//             />
//             <div className="flex gap-2">
//               <Button onClick={handleSearch} className="flex-1 bg-primary text-primary-foreground">Find</Button>
//               <Button onClick={() => {setSearchQuery(""); setSearchResults([])}} variant="outline">Clear</Button>
//             </div>
//         </Card>

//         <Card className="rounded-2xl bg-card border-border/60 shadow-lg p-5 flex-1 flex flex-col">
//             <h2 className="text-lg font-semibold mb-4">Video Analysis</h2>

// <div className="flex gap-2 mb-4 flex-shrink-0">
// <Button 
//     onClick={handleStartDetection} 
//     disabled={isProcessing || !selectedFile}
//     className={`flex-1 h-10 ${justCompleted ? "bg-green-600 hover:bg-green-600 text-white" : "bg-primary text-primary-foreground"}`}
// >
//   {isProcessing ? (
//     <><Loader2 className="mr-2 animate-spin" /> Processing...</>
//   ) : justCompleted ? (
//     <>✓ Detection Complete</>
//   ) : (
//     <><Play className="mr-2 w-4 h-4" /> Start Detection</>
//   )}
// </Button>
//   <Button
//     onClick={() => fileInputRef.current?.click()}
//     disabled={isProcessing}
//     variant="outline"
//     className="flex-shrink-0 h-10"
//   >
//     <Upload className="w-4 h-4 mr-2" />
//     Upload New
//   </Button>
// </div>
          


//             <input type="file" hidden ref={fileInputRef} accept="video/*" onChange={handleFileChange} />

//             <div className="relative flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center bg-secondary/30 overflow-hidden mb-4">
            
//             {/* LAYER 1: VIDEO (Always rendered if available to prevent lag) */}
//             {isProcessing && streamUrl && (
//               <img 
//               src={streamUrl} 
//               alt="AI Feed" 
//               className="absolute inset-0 w-full h-full object-contain z-10"
//               onLoad={() => setIsBuffering(false)} 
//               />
//             )}

//             {/* LAYER 2: PROGRESS LOADER (Sits on top of video) */}
//             {isProcessing && isBuffering && (
//               <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 z-20 px-10 gap-4">
//                 <div className="flex justify-between w-full text-xs font-medium">
//                   <span>Initializing YOLO Engine...</span>
//                   <span>{Math.round(bufferProgress)}%</span>
//                 </div>
//                 <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
//                   <div 
//                     className="bg-primary h-full transition-all duration-300"
//                     style={{ width: `${bufferProgress}%` }}
//                   />
//                 </div>
//               </div>
//             )}

//             {/* LAYER 3: PREVIEW/UPLOAD (Only visible when not processing) */}
//             {!isProcessing && (
//               selectedFile ? (
//                 <div className="relative w-full h-full z-0">
//                   <video src={videoPreview || ""} className="w-full h-full object-cover opacity-60" />
//                   <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white">
//                     <span>{selectedFile.name}</span>
//                   </div>
//                 </div>
//               ) : (
//                 <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center cursor-pointer w-full h-full justify-center z-30">
//                   <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
//                   <p className="text-xs text-center px-2">Click to select video</p>
//                 </div>
//               )
//             )}
//           </div>
//         </Card>
//       </div>

//       <div className="flex-1 flex flex-col">
//         <h2 className="text-lg font-semibold mb-4">Detection Results</h2>
//         <Card className="flex-1 rounded-2xl overflow-hidden border-border/60 bg-card shadow-lg flex flex-col">
//           <div className="bg-primary/20 border-b border-border p-3 text-foreground font-medium flex">
//             <span className="w-1/4">Date</span><span className="w-1/4">Time</span><span className="w-1/4">Plate</span><span className="w-1/4">Confidence</span><span className="flex-1 text-right pr-4">Evidence</span>
//           </div>
//           <div className="overflow-y-auto flex-1">
//             {searchResults.map((r) => (
//               <div key={r.id} className="flex items-center p-4 border-b border-border/40 hover:bg-secondary/20">
//                 <span className="w-1/4 text-sm">{r.date}</span>
//                 <span className="w-1/4 text-sm">{r.time}</span>
//                 <span className="w-1/4 font-bold text-primary">{r.plate}</span>
//                 <span className="w-1/4 text-sm">{r.confidence}</span>
//                 <div className="flex-1 text-right pr-2">
                  
// <button 
//   onClick={() => setSelectedImage(r.imageUrl)}
//   disabled={!r.imageUrl}
//   className="p-2 bg-red-500 text-white rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
// >
//   <Camera className="w-4 h-4" />
// </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </Card>
//       </div>
//       {selectedImage && (
//   <div 
//     className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
//     onClick={() => setSelectedImage(null)}
//   >
//     <div className="relative max-w-3xl max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
//       <img 
//         src={selectedImage} 
//         alt="Detected vehicle evidence" 
//         className="max-w-full max-h-[85vh] rounded-lg object-contain"
//       />
//       <button
//         onClick={() => setSelectedImage(null)}
//         className="absolute -top-3 -right-3 bg-white text-black rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-lg"
//       >
//         ✕
//       </button>
//     </div>
//   </div>
// )}
//     </div>
//   )

// }

"use client"

import { useState, useRef } from "react"
import { Search, Upload, RotateCcw, Play, Camera, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useProcessing } from "@/context/ProcessingContext"

export default function SearchPage() {
  // const {
  //   isProcessing,
  //   isBuffering,
  //   bufferProgress,
  //   streamUrl,
  //   searchResults,
  //   justCompleted,
  //   startProcessing,
  //   setSearchResults,
  //   setStreamUrl,
  // } = useProcessing()

  // const [searchQuery, setSearchQuery] = useState("")
  // const [selectedFile, setSelectedFile] = useState<File | null>(null)
  // const fileInputRef = useRef<HTMLInputElement>(null)
  // const [videoPreview, setVideoPreview] = useState<string | null>(null)
  // const [isSearching, setIsSearching] = useState(false)
  // const [selectedImage, setSelectedImage] = useState<string | null>(null)

  // TO:
const {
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
} = useProcessing()

const [searchQuery, setSearchQuery] = useState("")
const fileInputRef = useRef<HTMLInputElement>(null)
const [isSearching, setIsSearching] = useState(false)
const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setVideoPreview(URL.createObjectURL(file))
    } else {
      setSelectedFile(null)
      setVideoPreview(null)
    }
  }

  const fetchResults = async (query: string = "") => {
    try {
      setIsSearching(true)
      const res = await fetch(`http://localhost:8001/search_plate?query=${query}`)
      const data = await res.json()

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
    } catch (e) {
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearch = () => fetchResults(searchQuery)

  const handleStartDetection = async () => {
    if (!selectedFile) return

    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const res = await fetch("http://localhost:8001/upload_video", {
        method: "POST",
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json()
        alert(err.detail || "Upload failed")
      } else {
        const data = await res.json()
        startProcessing(data.run_id)
      }
    } catch (error) {
      console.error("Upload failed", error)
    }
  }

  return (
    <div className="h-full flex gap-5 p-4">
      <div className="w-[400px] flex flex-col gap-5">
        <Card className="rounded-2xl bg-card border-border/60 shadow-lg p-5">
          <h2 className="text-lg font-semibold mb-4">Search Records</h2>
          <Input
            placeholder="Search plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mb-4 h-11 bg-secondary"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <div className="flex gap-2">
            <Button onClick={handleSearch} className="flex-1 bg-primary text-primary-foreground">
              Find
            </Button>
            <Button
              onClick={() => {
                setSearchQuery("")
                setSearchResults([])
              }}
              variant="outline"
            >
              Clear
            </Button>
          </div>
        </Card>

        <Card className="rounded-2xl bg-card border-border/60 shadow-lg p-5 flex-1 flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Video Analysis</h2>

          <div className="flex gap-2 mb-4 flex-shrink-0">
            <Button
              onClick={handleStartDetection}
              disabled={isProcessing || !selectedFile}
              className={`flex-1 h-10 ${
                justCompleted ? "bg-green-600 hover:bg-green-600 text-white" : "bg-primary text-primary-foreground"
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 animate-spin" /> Processing...
                </>
              ) : justCompleted ? (
                <>✓ Detection Complete</>
              ) : (
                <>
                  <Play className="mr-2 w-4 h-4" /> Start Detection
                </>
              )}
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              variant="outline"
              className="flex-shrink-0 h-10"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload New
            </Button>
          </div>

          <input type="file" hidden ref={fileInputRef} accept="video/*" onChange={handleFileChange} />

          <div className="relative flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center bg-secondary/30 overflow-hidden mb-4">
            {isProcessing && streamUrl && (
              <img
                src={streamUrl}
                alt="AI Feed"
                className="absolute inset-0 w-full h-full object-contain z-10"
              />
            )}

            {isProcessing && isBuffering && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 z-20 px-10 gap-4">
                <div className="flex justify-between w-full text-xs font-medium">
                  <span>Initializing YOLO Engine...</span>
                  <span>{Math.round(bufferProgress)}%</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300"
                    style={{ width: `${bufferProgress}%` }}
                  />
                </div>
              </div>
            )}

            {!isProcessing &&
              (selectedFile ? (
                <div className="relative w-full h-full z-0">
                  <video src={videoPreview || ""} className="w-full h-full object-cover opacity-60" />
                  <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white">
                    <span>{selectedFile.name}</span>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center cursor-pointer w-full h-full justify-center z-30"
                >
                  <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                  <p className="text-xs text-center px-2">Click to select video</p>
                </div>
              ))}
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col">
        <h2 className="text-lg font-semibold mb-4">Detection Results</h2>
        <Card className="flex-1 rounded-2xl overflow-hidden border-border/60 bg-card shadow-lg flex flex-col">
          <div className="bg-primary/20 border-b border-border p-3 text-foreground font-medium flex">
            <span className="w-1/4">Date</span>
            <span className="w-1/4">Time</span>
            <span className="w-1/4">Plate</span>
            <span className="w-1/4">Confidence</span>
            <span className="flex-1 text-right pr-4">Evidence</span>
          </div>
          <div className="overflow-y-auto flex-1">
            {searchResults.map((r) => (
              <div key={r.id} className="flex items-center p-4 border-b border-border/40 hover:bg-secondary/20">
                <span className="w-1/4 text-sm">{r.date}</span>
                <span className="w-1/4 text-sm">{r.time}</span>
                <span className="w-1/4 font-bold text-primary">{r.plate}</span>
                <span className="w-1/4 text-sm">{r.confidence}</span>
                <div className="flex-1 text-right pr-2">
                  <button
                    onClick={() => setSelectedImage(r.imageUrl)}
                    disabled={!r.imageUrl}
                    className="p-2 bg-red-500 text-white rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage}
              alt="Detected vehicle evidence"
              className="max-w-full max-h-[85vh] rounded-lg object-contain"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-3 -right-3 bg-white text-black rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-lg"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
