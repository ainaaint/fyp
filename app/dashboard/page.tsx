// "use client"

// import React, { useState } from "react"
// import { Car, CreditCard, Zap, LayoutDashboard } from "lucide-react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// export default function DashboardPage() {
//   return (
//     /* MAIN WRAPPER: 2 Columns, 100% Screen Height */
//     <div className="h-[calc(100vh-120px)] w-full grid grid-cols-12 gap-6 p-6 bg-[#09090b] overflow-hidden">
      
//       {/* LEFT SIDE (Cols 1-7): Priority Data */}
//       <div className="col-span-6 grid grid-rows-[300px_1fr] gap-4 min-h-0">
        
//         {/* BLOCK 1: THE 4 CARDS (Top Left) - PRETTY FIX APPLIED */}
//         <div className="grid grid-cols-2 gap-3">
//           {[
//             { label: "Total Vehicles", val: "1,254", icon: Car, color: "text-blue-400", bg: "bg-blue-400/10" },
//             { label: "Plates Identified", val: "942", icon: CreditCard, color: "text-emerald-400", bg: "bg-emerald-400/10" },
//             { label: "Avg. Speed", val: "54 km/h", icon: Zap, color: "text-amber-400", bg: "bg-amber-400/10" },
//             { label: "Object Classes", val: "4", icon: LayoutDashboard, color: "text-purple-400", bg: "bg-purple-400/10" },
//           ].map((item, i) => (
//             <Card key={i} className="flex items-center px-4 bg-[#121214] border-white/5 shadow-md h-full">
//               <div className={`p-2 rounded-lg ${item.bg} mr-3 flex-shrink-0`}>
//                 <item.icon className={`w-5 h-5 ${item.color}`} />
//               </div>
//               <div className="flex flex-col justify-center overflow-hidden">
//                 <p className="text-[9px] text-muted-foreground uppercase font-black tracking-wider leading-none mb-1">
//                   {item.label}
//                 </p>
//                 <p className="text-lg font-bold text-white tracking-tighter leading-none">
//                   {item.val}
//                 </p>
//               </div>
//             </Card>
//           ))}
//         </div>

//         {/* BLOCK 2: TREND LINE (Bottom Left) */}
//         <Card className="bg-[#121214] border-white/5 flex flex-col min-h-0 overflow-hidden">
//           <CardHeader className="py-3 px-5 border-b border-white/5 bg-white/[0.02]">
//             <CardTitle className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-black">Traffic Analysis Trends</CardTitle>
//           </CardHeader>
//           <CardContent className="flex-1 p-4 min-h-0">
//             <ResponsiveContainer width="100%" height="100%">
//               <LineChart data={[{count: 10}, {count: 40}, {count: 30}, {count: 70}]}>
//                 <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" vertical={false} />
//                 <XAxis hide /><YAxis hide />
//                 <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={false} />
//               </LineChart>
//             </ResponsiveContainer>
//           </CardContent>
//         </Card>
//       </div>

//       {/* RIGHT SIDE (Cols 8-12): RECENT DETECTIONS - UNTOUCHED */}
//       <Card className="col-span-6 flex flex-col bg-[#121214] border-white/5 overflow-hidden shadow-2xl">
//         <CardHeader className="py-4 px-5 border-b border-white/5 bg-white/[0.02]">
//           <CardTitle className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-black">Live Detections Feed</CardTitle>
//         </CardHeader>
        
//         {/* Scrollable Container */}
//         <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
//           {[1, 2, 3, 4].map((i) => (
//             <div key={i} className="group bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden transition-all hover:bg-white/[0.05] hover:border-white/10">
//               {/* IMAGE DISPLAY AREA */}
//               <div className="aspect-video w-full bg-black flex items-center justify-center relative overflow-hidden">
//                 <div className="text-[10px] text-zinc-500 font-mono italic">[ Image Detection Display ]</div>
//                 <div className="absolute top-2 right-2 px-2 py-1 bg-emerald-500/80 text-white text-[10px] font-bold rounded backdrop-blur-md">
//                    98.2% CONF
//                 </div>
//               </div>
              
//               {/* DETECTION METADATA */}
//               <div className="p-3 flex justify-between items-center bg-white/[0.02]">
//                 <div className="flex flex-col">
//                   <span className="text-xs font-black text-white tracking-widest uppercase">ABC 1234</span>
//                   <span className="text-[9px] text-muted-foreground font-bold">2 MINS AGO</span>
//                 </div>
//                 <div className="text-right">
//                   <span className="text-[10px] font-mono text-emerald-400 font-bold">64 km/h</span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
//////////////////////////////////////////////////////////////////////////////////////////
// "use client"

// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { ScrollArea } from "@/components/ui/scroll-area"
// import { Car, CreditCard, Zap, Grid3X3, ChevronRight } from "lucide-react"
// import {
//   Area,
//   AreaChart,
//   ResponsiveContainer,
//   XAxis,
//   YAxis,
//   CartesianGrid,
// } from "recharts"

// // Traffic flow data (hourly)
// const trafficData = [
//   { time: "6AM", vehicles: 120 },
//   { time: "7AM", vehicles: 380 },
//   { time: "8AM", vehicles: 580 },
//   { time: "9AM", vehicles: 420 },
//   { time: "10AM", vehicles: 280 },
//   { time: "11AM", vehicles: 320 },
//   { time: "12PM", vehicles: 450 },
//   { time: "1PM", vehicles: 380 },
//   { time: "2PM", vehicles: 290 },
//   { time: "3PM", vehicles: 350 },
//   { time: "4PM", vehicles: 480 },
//   { time: "5PM", vehicles: 680 },
//   { time: "6PM", vehicles: 520 },
//   { time: "7PM", vehicles: 340 },
// ]

// // Sample detection data
// const detections = [
//   {
//     id: 1,
//     plate: "PLS 4918",
//     type: "Car",
//     typeColor: "bg-cyan-500",
//     speed: 58,
//     confidence: 96,
//     timeAgo: "Just Now",
//     timestamp: "22:35:01",
//   },
//   {
//     id: 2,
//     plate: "KCJ 2094",
//     type: "Truck",
//     typeColor: "bg-orange-500",
//     speed: 45,
//     confidence: 92,
//     timeAgo: "2 mins ago",
//     timestamp: "22:33:15",
//   },
//   {
//     id: 3,
//     plate: "WNG 8930",
//     type: "Car",
//     typeColor: "bg-cyan-500",
//     speed: 62,
//     confidence: 94,
//     timeAgo: "2 mins ago",
//     timestamp: "22:33:01",
//   },
//   {
//     id: 4,
//     plate: "JTE 5031",
//     type: "Motorcycle",
//     typeColor: "bg-green-500",
//     speed: 78,
//     confidence: 89,
//     timeAgo: "3 mins ago",
//     timestamp: "22:32:44",
//   },
//   {
//     id: 5,
//     plate: "RAJ 6622",
//     type: "Bus",
//     typeColor: "bg-yellow-500",
//     speed: 38,
//     confidence: 97,
//     timeAgo: "3 mins ago",
//     timestamp: "22:32:10",
//   },
//   {
//     id: 6,
//     plate: "ABC 1234",
//     type: "Car",
//     typeColor: "bg-cyan-500",
//     speed: 55,
//     confidence: 91,
//     timeAgo: "5 mins ago",
//     timestamp: "22:30:22",
//   },
// ]

// // Stat cards data
// const stats = [
//   {
//     title: "TOTAL VEHICLES",
//     value: "1,254",
//     icon: Car,
//     iconBg: "bg-cyan-500/20",
//     iconColor: "text-cyan-400",
//   },
//   {
//     title: "PLATES IDENTIFIED",
//     value: "942",
//     icon: CreditCard,
//     iconBg: "bg-emerald-500/20",
//     iconColor: "text-emerald-400",
//   },
//   {
//     title: "AVG. SPEED",
//     value: "54 km/h",
//     icon: Zap,
//     iconBg: "bg-yellow-500/20",
//     iconColor: "text-yellow-400",
//   },
//   {
//     title: "OBJECT CLASSES",
//     value: "4",
//     icon: Grid3X3,
//     iconBg: "bg-purple-500/20",
//     iconColor: "text-purple-400",
//   },
// ]

// export default function HomePage() {
//   return (
//     <div className="h-[calc(100vh-64px)] bg-[#0a0a0a] p-6 overflow-hidden">
//       <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
//         {/* Left Column - Stats and Chart */}
//         <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
//           {/* Stats Grid */}
//           <div className="grid grid-cols-2 gap-2 flex-shrink-0">
//             {stats.map((stat, index) => (
//               <Card
//                 key={index}
//                 className="bg-[#111111] border-[#222222] hover:border-[#333333] transition-colors"
//               >
//                 <CardContent className="p-3">
//                   <div className="flex flex-col items-center text-center gap-1">
//                     <div className={`p-2 rounded-lg ${stat.iconBg}`}>
//                       <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
//                     </div>
//                     <p className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">
//                       {stat.title}
//                     </p>
//                     <p className="text-xl font-bold text-white leading-none">{stat.value}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           {/* Traffic Analysis Chart */}
//           <Card className="bg-[#111111] border-[#222222] flex-1 flex flex-col overflow-hidden">
//             <CardHeader className="pb-2 flex-shrink-0">
//               <CardTitle className="text-sm font-semibold tracking-wide text-white">
//                 Traffic Flow Trends (Hourly)
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="pt-0 flex-1 min-h-0">
//               <div className="h-full w-full">
//                 <ResponsiveContainer width="100%" height="100%">
//                   <AreaChart
//                     data={trafficData}
//                     margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
//                   >
//                     <defs>
//                       <linearGradient id="colorVehicles" x1="0" y1="0" x2="0" y2="1">
//                         <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
//                         <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
//                       </linearGradient>
//                     </defs>
//                     <CartesianGrid
//                       strokeDasharray="3 3"
//                       stroke="#222222"
//                       vertical={false}
//                     />
//                     <XAxis
//                       dataKey="time"
//                       axisLine={false}
//                       tickLine={false}
//                       tick={{ fill: "#666666", fontSize: 11 }}
//                       dy={10}
//                     />
//                     <YAxis
//                       axisLine={false}
//                       tickLine={false}
//                       tick={{ fill: "#666666", fontSize: 11 }}
//                       dx={-10}
//                       domain={[0, 800]}
//                       ticks={[0, 200, 400, 600, 800]}
//                     />
//                     <Area
//                       type="monotone"
//                       dataKey="vehicles"
//                       stroke="#3b82f6"
//                       strokeWidth={2.5}
//                       fill="url(#colorVehicles)"
//                     />
//                   </AreaChart>
//                 </ResponsiveContainer>
//               </div>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Right Column - Live Detections Feed */}
//         <div className="lg:col-span-3 h-full overflow-hidden">
//           <Card className="bg-[#111111] border-[#222222] h-full flex flex-col">
//             <CardHeader className="pb-0 pt-4 flex-shrink-0">
//               <CardTitle className="text-sm font-semibold tracking-wide text-white">
//                 LIVE DETECTIONS FEED
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="pt-3 flex-1 min-h-0 overflow-hidden px-4">
//               <ScrollArea className="h-full pr-4">
//                 <div className="space-y-3">
//                   {detections.map((detection) => (
//                     <div
//                       key={detection.id}
//                       className="flex items-center gap-4 p-4 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#2a2a2a] transition-colors"
//                     >
//                       {/* Thumbnail */}
//                       <div className="relative flex-shrink-0">
//                         <div className="w-24 h-16 rounded-md bg-[#1a1a1a] overflow-hidden">
//                           <div className="w-full h-full flex items-center justify-center">
//                             <div className="text-[8px] text-gray-500 text-center px-1">
//                               <div className="text-[10px] font-mono text-cyan-400 mb-0.5">
//                                 KCJ 2094
//                               </div>
//                               <div className="text-gray-600">WNG 8930</div>
//                               <div className="text-[6px] text-gray-700">2 mins</div>
//                             </div>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Detection Info */}
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center gap-3 mb-1">
//                           <span className="text-lg font-bold text-white">
//                             {detection.plate}
//                           </span>
//                           <Badge
//                             className={`${detection.typeColor} text-white text-[10px] px-2 py-0.5 font-medium`}
//                           >
//                             {detection.type}
//                           </Badge>
//                           <div className="flex items-center gap-1.5 text-amber-400">
//                             <Zap className="h-3.5 w-3.5" />
//                             <span className="text-sm font-medium">
//                               {detection.speed} km/h
//                             </span>
//                           </div>
//                         </div>
//                         <p className="text-xs text-gray-500">{detection.timeAgo}</p>
//                       </div>

//                       {/* Confidence & Timestamp */}
//                       <div className="flex-shrink-0 text-right">
//                         <div className="flex items-center justify-end gap-1.5 mb-1">
//                           <div className="w-2 h-2 rounded-full bg-emerald-400" />
//                           <span className="text-sm font-semibold text-emerald-400">
//                             {detection.confidence}%
//                           </span>
//                         </div>
//                         <p className="text-xs text-gray-500 font-mono">
//                           {detection.timestamp}
//                         </p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </ScrollArea>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   )
// }

"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Car, CreditCard, Zap, Grid3X3, Video, Image as ImageIcon } from "lucide-react"

export default function HomePage() {
  // Initialize dynamic state array for streaming captures
  const [liveDetections, setLiveDetections] = useState<any[]>([])
  
  // Dynamic KPIs system telemetry state metrics
  const [statsData, setStatsData] = useState({
    totalVehicles: "0",
    platesIdentified: "0",
    avgSpeed: "0 km/h",
    objectClasses: "4"
  })

  // Establish continuous real-time listeners upon UI layout build execution
useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const statsRes = await fetch("http://localhost:8001/get_stats")
        const statsJson = statsRes.ok ? await statsRes.json() : { vehicles_today: 0, plates_today: 0 }
        
        const historyRes = await fetch("http://localhost:8001/search_plate")
        const historyJson = await historyRes.json()

        // Filter out any persistent vehicle tracking metadata from historical logs
        const filteredHistory = historyJson.filter((item: any) => item.plate_number !== "VEHICLE_COUNTED")

        const mappedHistory = filteredHistory.map((item: any) => ({
          id: item.id,
          plate: item.plate_number,
          type: item.vehicle_type || "Car",
          typeColor: item.vehicle_type === "Motorcycle" ? "bg-green-500" : item.vehicle_type === "Truck" ? "bg-orange-500" : "bg-cyan-500",
          speed: item.speed || 50,
          confidence: item.confidence,
          timestamp: item.timestamp ? item.timestamp.split(" ")[1] : "--:--:--",
          timeAgo: "Logged",
          imageUrl: item.image_url
        }))
        
        setLiveDetections(mappedHistory)
        setStatsData({
          totalVehicles: statsJson.vehicles_today?.toLocaleString() || "0",
          platesIdentified: statsJson.plates_today?.toLocaleString() || "0",
          avgSpeed: "55 km/h",
          objectClasses: "4"
        })
      } catch (err) {
        console.error("Failed to load initial traffic dashboard telemetry metrics:", err)
      }
    }

    fetchInitialData()

    const ws = new WebSocket("ws://localhost:8001/ws/detections")

    ws.onmessage = (event) => {
      const incomingRecord = JSON.parse(event.data)
      
      // CRITICAL DIRECTIONAL ROUTING DETECTOR:
      if (incomingRecord.event_type === "vehicle_counted") {
        // Stream 1 Event: Updates the left counter panel metric only!
        setStatsData((prev) => ({
          ...prev,
          totalVehicles: (parseInt(prev.totalVehicles.replace(/,/g, '')) + 1).toLocaleString()
        }))
      } else if (incomingRecord.event_type === "plate_identified") {
        // Stream 2 Event: Updates BOTH the right-side layout card and middle counters!
        setLiveDetections((prev) => [incomingRecord, ...prev])
        setStatsData((prev) => ({
          ...prev,
          platesIdentified: (parseInt(prev.platesIdentified.replace(/,/g, '')) + 1).toLocaleString()
        }))
      }
    }

    ws.onerror = (error) => console.log("Dashboard WebSocket connection offline.")
    return () => ws.close()
  }, [])

  const statsCards = [
    { title: "TOTAL VEHICLES", value: statsData.totalVehicles, icon: Car, iconBg: "bg-cyan-500/20", iconColor: "text-cyan-400" },
    { title: "PLATES IDENTIFIED", value: statsData.platesIdentified, icon: CreditCard, iconBg: "bg-emerald-500/20", iconColor: "text-emerald-400" },
    { title: "AVG. SPEED", value: statsData.avgSpeed, icon: Zap, iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400" },
    { title: "OBJECT CLASSES", value: statsData.objectClasses, icon: Grid3X3, iconBg: "bg-purple-500/20", iconColor: "text-purple-400" },
  ]

  return (
    <div className="h-screen bg-[#0a0a0a] p-6 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
        
        {/* Left Column - Real-time Status and live phone lens mirror viewport */}
        <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
          <div className="grid grid-cols-2 gap-2 flex-shrink-0">
            {statsCards.map((stat, index) => (
              <Card key={index} className="bg-[#111111] border-[#222222]">
                <CardContent className="p-3">
                  <div className="flex flex-col items-center text-center gap-1">
                    <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                      <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                    </div>
                    <p className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">{stat.title}</p>
                    <p className="text-xl font-bold text-white leading-none">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Video stream container link mirroring phone network feeds */}
          <Card className="bg-[#111111] border-[#222222] flex-1 flex flex-col overflow-hidden p-1.5">
            <div className="flex items-center justify-between px-2 py-1 flex-shrink-0">
              <div className="text-sm font-semibold tracking-wide text-white flex items-center gap-2">
                <Video className="h-4 w-4 text-red-500" />
                LIVE MONITOR
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[10px] font-medium text-red-400">LIVE</span>
              </div>
            </div>
            
            <div className="flex-1 min-h-0 flex flex-col">
              <div className="relative w-full h-full flex-1 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] overflow-hidden">
                <img 
                  src="http://localhost:8001/live_camera_feed" 
                  alt="Live Camera Video Stream Feed" 
                  className="w-full h-full object-cover rounded-lg"
                  onError={(e) => console.log("Waiting for backend system start script...")}
                />
                <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] text-white font-mono">CAM-01</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Dynamic Event Feed Card Panels popping up over WebSocket streams */}
        <div className="lg:col-span-3 h-full overflow-hidden">
          <Card className="bg-[#111111] border-[#222222] h-full flex flex-col">
            <CardHeader className="pb-0 pt-4 flex-shrink-0">
              <CardTitle className="text-sm font-semibold tracking-wide text-white">LIVE DETECTIONS FEED</CardTitle>
            </CardHeader>
            <CardContent className="pt-3 flex-1 min-h-0 overflow-hidden px-4">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-3">
                  {liveDetections.length === 0 ? (
                    <div className="text-center text-xs text-gray-500 py-8 font-mono">Awaiting tracking matches from CAM-01...</div>
                  ) : (
                    liveDetections.map((detection, i) => (
                      <div key={detection.id || i} className="flex items-center gap-4 p-4 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] hover:border-cyan-500/40 transition-colors animate-in fade-in slide-in-from-right-4 duration-300">
                        
                        {/* Dynamic Image Crop render straight from static backend endpoint */}
                        <div className="relative flex-shrink-0">
                          <div className="w-24 h-16 rounded-md bg-[#1a1a1a] border border-[#222] overflow-hidden relative">
                            {detection.imageUrl ? (
                              <img src={detection.imageUrl} alt="Vehicle Crop" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-[#151515]">
                                <ImageIcon className="h-4 w-4 text-gray-600" />
                                <span className="text-[8px] text-gray-600 font-mono">PROCESSING</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tracking Identification Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-lg font-bold text-white tracking-wide font-mono">{detection.plate}</span>
                            <Badge className={`${detection.typeColor || 'bg-cyan-500'} text-white text-[10px] px-2 py-0.5 font-mono`}>
                              {detection.type}
                            </Badge>
                            <div className="flex items-center gap-1.5 text-amber-400">
                              <Zap className="h-3.5 w-3.5 fill-amber-400/20" />
                              <span className="text-sm font-medium font-mono">{detection.speed} km/h</span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 font-mono">{detection.timeAgo}</p>
                        </div>

                        {/* Metric Outputs and Processing Timestamps */}
                        <div className="flex-shrink-0 text-right">
                          <div className="flex items-center justify-end gap-1.5 mb-1">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span className="text-sm font-bold text-emerald-400 font-mono">{detection.confidence}%</span>
                          </div>
                          <p className="text-xs text-gray-500 font-mono">{detection.timestamp}</p>
                        </div>

                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
