"use client"

import React, { useState } from "react"
import { Car, CreditCard, Zap, LayoutDashboard } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function DashboardPage() {
  return (
    /* MAIN WRAPPER: 2 Columns, 100% Screen Height */
    <div className="h-[calc(100vh-120px)] w-full grid grid-cols-12 gap-6 p-6 bg-[#09090b] overflow-hidden">
      
      {/* LEFT SIDE (Cols 1-7): Priority Data */}
      <div className="col-span-6 grid grid-rows-[120px_1fr] gap-4 min-h-0">
        
        {/* BLOCK 1: THE 4 CARDS (Top Left) */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Total Vehicles", val: "1,254", icon: Car, color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "Plates Identified", val: "942", icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10" },
            { label: "Avg. Speed", val: "54 km/h", icon: Zap, color: "text-amber-500", bg: "bg-amber-500/10" },
            { label: "Object Classes", val: "4", icon: LayoutDashboard, color: "text-purple-500", bg: "bg-purple-500/10" },
          ].map((item, i) => (
            <Card key={i} className="flex items-center px-4 bg-[#121214] border-white/5 shadow-xl">
              <div className={`p-3 rounded-xl ${item.bg} mr-4`}><item.icon className={`w-5 h-5 ${item.color}`} /></div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{item.label}</p>
                <p className="text-xl font-bold text-white tracking-tight">{item.val}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* BLOCK 2: TREND LINE (Bottom Left) */}
        <Card className="bg-[#121214] border-white/5 flex flex-col min-h-0 overflow-hidden">
          <CardHeader className="py-4 px-5 border-b border-white/5 bg-white/[0.02]">
            <CardTitle className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-black">Traffic Analysis Trends</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-6 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[] /* Your Data */}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" vertical={false} />
                <XAxis hide /><YAxis hide />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* RIGHT SIDE (Cols 8-12): RECENT DETECTIONS WITH IMAGES */}
      <Card className="col-span-6 flex flex-col bg-[#121214] border-white/5 overflow-hidden shadow-2xl">
        <CardHeader className="py-4 px-5 border-b border-white/5 bg-white/[0.02]">
          <CardTitle className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-black">Live Detections Feed</CardTitle>
        </CardHeader>
        
        {/* Scrollable Container */}
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="group bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden transition-all hover:bg-white/[0.05] hover:border-white/10">
              {/* IMAGE DISPLAY AREA */}
              <div className="aspect-video w-full bg-black flex items-center justify-center relative overflow-hidden">
                {/* REPLACE THIS WITH YOUR ACTUAL IMAGE COMPONENT:
                  <img src={detection.imageUrl} className="object-cover w-full h-full" /> 
                */}
                <div className="text-[10px] text-zinc-500 font-mono italic">[ Image Detection Display ]</div>
                <div className="absolute top-2 right-2 px-2 py-1 bg-emerald-500/80 text-white text-[10px] font-bold rounded backdrop-blur-md">
                   98.2% CONF
                </div>
              </div>
              
              {/* DETECTION METADATA */}
              <div className="p-3 flex justify-between items-center bg-white/[0.02]">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-white tracking-widest uppercase">ABC 1234</span>
                  <span className="text-[9px] text-muted-foreground font-bold">2 MINS AGO</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">64 km/h</span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}