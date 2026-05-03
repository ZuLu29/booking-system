"use client";

import { useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const supabase = createClientComponentClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState<"email" | "google" | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithEmail(e: React.FormEvent) {
    e.preventDefault();
    setLoading("email");
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/api/auth/callback` },
    });
    if (error) setError(error.message);
    else setSent(true);
    setLoading(null);
  }

  async function signInWithGoogle() {
    setLoading("google");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/api/auth/callback` },
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to Villa El Dantess</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sent ? (
            <div className="rounded-md bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              Check your email for the sign-in link!
            </div>
          ) : (
            <>
              <form onSubmit={signInWithEmail} className="space-y-3">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
                </div>
                <Button type="submit" className="w-full" disabled={!!loading}>
                  {loading === "email" ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending...</> : "Send Magic Link"}
                </Button>
              </form>

              <div className="relative text-center text-xs text-muted-foreground">
                <span className="bg-card px-2 relative z-10">or</span>
                <div className="absolute inset-0 top-1/2 border-t" />
              </div>

              <Button variant="outline" className="w-full" onClick={signInWithGoogle} disabled={!!loading}>
                {loading === "google" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Continue with Google
              </Button>

              {error && <p className="text-destructive text-xs">{error}</p>}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
