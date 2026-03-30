"use client"

import { useState } from "react"
import { AlertTriangle, Clock, User, Download, FileText, FileSpreadsheet } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

const detectionPerHourData = [
  { hour: "12AM", count: 45 },
  { hour: "2AM", count: 23 },
  { hour: "4AM", count: 18 },
  { hour: "6AM", count: 120 },
  { hour: "8AM", count: 580 },
  { hour: "10AM", count: 280 },
  { hour: "12PM", count: 450 },
  { hour: "2PM", count: 290 },
  { hour: "4PM", count: 520 },
  { hour: "6PM", count: 540 },
  { hour: "8PM", count: 320 },
  { hour: "10PM", count: 150 },
]

const suspiciousActivityLogs = [
  { id: 1, plate: "XYZ 9999", time: "Today, 2:45 PM", reason: "Flagged vehicle detected", severity: "high" },
  { id: 2, plate: "ABC 0000", time: "Today, 11:30 AM", reason: "Multiple entries without exit", severity: "medium" },
  { id: 3, plate: "DEF 1111", time: "Today, 9:15 AM", reason: "Unregistered vehicle", severity: "low" },
  { id: 4, plate: "GHI 2222", time: "Yesterday, 6:20 PM", reason: "Suspicious pattern detected", severity: "high" },
  { id: 5, plate: "JKL 3333", time: "Yesterday, 3:00 PM", reason: "Speed violation", severity: "medium" },
]

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [exportFormat, setExportFormat] = useState("csv")

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Flagged Detections</p>
                <p className="text-4xl font-bold text-foreground mt-1 tracking-tight">23</p>
              </div>
              <div className="w-14 h-14 bg-destructive/20 rounded-2xl flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Peak Traffic Time</p>
                <p className="text-4xl font-bold text-foreground mt-1 tracking-tight">5:30 PM</p>
              </div>
              <div className="w-14 h-14 bg-[#f59e0b]/20 rounded-2xl flex items-center justify-center">
                <Clock className="w-7 h-7 text-[#f59e0b]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Frequent Visitor</p>
                <p className="text-2xl font-bold text-foreground mt-1 tracking-tight">ABC 1234</p>
                <p className="text-xs text-muted-foreground mt-0.5">47 visits this month</p>
              </div>
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center">
                <User className="w-7 h-7 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Section */}
      <Card className="border border-border/60 shadow-lg bg-card rounded-2xl">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Download className="w-5 h-5" />
              Export Report
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">From</label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-10 w-44 bg-secondary border border-border/50 rounded-xl text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">To</label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-10 w-44 bg-secondary border border-border/50 rounded-xl text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Format</label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="h-10 w-32 bg-secondary border border-border/50 rounded-xl text-sm text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4" />
                      CSV
                    </div>
                  </SelectItem>
                  <SelectItem value="pdf">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      PDF
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="h-10 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-medium">
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts and Logs */}
      <div className="grid grid-cols-2 gap-5">
        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex flex-col">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Detection Per Hour</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 flex-1">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={detectionPerHourData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#8e8e93" }} stroke="#2c2c2e" />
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
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/60 shadow-lg bg-card rounded-2xl flex flex-col">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-base font-semibold text-foreground">Suspicious Activity Log</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 flex-1">
            <div className="space-y-3">
              {suspiciousActivityLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 bg-secondary/50 rounded-xl border border-border/40"
                >
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    log.severity === "high" ? "bg-destructive" :
                    log.severity === "medium" ? "bg-[#f59e0b]" : "bg-[#22c55e]"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-foreground">{log.plate}</span>
                      <span className="text-xs font-medium text-muted-foreground">{log.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{log.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
