"use client"

import Image from "next/image"

// Sample detection data with vehicle thumbnails
const detections = [
  {
    id: 1,
    plateNumber: "PLS 4918",
    category: "Car",
    speed: 58,
    confidence: 96,
    timestamp: "22:35:01",
    timeAgo: "Just Now",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
  {
    id: 2,
    plateNumber: "KCJ 2094",
    category: "Truck",
    speed: 45,
    confidence: 92,
    timestamp: "22:33:15",
    timeAgo: "2 mins ago",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
  {
    id: 3,
    plateNumber: "WNG 8930",
    category: "Car",
    speed: 62,
    confidence: 94,
    timestamp: "22:33:01",
    timeAgo: "2 mins ago",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
  {
    id: 4,
    plateNumber: "JTE 5031",
    category: "Motorcycle",
    speed: 78,
    confidence: 89,
    timestamp: "22:32:44",
    timeAgo: "3 mins ago",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
  {
    id: 5,
    plateNumber: "RAJ 6622",
    category: "Bus",
    speed: 38,
    confidence: 97,
    timestamp: "22:32:10",
    timeAgo: "3 mins ago",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
  {
    id: 6,
    plateNumber: "ABC 1234",
    category: "Car",
    speed: 55,
    confidence: 91,
    timestamp: "22:30:22",
    timeAgo: "5 mins ago",
    thumbnail: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%281482%29-V6zAH8usme6DvyF9M3pGSW0MHd1GRU.png",
  },
]

const categoryColors: Record<string, { bg: string; text: string }> = {
  Car: { bg: "bg-blue-500/20", text: "text-blue-400" },
  Truck: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  Motorcycle: { bg: "bg-amber-500/20", text: "text-amber-400" },
  Bus: { bg: "bg-purple-500/20", text: "text-purple-400" },
}

export default function RecentDetections() {
  return (
    <div className="w-full">
      <div className="space-y-3">
        {detections.map((detection) => (
          <DetectionCard key={detection.id} detection={detection} />
        ))}
      </div>
    </div>
  )
}

function DetectionCard({
  detection,
}: {
  detection: (typeof detections)[0]
}) {
  const categoryStyle = categoryColors[detection.category] || categoryColors.Car

  return (
    /* Changed bg-[#111111] to bg-secondary/40 to match your dashboard's style */
    <div className="flex items-center gap-4 p-3 bg-secondary/40 border border-border/40 rounded-xl hover:bg-secondary/60 transition-colors">
      {/* Thumbnail */}
      <div className="relative w-20 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
        <Image
          src={detection.thumbnail}
          alt={`Vehicle ${detection.plateNumber}`}
          fill
          className="object-cover"
        />
      </div>

      {/* Center: Plate Number, Category Badge, Speed */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base font-bold text-foreground tracking-wide">
            {detection.plateNumber}
          </span>
          <span
            className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-md ${categoryStyle.bg} ${categoryStyle.text}`}
          >
            {detection.category}
          </span>
          <div className="flex items-center gap-1 ml-1">
            <svg
              className="w-3.5 h-3.5 text-cyan-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-cyan-400 font-bold text-xs">
              {detection.speed} km/h
            </span>
          </div>
        </div>
        <p className="text-muted-foreground text-xs mt-0.5">{detection.timeAgo}</p>
      </div>

      {/* Right: Confidence & Timestamp */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span className="text-green-400 font-bold text-xs">
            {detection.confidence}%
          </span>
        </div>
        <span className="text-muted-foreground/60 text-[10px] font-mono">
          {detection.timestamp}
        </span>
      </div>
    </div>
  )
}
