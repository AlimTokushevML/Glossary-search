'use client';
import { useState } from "react";
import  Link  from "next/link";;
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Sign in attempt:", { email, rememberMe });
    setError(null);
    setPending(true);
    authClient.signIn.email(
        {
            email: email,
            password: password,
            callbackURL: "/",
        },
        {
            onSuccess: () => {
                setPending(false);
                console.log("Sign in successfully")
                redirect("/");
            },
            onError: ({error}) => {
                setPending(false);
                setError(error.message);
                console.error("Sign in error:", error)
            }
        }
    )
  };
  const onSocial = (provider: "github" | "google") => {
      setError(null);
      setPending(true);
      authClient.signIn.social({
        provider: provider,
        callbackURL: "/"
      },
    
    
  
        {
          onSuccess: () => {
            setPending(false);
           
          },
          onError: ({ error }) => {
            setError(error.message);
          },
        }
      );
    };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md space-y-12">
          {/* Logo/Brand */}
          <div className="space-y-2">
            <h1 className="text-h1 font-serif">Sign In</h1>
            <p className="text-sm tracking-wide uppercase text-muted-foreground">
              Access your account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label 
                  htmlFor="email" 
                  className="text-xs uppercase tracking-[0.15em] font-medium"
                >
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 border-2 border-foreground/30 focus:border-foreground rounded-[2px] bg-background text-foreground"
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label 
                  htmlFor="password"
                  className="text-xs uppercase tracking-[0.15em] font-medium"
                >
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 border-2 border-foreground/30 focus:border-foreground rounded-[2px] bg-background text-foreground"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="border-2 border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background"
                />
                <Label
                  htmlFor="remember"
                  className="text-sm font-light cursor-pointer"
                >
                  Remember me
                </Label>
              </div>
              <Link
                href="/forgot-password"
                className="text-sm font-light hover:underline transition-fast"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit button */}
            <Button disabled={pending} type="submit" className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          {/* Sign up link */}
          <div className="text-center space-y-4 pt-8 border-t border-border">
            <p className="text-sm font-light">
              Don't have an account?{" "}
              <Link
                href="/auth/sign-up"
                className="font-medium hover:underline transition-fast"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Visual element */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground text-background items-center justify-center p-16">
        <div className="max-w-lg space-y-8">
          <h2 className="text-hero font-serif leading-tight">
            Welcome Back
          </h2>
          <p className="text-xl font-light leading-relaxed tracking-wide">
             Sign in to continue exploring a world of creativity and insiparion.
          </p>
          <div className="pt-8 space-y-4">
            <div className="h-px bg-background/20" />
            <p className="text-sm uppercase tracking-[0.15em]">
              {new Date().getFullYear()}  © MuseData. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;