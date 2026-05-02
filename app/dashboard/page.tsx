"use client"

import { useEffect, useState } from "react"
import { Car, CreditCard } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Tooltip,
} from "recharts"

// Your report's static data
const trafficFlowData = [
  { hour: "6AM", count: 120 }, { hour: "7AM", count: 350 }, { hour: "8AM", count: 580 },
  { hour: "9AM", count: 420 }, { hour: "10AM", count: 280 }, { hour: "11AM", count: 320 },
  { hour: "12PM", count: 450 }, { hour: "1PM", count: 380 }, { hour: "2PM", count: 290 },
  { hour: "3PM", count: 340 }, { hour: "4PM", count: 520 }, { hour: "5PM", count: 680 },
  { hour: "6PM", count: 540 }, { hour: "7PM", count: 320 },
]

const congestionData = [
  { time: "6AM", level: 20 }, { time: "8AM", level: 85 }, { time: "10AM", level: 45 },
  { time: "12PM", level: 60 }, { time: "2PM", level: 40 }, { time: "4PM", level: 55 },
  { time: "6PM", level: 90 }, { time: "8PM", level: 35 },
]

const vehicleCategoryData = [
  { name: "Cars", value: 65, color: "#3b82f6" },
  { name: "Trucks", value: 15, color: "#10b981" },
  { name: "Motorcycles", value: 12, color: "#f59e0b" },
  { name: "Buses", value: 8, color: "#8b5cf6" },
]

const recentDetections = [
  { id: 1, plate: "ABC 1234", time: "2 min ago", type: "Car" },
  { id: 2, plate: "XYZ 5678", time: "5 min ago", type: "Truck" },
  { id: 3, plate: "DEF 9012", time: "8 min ago", type: "Car" },
  { id: 4, plate: "GHI 3456", time: "12 min ago", type: "Motorcycle" },
  { id: 5, plate: "JKL 7890", time: "15 min ago", type: "Bus" },
  { id: 6, plate: "MNO 2345", time: "18 min ago", type: "Car" },
]

export default function DashboardPage() {
  const [stats, setStats] = useState({ vehicles_today: 0, plates_today: 0 })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:8000/get_stats")
        const data = await res.json()
        setStats(data)
      } catch (e) { console.error(e) }
    }
    fetchStats()
    const interval = setInterval(fetchStats, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Stats Cards - Updated with your fetch logic */}
      <div className="grid grid-cols-2 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Vehicles Detected Today</p>
                <p className="text-4xl font-bold text-foreground mt-1 tracking-tight">
                  {stats.vehicles_today.toLocaleString()}
                </p>
              </div>
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center">
                <Car className="w-7 h-7 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Number Plates Detected Today</p>
                <p className="text-4xl font-bold text-foreground mt-1 tracking-tight">
                  {stats.plates_today.toLocaleString()}
                </p>
              </div>
              <div className="w-14 h-14 bg-[#10b981]/20 rounded-2xl flex items-center justify-center">
                <CreditCard className="w-7 h-7 text-[#10b981]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row - Your exact original code */}
      <div className="grid grid-cols-2 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Traffic Flow Trends (Hourly)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trafficFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#8e8e93" }} stroke="#2c2c2e" interval={1} />
                  <YAxis tick={{ fontSize: 10, fill: "#8e8e93" }} stroke="#2c2c2e" width={35} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1c1e",
                      border: "1px solid #2c2c2e",
                      borderRadius: "12px",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                      fontSize: "12px",
                      color: "#f5f5f7",
                    }}
                    labelStyle={{ color: "#f5f5f7" }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Congestion Level by Time</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={congestionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#8e8e93" }} stroke="#2c2c2e" />
                  <YAxis tick={{ fontSize: 10, fill: "#8e8e93" }} stroke="#2c2c2e" width={35} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1c1e",
                      border: "1px solid #2c2c2e",
                      borderRadius: "12px",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                      fontSize: "12px",
                      color: "#f5f5f7",
                    }}
                    labelStyle={{ color: "#f5f5f7" }}
                  />
                  <Bar dataKey="level" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section - Your exact original code */}
      <div className="grid grid-cols-3 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex flex-col">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Vehicle Category</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 flex-1 flex flex-col justify-center">
            <div className="h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={vehicleCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {vehicleCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1c1e",
                      border: "1px solid #2c2c2e",
                      borderRadius: "12px",
                      color: "#f5f5f7",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {vehicleCategoryData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-medium text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card col-span-2 rounded-2xl flex flex-col">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Recent Detections</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 flex-1">
            <div className="space-y-3">
              {recentDetections.map((detection) => (
                <div
                  key={detection.id}
                  className="flex items-center gap-4 p-3 bg-secondary/50 rounded-xl border border-border/40"
                >
                  <div className="w-20 h-11 bg-secondary rounded-lg flex items-center justify-center border border-border/50">
                    <span className="text-[11px] font-mono font-bold text-foreground">{detection.plate}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{detection.plate}</p>
                    <p className="text-xs text-muted-foreground">{detection.type}</p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{detection.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}