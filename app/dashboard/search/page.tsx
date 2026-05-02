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



  // 1. Polling: Check if backend is busy every 3 seconds

  useEffect(() => {

    const syncStatus = async () => {

      try {

        const res = await fetch("http://localhost:8000/processing_status");

        const data = await res.json();

        

        // If server says processing, show loader. 

        // If it was processing and now is idle, refresh the table.

        if (data.status === "processing") {

          setIsProcessing(true);

        } else if (isProcessing && data.status === "idle") {

          setIsProcessing(false);

          handleSearch(); // Auto-refresh when background job finishes

        }

      } catch (e) { console.error("Sync error", e); }

    };



    const interval = setInterval(syncStatus, 3000);

    syncStatus(); 

    return () => clearInterval(interval);

  }, [isProcessing]);



  const handleSearch = async () => {

    try {

      const res = await fetch(`http://localhost:8000/search_plate?query=${searchQuery}`);

      const data = await res.json();

      setResults(data.map((item: any) => ({

        id: item.id,

        date: item.timestamp?.split(' ')[0],

        time: item.timestamp?.split(' ')[1],

        plate: item.plate_number,

        confidence: `${(item.confidence * 100).toFixed(1)}%`

      })));

    } catch (e) { setResults([]); }

  };



  const handleStartDetection = async () => {

    if (!selectedFile) return;

    setIsProcessing(true);

    const formData = new FormData();

    formData.append("file", selectedFile);

    await fetch("http://localhost:8000/upload_video", { method: "POST", body: formData });

    // Note: We don't wait for the response to finish processing. 

    // The background task takes over, and our polling useEffect watches it.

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

              <Button onClick={() => {setSearchQuery(""); setResults([])}} variant="outline">Clear</Button>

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

            <input type="file" hidden ref={fileInputRef} accept="video/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />

            <div 

              onClick={() => !isProcessing && fileInputRef.current?.click()}

              className="flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer bg-secondary/30"

            >

              <Upload className="w-8 h-8 mb-2 text-muted-foreground" />

              <p className="text-xs text-center px-2">{selectedFile ? selectedFile.name : "Select Video File"}</p>

            </div>

        </Card>

      </div>



      {/* Results Table */}

      <div className="flex-1 flex flex-col">

        <h2 className="text-lg font-semibold mb-4">Detection Results</h2>

        <Card className="flex-1 rounded-2xl overflow-hidden border-border/60 bg-card shadow-lg">

          <div className="bg-[#1e3a5f] p-3 text-white font-medium flex">

            <span className="w-1/4">Date</span><span className="w-1/4">Time</span><span className="w-1/4">Plate</span><span className="flex-1 text-right pr-4">Evidence</span>

          </div>

          <div className="overflow-y-auto h-[500px]">

            {results.map((r) => (

              <div key={r.id} className="flex items-center p-4 border-b border-border/40 hover:bg-secondary/20">

                <span className="w-1/4 text-sm">{r.date}</span>

                <span className="w-1/4 text-sm">{r.time}</span>

                <span className="w-1/4 font-bold text-primary">{r.plate}</span>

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