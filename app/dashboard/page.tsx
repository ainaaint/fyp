// "use client"

// import { useEffect, useState } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { ScrollArea } from "@/components/ui/scroll-area"
// import { Car, CreditCard, Zap, Grid3X3, Video, Image as ImageIcon } from "lucide-react"

// export default function HomePage() {
//   // Initialize dynamic state array for streaming captures
//   const [liveDetections, setLiveDetections] = useState<any[]>([])
  
//   // Dynamic KPIs system telemetry state metrics
//   const [statsData, setStatsData] = useState({
//     totalVehicles: "0",
//     platesIdentified: "0",
//     avgSpeed: "0 km/h",
//     objectClasses: "4"
//   })

//   // Establish continuous real-time listeners upon UI layout build execution
// useEffect(() => {
//     const fetchInitialData = async () => {
//       try {
//         const statsRes = await fetch("http://localhost:8001/get_stats")
//         const statsJson = statsRes.ok ? await statsRes.json() : { vehicles_today: 0, plates_today: 0 }
        
//         const historyRes = await fetch("http://localhost:8001/search_plate")
//         const historyJson = await historyRes.json()

//         // Filter out any persistent vehicle tracking metadata from historical logs
//         const filteredHistory = historyJson.filter((item: any) => item.plate_number !== "VEHICLE_COUNTED")

//         const mappedHistory = filteredHistory.map((item: any) => ({
//           id: item.id,
//           plate: item.plate_number,
//           type: item.vehicle_type || "Car",
//           typeColor: item.vehicle_type === "Motorcycle" ? "bg-green-500" : item.vehicle_type === "Truck" ? "bg-orange-500" : "bg-cyan-500",
//           speed: item.speed || 50,
//           confidence: item.confidence,
//           timestamp: item.timestamp ? item.timestamp.split(" ")[1] : "--:--:--",
//           timeAgo: "Logged",
//           imageUrl: item.image_url
//         }))
        
//         setLiveDetections(mappedHistory)
//         setStatsData({
//           totalVehicles: statsJson.vehicles_today?.toLocaleString() || "0",
//           platesIdentified: statsJson.plates_today?.toLocaleString() || "0",
//           avgSpeed: "55 km/h",
//           objectClasses: "4"
//         })
//       } catch (err) {
//         console.error("Failed to load initial traffic dashboard telemetry metrics:", err)
//       }
//     }

//     fetchInitialData()

//     const ws = new WebSocket("ws://localhost:8001/ws/detections")

//     ws.onmessage = (event) => {
//       const incomingRecord = JSON.parse(event.data)
      
//       // CRITICAL DIRECTIONAL ROUTING DETECTOR:
//       if (incomingRecord.event_type === "vehicle_counted") {
//         // Stream 1 Event: Updates the left counter panel metric only!
//         setStatsData((prev) => ({
//           ...prev,
//           totalVehicles: (parseInt(prev.totalVehicles.replace(/,/g, '')) + 1).toLocaleString()
//         }))
//       } else if (incomingRecord.event_type === "plate_identified") {
//         // Stream 2 Event: Updates BOTH the right-side layout card and middle counters!
//         setLiveDetections((prev) => [incomingRecord, ...prev])
//         setStatsData((prev) => ({
//           ...prev,
//           platesIdentified: (parseInt(prev.platesIdentified.replace(/,/g, '')) + 1).toLocaleString()
//         }))
//       }
//     }

//     ws.onerror = (error) => console.log("Dashboard WebSocket connection offline.")
//     return () => ws.close()
//   }, [])

//   const statsCards = [
//     { title: "TOTAL VEHICLES", value: statsData.totalVehicles, icon: Car, iconBg: "bg-cyan-500/20", iconColor: "text-cyan-400" },
//     { title: "PLATES IDENTIFIED", value: statsData.platesIdentified, icon: CreditCard, iconBg: "bg-emerald-500/20", iconColor: "text-emerald-400" },
//     { title: "AVG. SPEED", value: statsData.avgSpeed, icon: Zap, iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400" },
//     { title: "OBJECT CLASSES", value: statsData.objectClasses, icon: Grid3X3, iconBg: "bg-purple-500/20", iconColor: "text-purple-400" },
//   ]

//   return (
//     <div className="h-screen bg-[#0a0a0a] p-6 overflow-hidden">
//       <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
        
//         {/* Left Column - Real-time Status and live phone lens mirror viewport */}
//         <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
//           <div className="grid grid-cols-2 gap-2 flex-shrink-0">
//             {statsCards.map((stat, index) => (
//               <Card key={index} className="bg-[#111111] border-[#222222]">
//                 <CardContent className="p-3">
//                   <div className="flex flex-col items-center text-center gap-1">
//                     <div className={`p-2 rounded-lg ${stat.iconBg}`}>
//                       <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
//                     </div>
//                     <p className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">{stat.title}</p>
//                     <p className="text-xl font-bold text-white leading-none">{stat.value}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           {/* Video stream container link mirroring phone network feeds */}
//           <Card className="bg-[#111111] border-[#222222] flex-1 flex flex-col overflow-hidden p-1.5">
//             <div className="flex items-center justify-between px-2 py-1 flex-shrink-0">
//               <div className="text-sm font-semibold tracking-wide text-white flex items-center gap-2">
//                 <Video className="h-4 w-4 text-red-500" />
//                 LIVE MONITOR
//               </div>
//               <div className="flex items-center gap-1.5">
//                 <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
//                 <span className="text-[10px] font-medium text-red-400">LIVE</span>
//               </div>
//             </div>
            
//             <div className="flex-1 min-h-0 flex flex-col">
//               <div className="relative w-full h-full flex-1 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] overflow-hidden">
//                 <img 
//                   src="http://localhost:8001/live_camera_feed" 
//                   alt="Live Camera Video Stream Feed" 
//                   className="w-full h-full object-cover rounded-lg"
//                   onError={(e) => console.log("Waiting for backend system start script...")}
//                 />
//                 <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] text-white font-mono">CAM-01</div>
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* Right Column - Dynamic Event Feed Card Panels popping up over WebSocket streams */}
//         <div className="lg:col-span-3 h-full overflow-hidden">
//           <Card className="bg-[#111111] border-[#222222] h-full flex flex-col">
//             <CardHeader className="pb-0 pt-4 flex-shrink-0">
//               <CardTitle className="text-sm font-semibold tracking-wide text-white">LIVE DETECTIONS FEED</CardTitle>
//             </CardHeader>
//             <CardContent className="pt-3 flex-1 min-h-0 overflow-hidden px-4">
//               <ScrollArea className="h-full pr-4">
//                 <div className="space-y-3">
//                   {liveDetections.length === 0 ? (
//                     <div className="text-center text-xs text-gray-500 py-8 font-mono">Awaiting tracking matches from CAM-01...</div>
//                   ) : (
//                     liveDetections.map((detection, i) => (
//                       <div key={detection.id || i} className="flex items-center gap-4 p-4 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] hover:border-cyan-500/40 transition-colors animate-in fade-in slide-in-from-right-4 duration-300">
                        
//                         {/* Dynamic Image Crop render straight from static backend endpoint */}
//                         <div className="relative flex-shrink-0">
//                           <div className="w-24 h-16 rounded-md bg-[#1a1a1a] border border-[#222] overflow-hidden relative">
//                             {detection.imageUrl ? (
//                               <img src={detection.imageUrl} alt="Vehicle Crop" className="w-full h-full object-cover" />
//                             ) : (
//                               <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-[#151515]">
//                                 <ImageIcon className="h-4 w-4 text-gray-600" />
//                                 <span className="text-[8px] text-gray-600 font-mono">PROCESSING</span>
//                               </div>
//                             )}
//                           </div>
//                         </div>

//                         {/* Tracking Identification Details */}
//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-3 mb-1">
//                             <span className="text-lg font-bold text-white tracking-wide font-mono">{detection.plate}</span>
//                             <Badge className={`${detection.typeColor || 'bg-cyan-500'} text-white text-[10px] px-2 py-0.5 font-mono`}>
//                               {detection.type}
//                             </Badge>
//                             <div className="flex items-center gap-1.5 text-amber-400">
//                               <Zap className="h-3.5 w-3.5 fill-amber-400/20" />
//                               <span className="text-sm font-medium font-mono">{detection.speed} km/h</span>
//                             </div>
//                           </div>
//                           <p className="text-xs text-gray-500 font-mono">{detection.timeAgo}</p>
//                         </div>

//                         {/* Metric Outputs and Processing Timestamps */}
//                         <div className="flex-shrink-0 text-right">
//                           <div className="flex items-center justify-end gap-1.5 mb-1">
//                             <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
//                             <span className="text-sm font-bold text-emerald-400 font-mono">{detection.confidence}%</span>
//                           </div>
//                           <p className="text-xs text-gray-500 font-mono">{detection.timestamp}</p>
//                         </div>

//                       </div>
//                     ))
//                   )}
//                 </div>
//               </ScrollArea>
//             </CardContent>
//           </Card>
//         </div>

//       </div>
//     </div>
//   )
// }
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "use client"

// import { useEffect, useState } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { ScrollArea } from "@/components/ui/scroll-area"
// import { Car, CreditCard, Zap, Grid3X3, Video, Image as ImageIcon } from "lucide-react"

// export default function HomePage() {
//   const [liveDetections, setLiveDetections] = useState<any[]>([])
//   const [statsData, setStatsData] = useState({
//     totalVehicles: "0",
//     platesIdentified: "0",
//     avgSpeed: "0 km/h",
//     objectClasses: "4"
//   })

//   useEffect(() => {
//     const fetchInitialData = async () => {
//       try {
//         // 1. Synchronize system metrics summary dashboard meters
//         const statsRes = await fetch("http://localhost:8001/get_stats")
//         const statsJson = statsRes.ok ? await statsRes.json() : { vehicles_today: 0, plates_today: 0 }
        
//         // 2. Fetch all persistent historical rows repository logs
//         const historyRes = await fetch("http://localhost:8001/search_plate")
//         if (!historyRes.ok) return
        
//         const historyJson = await historyRes.json()
//         if (!Array.isArray(historyJson)) return

//         const parsedList: any[] = []

//         historyJson.forEach((item: any, idx: number) => {
//           const plateStr = item.plate_number || item.plate || ""
          
//           if (plateStr === "VEHICLE_COUNTED" || plateStr === "SCANNING..." || !plateStr) {
//             return
//           }

//           let displayTime = "--:--:--"
//           if (item.timestamp) {
//             displayTime = item.timestamp.includes(" ") ? item.timestamp.split(" ")[1] : item.timestamp
//           }

//           let resolvedImage = null
//           if (item.image_url || item.imageUrl) {
//             resolvedImage = item.image_url || item.imageUrl
//           } else if (item.image_path || item.imagePath) {
//             const pathStr = item.image_path || item.imagePath
//             resolvedImage = `http://localhost:8001/static/detections/${pathStr}`
//           }

//           parsedList.push({
//             id: item.id || `historical-${idx}`,
//             plate: plateStr,
//             type: item.vehicle_type || item.type || "Car",
//             typeColor: (item.vehicle_type || item.type) === "Motorcycle" ? "bg-green-500" : (item.vehicle_type || item.type) === "Truck" ? "bg-orange-500" : "bg-cyan-500",
//             speed: item.speed ?? 50,
//             confidence: item.confidence ?? 95,
//             timestamp: displayTime,
//             timeAgo: "Saved Log",
//             imageUrl: resolvedImage
//           })
//         })

//         setLiveDetections(parsedList)
//         setStatsData({
//           totalVehicles: statsJson.vehicles_today?.toLocaleString() || "0",
//           platesIdentified: statsJson.plates_today?.toLocaleString() || "0",
//           avgSpeed: "55 km/h",
//           objectClasses: "4"
//         })
//       } catch (err) {
//         console.error("Frontend initialization error:", err)
//       }
//     }

//     fetchInitialData()

//     // 3. Connect real-time ingestion tunnel socket stream
//     const ws = new WebSocket("ws://localhost:8001/ws/detections")

//     ws.onmessage = (event) => {
//       const incomingRecord = JSON.parse(event.data)
      
//       if (incomingRecord.event_type === "vehicle_counted") {
//         setStatsData((prev) => ({
//           ...prev,
//           totalVehicles: (parseInt(prev.totalVehicles.replace(/,/g, '')) + 1).toLocaleString()
//         }))
//       } else if (incomingRecord.event_type === "plate_identified") {
//         const structuredLiveCard = {
//           id: incomingRecord.id || Date.now(),
//           plate: incomingRecord.plate || incomingRecord.plate_number || "UNKNOWN",
//           type: incomingRecord.type || incomingRecord.vehicle_type || "Car",
//           typeColor: (incomingRecord.type || incomingRecord.vehicle_type) === "Motorcycle" ? "bg-green-500" : (incomingRecord.type || incomingRecord.vehicle_type) === "Truck" ? "bg-orange-500" : "bg-cyan-500",
//           speed: incomingRecord.speed || 50,
//           confidence: incomingRecord.confidence || 95,
//           timestamp: incomingRecord.timestamp || "--:--:--",
//           timeAgo: "Just Now",
//           imageUrl: incomingRecord.imageUrl || (incomingRecord.image_path ? `http://localhost:8001/static/detections/${incomingRecord.image_path}` : null)
//         }

//         setLiveDetections((prev) => [structuredLiveCard, ...prev])
//         setStatsData((prev) => ({
//           ...prev,
//           platesIdentified: (parseInt(prev.platesIdentified.replace(/,/g, '')) + 1).toLocaleString()
//         }))
//       }
//     }

//     ws.onerror = (error) => console.log("Dashboard WebSocket connection offline.")
//     return () => ws.close()
//   }, [])

//   const statsCards = [
//     { title: "TOTAL VEHICLES", value: statsData.totalVehicles, icon: Car, iconBg: "bg-cyan-500/20", iconColor: "text-cyan-400" },
//     { title: "PLATES IDENTIFIED", value: statsData.platesIdentified, icon: CreditCard, iconBg: "bg-emerald-500/20", iconColor: "text-emerald-400" },
//     { title: "AVG. SPEED", value: statsData.avgSpeed, icon: Zap, iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400" },
//     { title: "OBJECT CLASSES", value: statsData.objectClasses, icon: Grid3X3, iconBg: "bg-purple-500/20", iconColor: "text-purple-400" },
//   ]

//   return (
//     <div className="min-h-screen h-screen bg-[#0a0a0a] p-6 overflow-hidden flex flex-col">
//       <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1 min-h-0 w-full">
        
//         {/* Left Column Configuration */}
//         <div className="lg:col-span-2 flex flex-col gap-4 h-full min-h-0 overflow-hidden">
//           <div className="grid grid-cols-2 gap-2 flex-shrink-0">
//             {statsCards.map((stat, index) => (
//               <Card key={index} className="bg-[#111111] border-[#222222]">
//                 <CardContent className="p-3">
//                   <div className="flex flex-col items-center text-center gap-1">
//                     <div className={`p-2 rounded-lg ${stat.iconBg}`}>
//                       <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
//                     </div>
//                     <p className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">{stat.title}</p>
//                     <p className="text-xl font-bold text-white leading-none">{stat.value}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           <Card className="bg-[#111111] border-[#222222] flex-1 min-h-0 flex flex-col overflow-hidden p-1.5">
//             <div className="flex items-center justify-between px-2 py-1 flex-shrink-0">
//               <div className="text-sm font-semibold tracking-wide text-white flex items-center gap-2">
//                 <Video className="h-4 w-4 text-red-500" />
//                 LIVE MONITOR
//               </div>
//               <div className="flex items-center gap-1.5">
//                 <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
//                 <span className="text-[10px] font-medium text-red-400">LIVE</span>
//               </div>
//             </div>
            
//             <div className="flex-1 min-h-0 w-full relative rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] overflow-hidden">
//               <img 
//                 src="http://localhost:8001/live_camera_feed" 
//                 alt="Live Traffic Video Stream viewport feed connection link" 
//                 className="absolute inset-0 w-full h-full object-cover"
//                 onError={(e) => console.log("Waiting for backend system script start...")}
//               />
//               <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] text-white font-mono z-10">CAM-01</div>
//             </div>
//           </Card>
//         </div>

//         {/* Right Column Configuration - Scrolling Detections Stack List Panel */}
//         <div className="lg:col-span-3 h-full min-h-0 flex flex-col overflow-hidden">
//           <Card className="bg-[#111111] border-[#222222] h-full flex flex-col overflow-hidden">
//             <div className="px-6 pt-4 pb-2 flex-shrink-0 border-b border-[#1a1a1a]">
//               <CardTitle className="text-sm font-semibold tracking-wide text-white">LIVE DETECTIONS FEED</CardTitle>
//             </div>
//             <div className="flex-1 min-h-0 relative p-4">
//               <ScrollArea className="absolute inset-0 h-full w-full px-4">
//                 <div className="space-y-3 pb-4">
//                   {liveDetections.length === 0 ? (
//                     <div className="text-center text-xs text-gray-500 py-12 font-mono">Awaiting tracking matches from CAM-01...</div>
//                   ) : (
//                     liveDetections.map((detection) => (
//                       <div key={detection.id} className="flex items-center gap-4 p-4 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a] hover:border-cyan-500/40 transition-colors">
                        
//                         <div className="relative flex-shrink-0">
//                           <div className="w-24 h-16 rounded-md bg-[#1a1a1a] border border-[#222] overflow-hidden relative">
//                             {detection.imageUrl ? (
//                               <img src={detection.imageUrl} alt="Vehicle Crop extraction target" className="w-full h-full object-cover" />
//                             ) : (
//                               <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-[#151515]">
//                                 <ImageIcon className="h-4 w-4 text-gray-600" />
//                                 <span className="text-[8px] text-gray-600 font-mono">NO IMAGE</span>
//                               </div>
//                             )}
//                           </div>
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-3 mb-1">
//                             <span className="text-lg font-bold text-white tracking-wide font-mono">{detection.plate}</span>
//                             <Badge className={`${detection.typeColor} text-white text-[10px] px-2 py-0.5 font-mono`}>
//                               {detection.type}
//                             </Badge>
//                             <div className="flex items-center gap-1.5 text-amber-400">
//                               <Zap className="h-3.5 w-3.5 fill-amber-400/20" />
//                               <span className="text-sm font-medium font-mono">{detection.speed} km/h</span>
//                             </div>
//                           </div>
//                           <p className="text-xs text-gray-500 font-mono">{detection.timeAgo}</p>
//                         </div>

//                         <div className="flex-shrink-0 text-right">
//                           <div className="flex items-center justify-end gap-1.5 mb-1">
//                             <div className="w-2 h-2 rounded-full bg-emerald-400" />
//                             <span className="text-sm font-bold text-emerald-400 font-mono">{detection.confidence}%</span>
//                           </div>
//                           <p className="text-xs text-gray-500 font-mono">{detection.timestamp}</p>
//                         </div>

//                       </div>
//                     ))
//                   )}
//                 </div>
//               </ScrollArea>
//             </div>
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

  const [isMounted, setIsMounted] = useState(false)
const [imgKey] = useState(() => Date.now())

useEffect(() => {
  setIsMounted(true)
  return () => setIsMounted(false)
}, [])

  // Establish continuous real-time listeners upon UI layout build execution
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // 1. Synchronize system metrics summary dashboard meters
        const statsRes = await fetch("http://localhost:8001/get_stats")
        const statsJson = statsRes.ok ? await statsRes.json() : { vehicles_today: 0, plates_today: 0 }
        
        // 2. Fetch all persistent historical rows repository logs
        const historyRes = await fetch("http://localhost:8001/search_plate")
        if (!historyRes.ok) return
        
        const historyJson = await historyRes.json()
        if (!Array.isArray(historyJson)) return

        const parsedList: any[] = []

        historyJson.forEach((item: any, idx: number) => {
          const plateStr = item.plate_number || item.plate || ""
          
          if (plateStr === "VEHICLE_COUNTED" || plateStr === "SCANNING..." || !plateStr) {
            return
          }

          let displayTime = "--:--:--"
          if (item.timestamp) {
            displayTime = item.timestamp.includes(" ") ? item.timestamp.split(" ")[1] : item.timestamp
          }

          let resolvedImage = null
          if (item.image_url || item.imageUrl) {
            resolvedImage = item.image_url || item.imageUrl
          } else if (item.image_path || item.imagePath) {
            const pathStr = item.image_path || item.imagePath
            resolvedImage = `http://localhost:8001/static/detections/${pathStr}`
          }

     
parsedList.push({
  id: item.id || `historical-${idx}`,
  plate: plateStr,
  type: item.vehicle_type || item.type || "Car",
  typeColor: (item.vehicle_type || item.type) === "Motorcycle" ? "bg-green-500" : (item.vehicle_type || item.type) === "Truck" ? "bg-orange-500" : "bg-cyan-500",
  speed: item.speed ?? 50,
  confidence: Number(item.confidence ?? 95).toFixed(1),
  timestamp: displayTime,
  timeAgo: "Saved Log",
  imageUrl: resolvedImage
})
        })

setLiveDetections(parsedList)
setStatsData({
  totalVehicles: statsJson.vehicles_today?.toLocaleString() || "0",
  platesIdentified: statsJson.plates_today?.toLocaleString() || "0",
  avgSpeed: `${statsJson.avg_speed ?? 0} km/h`,
  objectClasses: "4"
})
      } catch (err) {
        console.error("Failed to load initial traffic dashboard telemetry metrics:", err)
      }
    }

    fetchInitialData()

    // 3. Connect real-time ingestion tunnel socket stream
    const ws = new WebSocket("ws://localhost:8001/ws/detections")

    ws.onmessage = (event) => {
      const incomingRecord = JSON.parse(event.data)
      
      if (incomingRecord.event_type === "vehicle_counted") {
        setStatsData((prev) => ({
          ...prev,
          totalVehicles: (parseInt(prev.totalVehicles.replace(/,/g, '')) + 1).toLocaleString()
        }))
      } else if (incomingRecord.event_type === "plate_identified") {
        const structuredLiveCard = {
          id: incomingRecord.id || Date.now(),
          plate: incomingRecord.plate || incomingRecord.plate_number || "UNKNOWN",
          type: incomingRecord.type || incomingRecord.vehicle_type || "Car",
          typeColor: (incomingRecord.type || incomingRecord.vehicle_type) === "Motorcycle" ? "bg-green-500" : (incomingRecord.type || incomingRecord.vehicle_type) === "Truck" ? "bg-orange-500" : "bg-cyan-500",
          speed: incomingRecord.speed || 50,
          confidence: incomingRecord.confidence || 95,
          timestamp: incomingRecord.timestamp || "--:--:--",
          timeAgo: "Just Now",
          imageUrl: incomingRecord.imageUrl || (incomingRecord.image_path ? `http://localhost:8001/static/detections/${incomingRecord.image_path}` : null)
        }

        setLiveDetections((prev) => [structuredLiveCard, ...prev])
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
    /* exact layout structure from code 1 to keep camera rendering perfectly */
    <div className="h-screen bg-background p-6 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
        
        {/* Left Column - Real-time Status and live phone lens mirror viewport */}
        <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
          <div className="grid grid-cols-2 gap-2 flex-shrink-0">
            {statsCards.map((stat, index) => (
              <Card key={index} className="bg-card border-border">
                <CardContent className="p-3">
                  <div className="flex flex-col items-center text-center gap-1">
                    <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                      <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                    </div>
                     <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">{stat.title}</p>
                     <p className="text-xl font-bold text-foreground leading-none">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Video stream container link mirroring phone network feeds */}
          <Card className="bg-card border-border flex-1 flex flex-col overflow-hidden p-1.5">
            <div className="flex items-center justify-between px-2 py-1 flex-shrink-0">
              <div className="text-sm font-semibold tracking-wide text-foreground flex items-center gap-2">
                <Video className="h-4 w-4 text-red-500" />
                LIVE MONITOR
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[10px] font-medium text-red-400">LIVE</span>
              </div>
            </div>
            
            <div className="flex-1 min-h-0 flex flex-col">
        
<div className="relative w-full h-full flex-1 rounded-lg bg-background border border-border/50 overflow-hidden">
  {isMounted && (
    <img 
      key={imgKey}
      src="http://localhost:8001/live_camera_feed" 
      alt="Live Camera Video Stream Feed" 
      className="w-full h-full object-cover rounded-lg"
      onError={(e) => console.log("Waiting for backend system start script...")}
    />
  )}
  <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] text-white font-mono">CAM-01</div>
</div>
            </div>
          </Card>
        </div>

        {/* Right Column - Dynamic Event Feed Card Panels popping up over WebSocket streams */}
        <div className="lg:col-span-3 h-full overflow-hidden">
          <Card className="bg-card border-border h-full flex flex-col">
            <CardHeader className="pb-0 pt-4 flex-shrink-0">
              <CardTitle className="text-sm font-semibold tracking-wide text-foreground">LIVE DETECTIONS FEED</CardTitle>
            </CardHeader>
            <CardContent className="pt-3 flex-1 min-h-0 overflow-hidden px-4">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-3">
                  {liveDetections.length === 0 ? (
                    <div className="text-center text-xs text-muted-foreground py-8 font-mono">Awaiting tracking matches from CAM-01...</div>
                  ) : (
                    liveDetections.map((detection, i) => (
                      <div key={detection.id || i} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30 border border-border/50 hover:border-cyan-500/40 transition-colors animate-in fade-in slide-in-from-right-4 duration-300">
                        
                        {/* Dynamic Image Crop render straight from static backend endpoint */}
                        <div className="relative flex-shrink-0">
                          <div className="w-24 h-16 rounded-md bg-muted border border-border overflow-hidden relative">
                            {detection.imageUrl ? (
                              <img src={detection.imageUrl} alt="Vehicle Crop" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-muted">
                                <ImageIcon className="h-4 w-4 text-gray-600" />
                                <span className="text-[8px] text-gray-600 font-mono">PROCESSING</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tracking Identification Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-lg font-bold text-foreground tracking-wide font-mono">{detection.plate}</span>
                            <Badge className={`${detection.typeColor || 'bg-cyan-500'} text-white text-[10px] px-2 py-0.5 font-mono`}>
                              {detection.type}
                            </Badge>
                            <div className="flex items-center gap-1.5 text-amber-400">
                              <Zap className="h-3.5 w-3.5 fill-amber-400/20" />
                              <span className="text-sm font-medium font-mono">{detection.speed} km/h</span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono">{detection.timeAgo}</p>
                        </div>

                        {/* Metric Outputs and Processing Timestamps */}
                        <div className="flex-shrink-0 text-right">
                          <div className="flex items-center justify-end gap-1.5 mb-1">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span className="text-sm font-bold text-emerald-400 font-mono">{detection.confidence}%</span>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono">{detection.timestamp}</p>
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