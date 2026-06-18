"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Eye, EyeOff, ShieldCheck, ArrowLeft, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [isForgotMode, setIsForgotMode] = useState(false)
  const [forgotUsername, setForgotUsername] = useState("");
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch("http://localhost:8001/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (data.status === "success") {
        localStorage.setItem("userRole", data.role.toLowerCase())
        router.push("/dashboard")
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Backend server is not responding. Check if Terminal 2 is running.")
    }
  }

const handleRequestReset = async () => {
  // 1. Change this to use 'username' since that's what your Input is bound to
  const targetUser = username.trim();
  
  console.log("Checking for user:", targetUser);
  
  if (!targetUser) {
    alert("Please enter your username first.");
    return;
  }

  setIsSubmitting(true);

  try {
    const response = await fetch(`http://localhost:8001/auth/request_reset?username=${targetUser}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {
      alert("Request sent! Notify your Admin.");
      setIsForgotMode(false);
      setUsername(""); // Clear the field for next time
    } else {
      alert("User not found in our database.");
    }
  } catch (error) {
    alert("Backend connection failed. Is Terminal 2 running?");
  } finally {
    // 2. This ensures the button goes back to "Notify Admin" no matter what
    setIsSubmitting(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-card">
        <CardHeader className="text-center pb-2 pt-8">
          <div className="mx-auto mb-4">
            <Image src="/logo.jpg" alt="Traffic Dashboard Logo" width={64} height={64} className="rounded-2xl" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Traffic Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Vehicle Number Plate Detection System</p>
        </CardHeader>
        
        <CardContent className="pt-6 pb-8 px-8">
          {!isForgotMode ? (
            // --- LOGIN FORM ---
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Username</label>
                <Input
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 bg-secondary border-0 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-foreground">Password</label>
                  <button 
                    type="button"
                    onClick={() => setIsForgotMode(true)}
                    className="text-xs text-primary hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 bg-secondary border-0 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl font-medium mt-4">
                Sign In
              </Button>
            </form>
          ) : (
            // --- FORGOT PASSWORD FORM ---
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Username</label>
                <Input
                  type="text"
                  placeholder="Enter your username to reset"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 bg-secondary border-0 rounded-xl"
                />
                <p className="text-[12px] text-muted-foreground px-1">
                  We will notify the Super-Admin to generate a temporary key for you.
                </p>
              </div>
              <div className="flex flex-col gap-3 mt-4">
                <Button 
                  onClick={handleRequestReset} 
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl font-medium flex gap-2"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? "Notifying..." : "Notify Admin"}
                </Button>
                <button 
                  onClick={() => setIsForgotMode(false)}
                  className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-border">
            <div className="flex items-start gap-3 text-sm text-muted-foreground">
              <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <p>
                Access restricted to authorized officers. Credentials assigned by Super-Admin.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}