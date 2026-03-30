"use client"

import { useState, useEffect } from "react" // Added useEffect and useState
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

const trafficFlowData = [
  { hour: "6AM", count: 120 },
  { hour: "7AM", count: 350 },
  { hour: "8AM", count: 580 },
  { hour: "9AM", count: 420 },
  { hour: "10AM", count: 280 },
  { hour: "11AM", count: 320 },
  { hour: "12PM", count: 450 },
  { hour: "1PM", count: 380 },
  { hour: "2PM", count: 290 },
  { hour: "3PM", count: 340 },
  { hour: "4PM", count: 520 },
  { hour: "5PM", count: 680 },
  { hour: "6PM", count: 540 },
  { hour: "7PM", count: 320 },
]

const congestionData = [
  { time: "6AM", level: 20 },
  { time: "8AM", level: 85 },
  { time: "10AM", level: 45 },
  { time: "12PM", level: 60 },
  { time: "2PM", level: 40 },
  { time: "4PM", level: 55 },
  { time: "6PM", level: 90 },
  { time: "8PM", level: 35 },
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

export default function DashboardHome() {
  // --- BACKEND STATE FOR STATS ---
  const [stats, setStats] = useState({ vehicles: 0, plates: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:8000/get_stats");
        const data = await response.json();
        setStats({
          vehicles: data.vehicles_today,
          plates: data.plates_today
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      }
    };

    fetchStats();
    // Refresh stats every 30 seconds automatically
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Stats Cards - NOW CONNECTED */}
      <div className="grid grid-cols-2 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Vehicles Detected Today</p>
                <p className="text-4xl font-bold text-foreground mt-1 tracking-tight">
                  {stats?.vehicles?.toLocaleString() ?? "0"}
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
                 {stats?.plates?.toLocaleString() ?? "0"}
                </p>
              </div>
              <div className="w-14 h-14 bg-[#10b981]/20 rounded-2xl flex items-center justify-center">
                <CreditCard className="w-7 h-7 text-[#10b981]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* The rest of your code (Charts, Vehicle Category, Recent Detections) 
         stays exactly here, unchanged... 
      */}
    </div>
  )
}
