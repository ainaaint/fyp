import React, { useState } from 'react';
import { Key, Copy, Check, X, ChevronDown } from 'lucide-react';
// Import your shared Button component - adjust the path if your Button is elsewhere
import { Button } from "./ui/button"; 


// This defines what the "Props" are, fixing the officerName/isOpen/onClose errors
interface ResetPasswordModalProps {
  officerName: string;
  username: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ResetPasswordModal = ({ officerName, isOpen, username, onSuccess, onClose }: ResetPasswordModalProps) => {
  const [tempPassword, setTempPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [ISUPDATING, setIsUpdating] = useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      setTempPassword('');
      setCopied(false);
    }
  }, [isOpen]);

  // 4. ADDED THE HANDLEFINISH FUNCTION TO TALK TO THE DATABASE
  const handleFinish = async () => {
    if (!tempPassword) {
      onClose();
      return;
    }

    setIsUpdating(true); // START LOADING
    try {
      const response = await fetch('http://127.0.0.1:8000/admin/reset_user_password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username,         // SENDING THE USERNAME
          new_password: tempPassword  // SENDING THE NEW PASSWORD
        }),
      });

      if (response.ok) {
        onSuccess(); // REFRESHES THE ADMIN LIST (TURNS BADGE GREEN)
        onClose();   // CLOSES MODAL
      } else {
        alert("Failed to update database.");
      }
    } catch (error) {
      console.error("Error updating password:", error);
    } finally {
      setIsUpdating(false); // STOP LOADING
    }
  };

  const generateTempPassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let result = "TRF-"; 
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setTempPassword(result);
  };

  const handleCopy = () => {
    if (tempPassword) {
      navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border w-full max-w-md p-6 rounded-2xl shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2 text-primary">
            <Key className="w-5 h-5" />
            <h3 className="font-semibold text-lg">Reset Password</h3>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          Generating a new temporary password for <span className="text-foreground font-medium">{officerName}</span>. 
          The officer will be required to change this upon their next login.
        </p>

        {!tempPassword ? (
          <Button 
            onClick={generateTempPassword}
            className="w-full bg-primary hover:bg-primary/90 h-11 text-primary-foreground font-medium rounded-lg"
          >
            Generate Temporary Password
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="relative group">
              <div className="w-full h-12 bg-muted/50 border border-dashed border-primary/50 rounded-lg flex items-center justify-center font-mono text-xl tracking-wider text-primary">
                {tempPassword}
              </div>
              <button 
                onClick={handleCopy}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-card border border-border rounded-md hover:bg-accent transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-center text-destructive animate-pulse font-medium">
              Warning: This password will not be shown again. Please copy it now.
            </p>
            <Button 
              variant="outline" 
              onClick={handleFinish} 
              disabled={ISUPDATING}
              className="w-full h-11 rounded-lg border-border hover:bg-accent"
            >
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordModal;