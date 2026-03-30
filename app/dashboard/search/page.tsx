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
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // --- NEW: Polling logic to check status even after switching pages ---
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch("http://localhost:8000/processing_status");
        const data = await res.json();
        
        if (data.status === "processing") {
          setIsProcessing(true);
        } else if (isProcessing && data.status === "idle") {
          // If it just finished, refresh results
          setIsProcessing(false);
          handleSearch();
        }
      } catch (e) { console.error("Status check failed", e); }
    };

    const interval = setInterval(checkStatus, 3000); // Check every 3 seconds
    checkStatus(); // Initial check
    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleSearch = async () => {
    const query = searchQuery.trim();
    try {
      const response = await fetch(`http://localhost:8000/search_plate?query=${query}`);
      const data = await response.json();
      const finalData = Array.isArray(data) ? data : [];
      setResults(finalData.map((item: any) => ({
        id: item.id,
        date: item.timestamp?.split(' ')[0] || "N/A",
        time: item.timestamp?.split(' ')[1] || "N/A",
        plate: item.plate_number,
        confidence: item.confidence ? `${(item.confidence * 100).toFixed(1)}%` : "N/A"
      })));
      setHasSearched(true);
    } catch (error) { setResults([]); }
  }

  const handleStartDetection = async () => {
    if (!selectedFile) return alert("Please upload a video!");
    setIsProcessing(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    try {
      await fetch("http://localhost:8000/upload_video", { method: "POST", body: formData });
      // We don't wait for completion here; the useEffect interval handles the rest
    } catch (error) { setIsProcessing(false); }
  }

  const handleClear = () => {
    setSearchQuery(""); setResults([]); setHasSearched(false); setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="h-full flex gap-5 p-4">
      <div className="w-[400px] flex-shrink-0 flex flex-col gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <h2 className="text-lg font-semibold text-foreground mb-4">Search Vehicle Records</h2>
            <Input
              placeholder="Enter plate number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 bg-secondary border border-border/50 rounded-xl mb-4 text-foreground"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <div className="flex gap-2">
              <Button onClick={handleSearch} className="flex-1 h-10 bg-primary rounded-xl text-white">Find</Button>
              <Button onClick={handleClear} variant="outline" className="h-10 px-6 rounded-xl">Clear</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex-1">
          <CardContent className="p-5 h-full flex flex-col">
            <h2 className="text-lg font-semibold text-foreground mb-4">Video Analysis</h2>
            <div className="flex flex-row gap-2 mb-4">
              <Button variant="ghost" size="sm" className="flex-1 h-9 rounded-lg text-xs" onClick={handleClear}>
                <RotateCcw className="w-3 h-3 mr-1" /> Reset
              </Button>
              <Button 
                size="sm" 
                className="flex-1 h-9 bg-primary rounded-lg text-xs text-white"
                onClick={handleStartDetection}
                disabled={isProcessing || !selectedFile}
              >
                {isProcessing ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Play className="w-3 h-3 mr-1" />}
                {isProcessing ? "Processing in background..." : "Start Detection"}
              </Button>
            </div>

            <input type="file" className="hidden" ref={fileInputRef} accept="video/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
            <div 
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer min-h-[200px] ${selectedFile ? 'border-primary bg-primary/5' : 'border-border/60 bg-secondary/30'}`}
            >
              <Upload className={`w-10 h-10 mb-3 ${selectedFile ? 'text-primary' : 'text-muted-foreground'}`} />
              <p className="text-sm font-medium px-4 text-center">{selectedFile ? selectedFile.name : "Upload video"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <h2 className="text-lg font-semibold text-foreground mb-4">Detection Summary</h2>
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex-1 overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="bg-[#1e3a5f]">
              <Table>
                <TableHeader>
                  <TableRow className="border-none">
                    <TableHead className="text-white py-3 pl-5">Date</TableHead>
                    <TableHead className="text-white py-3">Time</TableHead>
                    <TableHead className="text-white py-3">Plate Number</TableHead>
                    <TableHead className="text-white py-3">Confidence</TableHead>
                    <TableHead className="text-white py-3 pr-5 text-right">Evidence</TableHead>
                  </TableRow>
                </TableHeader>
              </Table>
            </div>
            <div className="flex-1 overflow-y-auto">
              {results.length > 0 ? (
                <Table>
                  <TableBody>
                    {results.map((record) => (
                      <TableRow key={record.id} className="border-b border-border/40 hover:bg-secondary/30">
                        <TableCell className="py-4 pl-5">{record.date}</TableCell>
                        <TableCell className="py-4">{record.time}</TableCell>
                        <TableCell className="font-mono font-bold py-4 text-primary">{record.plate}</TableCell>
                        <TableCell className="py-4">{record.confidence}</TableCell>
                        <TableCell className="py-4 pr-5 text-right">
                          <button className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600"><Camera className="w-4 h-4" /></button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-20">
                    <Search className="w-10 h-10 mb-2 opacity-20" />
                    <p>{isProcessing ? "Analyzing video... check back in a moment." : "No records found."}</p>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}