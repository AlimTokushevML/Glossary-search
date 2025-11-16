'use client'
import { useState } from "react";
import  Link  from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      console.error("Passwords do not match");
      return;
    }
    console.log("Sign up attempt:", formData);
     setError(null);
        setPending(true);
        authClient.signUp.email(
            {
                name: formData.name,
                email: formData.email,
                password: formData.password,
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
                    console.error("Sign up error:", error)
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
      {/* Left side - Visual element */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground text-background items-center justify-center p-16">
        <div className="max-w-lg space-y-8">
          <h2 className="text-hero font-serif leading-tight">
            Join Us
          </h2>
          <p className="text-xl font-light leading-relaxed tracking-wide">
            Experience premium creativity crafted for modern professionals.
          </p>
          <div className="pt-8 space-y-4">
            <div className="h-px bg-background/20" />
            <p className="text-sm uppercase tracking-[0.15em]">
              Premium Access
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md space-y-12">
          {/* Logo/Brand */}
          <div className="space-y-2">
            <h1 className="text-h1 font-serif">Create Account</h1>
            <p className="text-sm tracking-wide uppercase text-muted-foreground">
              Start your journey
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label 
                  htmlFor="name" 
                  className="text-xs uppercase tracking-[0.15em] font-medium"
                >
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className="h-12 border-2 border-foreground/30 focus:border-foreground rounded-[2px] bg-background text-foreground"
                  placeholder="John Doe"
                  required
                />
              </div>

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
                  value={formData.email}
                  onChange={handleChange}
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
                  value={formData.password}
                  onChange={handleChange}
                  className="h-12 border-2 border-foreground/30 focus:border-foreground rounded-[2px] bg-background text-foreground"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label 
                  htmlFor="confirmPassword"
                  className="text-xs uppercase tracking-[0.15em] font-medium"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="h-12 border-2 border-foreground/30 focus:border-foreground rounded-[2px] bg-background text-foreground"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start space-x-2">
              <Checkbox
                id="terms"
                checked={agreedToTerms}
                onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                className="border-2 border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background mt-0.5"
                required
              />
              <Label
                htmlFor="terms"
                className="text-sm font-light leading-relaxed cursor-pointer"
              >
                I agree to the{" "}
                <Link href="/terms" className="font-medium hover:underline">
                  Terms & Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-medium hover:underline">
                  Privacy Policy
                </Link>
              </Label>
            </div>

            {/* Submit button */}
            <Button disabled={pending || !agreedToTerms} type="submit" className="w-full" size="lg">
              Create Account
            </Button>
          </form>

          {/* Sign in link */}
          <div className="text-center space-y-4 pt-8 border-t border-border">
            <p className="text-sm font-light">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-medium hover:underline transition-fast"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;