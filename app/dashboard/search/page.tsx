"use client"

import { useState } from "react"
import { Search, Upload, RotateCcw, Play, Camera } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const searchResults = [
  { id: 1, date: "2026-01-17", time: "10:40:31", plate: "PLS4918", confidence: "77.0%" },
  { id: 2, date: "2026-01-17", time: "12:40:31", plate: "PLS4918", confidence: "97.0%" },
  { id: 3, date: "2026-01-18", time: "01:41:31", plate: "PLS4918", confidence: "87.0%" },
  { id: 4, date: "2026-01-19", time: "02:49:33", plate: "PLS4918", confidence: "63.0%" },
  { id: 5, date: "2026-01-20", time: "03:42:24", plate: "PLS4918", confidence: "77.0%" },
  { id: 6, date: "2026-01-21", time: "04:45:12", plate: "PLS4918", confidence: "90.0%" },
]

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<typeof searchResults>([])
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setResults(searchResults)
      setHasSearched(true)
    }
  }

  const handleClear = () => {
    setSearchQuery("")
    setResults([])
    setHasSearched(false)
  }

  return (
    <div className="h-full flex gap-5">
      {/* Left Column - Search & Live Feed */}
      <div className="w-[400px] flex-shrink-0 flex flex-col gap-5">
        {/* Search Vehicle Records */}
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <h2 className="text-lg font-semibold text-foreground mb-4">Search Vehicle Records</h2>
            <Input
              placeholder="Enter plate number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 bg-secondary border border-border/50 rounded-xl mb-4 text-foreground placeholder:text-muted-foreground"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <div className="flex gap-2">
              <Button
                onClick={handleSearch}
                className="flex-1 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-medium"
              >
                Find
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                className="h-10 px-6 rounded-xl border-border text-foreground hover:bg-secondary"
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Feed (Processed) */}
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex-1">
          <CardContent className="p-5 h-full flex flex-col">
            {/* <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Live Feed (Processed)</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset & Upload New
                </Button>
                <Button
                  size="sm"
                  className="h-8 px-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-medium"
                >
                  <Play className="w-3.5 h-3.5 mr-1.5" />
                  Start Detection
                </Button>
              </div>
            </div> */}
            
            {/* Upload Area */}

           {/* 1. Ensure the main header container is a column and spans full width */}
<div className="flex flex-col w-full gap-4 mb-6">
  
  {/* 2. Title stays on its own line */}
  <h2 className="text-lg font-semibold text-foreground">
    Live Feed (Processed)
  </h2>
  
  {/* 3. Buttons container: Uses flex-col to stack them and w-full to stay inside */}
  <div className="flex flex-row gap-2 w-full"> {/* Added w-full */}
  <Button
    variant="ghost"
    size="sm"
    className="flex-1 h-9 px-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg text-[10px] xl:text-xs"
  >
    <RotateCcw className="w-3 h-3 mr-1 flex-shrink-0" />
    <span className="truncate">Reset & Upload</span> {/* Truncate prevents text overflow */}
  </Button>

  <Button
    size="sm"
    className="flex-1 h-9 px-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-[10px] xl:text-xs font-medium"
  >
    <Play className="w-3 h-3 mr-1 flex-shrink-0" />
    <span className="truncate">Start Detection</span>
  </Button>
</div>
</div>

            <div className="flex-1 border-2 border-dashed border-border/60 rounded-xl flex flex-col items-center justify-center bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer min-h-[200px]">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-3">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">Click to upload traffic video</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Supported formats: MP4, AVI, MOV</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column - Detection Summary Table */}
      <div className="flex-1 flex flex-col min-w-0">
        <h2 className="text-lg font-semibold text-foreground mb-4">Detection Summary</h2>
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex-1 overflow-hidden">
          <div className="h-full flex flex-col">
            {/* Table Header */}
            <div className="bg-[#1e3a5f] rounded-t-xl">
              <Table>
                <TableHeader>
                  <TableRow className="border-none hover:bg-transparent">
                    <TableHead className="text-white font-semibold text-sm py-3 pl-5">Date</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-3">Time</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-3">Plate Number</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-3">Confidence</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-3 pr-5 text-right">Evidence</TableHead>
                  </TableRow>
                </TableHeader>
              </Table>
            </div>
            
            {/* Table Body - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              {hasSearched && results.length > 0 ? (
                <Table>
                  <TableBody>
                    {results.map((record) => (
                      <TableRow key={record.id} className="border-b border-border/40 hover:bg-secondary/50">
                        <TableCell className="text-foreground text-sm py-4 pl-5">{record.date}</TableCell>
                        <TableCell className="text-foreground text-sm py-4">{record.time}</TableCell>
                        <TableCell className="font-mono font-semibold text-foreground text-sm py-4">{record.plate}</TableCell>
                        <TableCell className="py-4">
                          <span className="text-success text-sm font-medium">{record.confidence}</span>
                        </TableCell>
                        <TableCell className="py-4 pr-5 text-right">
                          <button className="w-9 h-9 rounded-full bg-destructive hover:bg-destructive/90 flex items-center justify-center mx-auto transition-colors">
                            <Camera className="w-4 h-4 text-white" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center py-12">
                    <div className="w-14 h-14 bg-secondary rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Search className="w-7 h-7 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {hasSearched ? "No results found" : "Enter a plate number to search"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
