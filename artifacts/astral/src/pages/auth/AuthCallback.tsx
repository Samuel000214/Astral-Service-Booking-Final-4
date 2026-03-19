import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { user, isLoading, checkSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await checkSession();
      } catch (err) {
        console.error("Callback error:", err);
        setError("Authentication failed. Please try signing in again.");
      }
    };
    handleCallback();
  }, [checkSession]);

  useEffect(() => {
    if (!isLoading && user) {
      setLocation(`/dashboard/${user.role}`);
    } else if (!isLoading && !user && !error) {
      setError("No user session found.");
    }
  }, [user, isLoading, setLocation, error]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <div className="bg-white rounded-2xl border border-border p-8 max-w-sm text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-xl font-bold">!</span>
          </div>
          <h2 className="text-lg font-bold mb-2">Sign-In Failed</h2>
          <p className="text-sm text-muted-foreground mb-6">{error}</p>
          <a
            href="/login"
            className="inline-block px-6 py-2.5 bg-primary text-white font-bold rounded-full text-sm hover:bg-primary/90 transition-colors"
          >
            Back to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-sm text-muted-foreground font-medium">Completing sign-in...</p>
      </div>
    </div>
  );
}
