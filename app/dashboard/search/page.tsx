"use client"

import { useState, useRef, useEffect } from "react"
import { Search, Upload, RotateCcw, Play, Camera, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [streamUrl, setStreamUrl] = useState<string | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [bufferProgress, setBufferProgress] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create a temporary local URL for the video thumbnail
      setVideoPreview(URL.createObjectURL(file));
    } else {
      setSelectedFile(null);
      setVideoPreview(null);
    }
  };

// Ensure this ref is defined inside your SearchPage component
const pollingInterval = useRef<NodeJS.Timeout | null>(null);

useEffect(() => {
  const syncStatus = async () => {
    try {
      const res = await fetch("http://localhost:8001/processing_status");
      const data = await res.json();

      if (data.status === "processing") {
        setIsProcessing(true);

        if (data.stream_ready) {
          setIsBuffering(false);
          setBufferProgress(100);
          
          if (!streamUrl) {
            setStreamUrl(`http://localhost:8001/video_feed?v=${Date.now()}`);
          }
            //setTimeout(() => setIsBuffering(false), 200);
        } else {
          setIsBuffering(true);
          setBufferProgress((prev) => (prev < 90 ? prev + 2 : prev));
        }
      } 
      else if (data.status === "idle") {
        // STOP THE LOOP IMMEDIATELY using the Ref
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current);
          pollingInterval.current = null;
        }

        if (isProcessing) {
          setBufferProgress(100);
          setIsBuffering(false);
          
          setTimeout(() => {
            setIsProcessing(false);
            setStreamUrl(null);
            setBufferProgress(0);
          }, 1000);
        }
      }
    } catch (e) {
      console.error("Sync error", e);
    }
  };

  // Only start the interval if we are processing OR if a file is ready to start
  if ((isProcessing || selectedFile) && !pollingInterval.current) {
    pollingInterval.current = setInterval(syncStatus, 1000);
  }

  // Cleanup on component unmount
  return () => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
      pollingInterval.current = null;
    }
  };
}, [isProcessing, streamUrl, selectedFile]);

  const handleSearch = async () => {
    try {
      setIsSearching(true);
      const res = await fetch(`http://localhost:8001/search_plate?query=${searchQuery}`);
      const data = await res.json();

      setSearchResults(data.map((item: any) => ({
        id: item.id,
        date: item.timestamp?.split(' ')[0] || "N/A",
        time: item.timestamp?.split(' ')[1] || "N/A",
        plate: item.plate_number,
        confidence: `${(item.confidence).toFixed(1)}%`
      })));
    } catch (e) { setSearchResults([]); }
    finally {
      setIsSearching(false); // Stop loading
    }
  };

  const handleStartDetection = async () => {
    if (!selectedFile) return;
    
    const formData = new FormData();
    formData.append("file", selectedFile);
    setIsProcessing(true);

  try {
    await fetch("http://localhost:8001/upload_video", { 
      method: "POST", 
      body: formData 
    });
  } catch (error) {
    console.error("Upload failed", error);
  }
  };

  return (
    <div className="h-full flex gap-5 p-4">
      {/* Search & Upload Controls */}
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
              <Button onClick={handleSearch} className="flex-1 bg-primary text-white">Find</Button>
              <Button onClick={() => {setSearchQuery(""); setSearchResults([])}} variant="outline">Clear</Button>
            </div>
        </Card>

        <Card className="rounded-2xl bg-card border-border/60 shadow-lg p-5 flex-1 flex flex-col">
            <h2 className="text-lg font-semibold mb-4">Video Analysis</h2>

            <Button 
                onClick={handleStartDetection} 
                disabled={isProcessing || !selectedFile}
                className="w-full bg-primary text-white mb-4"
            >
              {isProcessing ? <Loader2 className="mr-2 animate-spin" /> : <Play className="mr-2 w-4 h-4" />}
              {isProcessing ? "Processing in Background..." : "Start Detection"}
            </Button>

            <input type="file" hidden ref={fileInputRef} accept="video/*" onChange={handleFileChange} />
            {/* <div 
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className="flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer bg-secondary/30"
            >
              <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
              <p className="text-xs text-center px-2">{selectedFile ? selectedFile.name : "Select Video File"}</p>
            </div> */}

            {/* --- 2. NEW PRIORITY DISPLAY: Live Feed vs Thumbnail vs Empty --- */}
            {/* <div 
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className="relative flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer bg-secondary/30 overflow-hidden mb-4"
            >
              {isProcessing && streamUrl && !isBuffering ? (
                /* SHOW LIVE FEED WITH BOXES 
                <img src={streamUrl} alt="AI Feed" className="w-full h-full object-contain" />
              ) : selectedFile ? (
                /* SHOW THUMBNAIL PREVIEW 
                <div className="relative w-full h-full">
                  <video src={videoPreview || ""} className="w-full h-full object-cover opacity-40" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-xs font-medium text-center px-2">{selectedFile.name}</p>
                  </div>
                </div>
              ) : (
                /* SHOW UPLOAD ICON 
                <>
                  <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                  <p className="text-xs text-center px-2">Select Video File</p>
                </>
              )}
            </div> */}

            <div className="relative flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center bg-secondary/30 overflow-hidden mb-4">
            
            {/* LAYER 1: VIDEO (Always rendered if available to prevent lag) */}
            {isProcessing && streamUrl && (
              <img 
              src={streamUrl} 
              alt="AI Feed" 
              className="absolute inset-0 w-full h-full object-contain z-10"
              onLoad={() => setIsBuffering(false)} 
              />
            )}

            {/* LAYER 2: PROGRESS LOADER (Sits on top of video) */}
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

            {/* LAYER 3: PREVIEW/UPLOAD (Only visible when not processing) */}
            {!isProcessing && (
              selectedFile ? (
                <div className="relative w-full h-full z-0">
                  <video src={videoPreview || ""} className="w-full h-full object-cover opacity-60" />
                  <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white">
                    <span>{selectedFile.name}</span>
                  </div>
                </div>
              ) : (
                <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center cursor-pointer w-full h-full justify-center z-30">
                  <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                  <p className="text-xs text-center px-2">Click to select video</p>
                </div>
              )
            )}
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col">
        <h2 className="text-lg font-semibold mb-4">Detection Results</h2>
        <Card className="flex-1 rounded-2xl overflow-hidden border-border/60 bg-card shadow-lg flex flex-col">
          <div className="bg-[#1e3a5f] p-3 text-white font-medium flex">
            <span className="w-1/4">Date</span><span className="w-1/4">Time</span><span className="w-1/4">Plate</span><span className="w-1/4">Confidence</span><span className="flex-1 text-right pr-4">Evidence</span>
          </div>
          <div className="overflow-y-auto flex-1">
            {searchResults.map((r) => (
              <div key={r.id} className="flex items-center p-4 border-b border-border/40 hover:bg-secondary/20">
                <span className="w-1/4 text-sm">{r.date}</span>
                <span className="w-1/4 text-sm">{r.time}</span>
                <span className="w-1/4 font-bold text-primary">{r.plate}</span>
                <span className="w-1/4 text-sm">{r.confidence}</span>
                <div className="flex-1 text-right pr-2">
                  <button className="p-2 bg-red-500 text-white rounded-full"><Camera className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}


