"use client"

import { useState } from "react"
import { Settings, Cpu, Users, LogOut, Plus, Key, Shield, UserCog, MoreVertical } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const settingsTabs = [
  { id: "general", label: "General", icon: Settings },
  { id: "ai-model", label: "AI Model", icon: Cpu },
  { id: "users", label: "Users", icon: Users },
]

// Dummy officer data
const officers = [
  { id: 1, username: "officer_ahmad", name: "Ahmad bin Hassan", role: "Officer", status: "Active", lastLogin: "Today, 09:15 AM" },
  { id: 2, username: "officer_mei", name: "Mei Ling Tan", role: "Officer", status: "Active", lastLogin: "Today, 08:30 AM" },
  { id: 3, username: "sgt_kumar", name: "Sgt. Rajesh Kumar", role: "Sergeant", status: "Active", lastLogin: "Yesterday" },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general")
  const [confidenceThreshold, setConfidenceThreshold] = useState([75])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newUsername, setNewUsername] = useState("")
  const [newName, setNewName] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [newRole, setNewRole] = useState("Officer")

  return (
    <div className="h-full">
      <Card className="border border-border/60 shadow-md bg-card rounded-2xl h-full">
        <CardContent className="p-6 h-full">
          <div className="flex gap-6 h-full">
            {/* Sidebar Navigation */}
            <div className="w-52 flex-shrink-0">
              <div className="space-y-1.5">
                {settingsTabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all text-sm",
                        activeTab === tab.id
                          ? "bg-accent text-primary font-semibold border border-primary/20"
                          : "text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 border-l border-border pl-6 overflow-y-auto">
              {activeTab === "general" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-foreground">System Information</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Model Version</span>
                      <span className="font-semibold text-foreground">YOLOv8-v2.4.0</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Database Status</span>
                      <span className="font-semibold text-[#34c759]">Connected</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Last Updated</span>
                      <span className="font-semibold text-foreground">Jan 27, 2026</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">System Uptime</span>
                      <span className="font-semibold text-foreground">15 days, 8 hours</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "ai-model" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-foreground">AI Performance</h2>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">Detection Confidence Threshold</span>
                        <span className="text-sm font-semibold text-primary">{confidenceThreshold[0]}%</span>
                      </div>
                      <Slider
                        value={confidenceThreshold}
                        onValueChange={setConfidenceThreshold}
                        max={100}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Hardware Acceleration (GPU)</span>
                      <span className="font-semibold text-primary">ENABLED</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Processing Speed</span>
                      <span className="font-semibold text-foreground">~30 FPS</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Model Accuracy</span>
                      <span className="font-semibold text-[#34c759]">98.5%</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "users" && (
                <div className="space-y-6">
                  {/* Header with Super-Admin badge */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground">Access Management</h2>
                      <p className="text-sm text-muted-foreground mt-1">Manage authorized officer credentials and access</p>
                    </div>
                    <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg">
                      <Shield className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">Super-Admin</span>
                    </div>
                  </div>

                  {/* Create New Officer Form */}
                  {showCreateForm ? (
                    <div className="bg-secondary/50 rounded-xl p-5 border border-border">
                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                        <UserCog className="w-5 h-5 text-primary" />
                        Create New Officer Account
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Full Name</label>
                          <Input
                            placeholder="Enter officer's full name"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="h-11 bg-card border-border rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Username</label>
                          <Input
                            placeholder="Assign unique username"
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                            className="h-11 bg-card border-border rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Initial Password</label>
                          <Input
                            type="password"
                            placeholder="Assign initial password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="h-11 bg-card border-border rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Role</label>
                          <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="w-full h-11 bg-card border border-border rounded-lg px-3 text-foreground"
                          >
                            <option value="Officer">Officer</option>
                            <option value="Sergeant">Sergeant</option>
                            <option value="Inspector">Inspector</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-5">
                        <Button 
                          className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium"
                          onClick={() => setShowCreateForm(false)}
                        >
                          Create Officer Account
                        </Button>
                        <Button 
                          variant="outline" 
                          className="rounded-lg bg-transparent"
                          onClick={() => setShowCreateForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button 
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-medium flex items-center gap-2"
                      onClick={() => setShowCreateForm(true)}
                    >
                      <Plus className="w-5 h-5" />
                      Create New Officer Account
                    </Button>
                  )}

                  {/* Officers List */}
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Authorized Officers</h3>
                    <div className="space-y-2">
                      {officers.map((officer) => (
                        <div key={officer.id} className="flex items-center justify-between py-4 px-4 bg-secondary/30 rounded-xl border border-border/50">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{officer.name}</p>
                              <p className="text-sm text-muted-foreground">@{officer.username} &bull; {officer.role}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#34c759]/10 text-[#34c759]">
                                {officer.status}
                              </span>
                              <p className="text-xs text-muted-foreground mt-1">Last login: {officer.lastLogin}</p>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="gap-2">
                                  <Key className="w-4 h-4" />
                                  Reset Password
                                </DropdownMenuItem>
                                <DropdownMenuItem className="gap-2">
                                  <UserCog className="w-4 h-4" />
                                  Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem className="gap-2 text-destructive">
                                  <Users className="w-4 h-4" />
                                  Deactivate Account
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Password Management Info */}
                  <div className="bg-accent/50 rounded-xl p-4 border border-primary/20">
                    <div className="flex items-start gap-3">
                      <Key className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">Password Management</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Officers can update their passwords through their profile settings. If an officer forgets their password, 
                          use the &quot;Reset Password&quot; option above to generate a new temporary password for them.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Logout */}
                  <div className="pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      className="w-full h-12 rounded-xl border-destructive text-destructive hover:bg-destructive hover:text-primary-foreground bg-transparent font-medium"
                      onClick={() => window.location.href = '/'}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Log Out
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
