import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Mail, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { forgotPassword } from "@/lib/api";

type Variant = "customer" | "admin";

export default function ForgotPasswordPage({ variant }: { variant: Variant }) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const { toast } = useToast();

  const loginPath = variant === "customer" ? "/customer/login" : "/admin/login";
  const resetBase = "/reset-password";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    setDevToken(null);

    try {
      const res = await forgotPassword(email.trim());
      setDone(true);
      if (res.resetToken) {
        setDevToken(res.resetToken);
        toast({
          title: "Reset link ready",
          description:
            "Your server returned a token for testing. Use the button below to open the reset page.",
        });
      } else {
        toast({
          title: "Check your email",
          description: res.message,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-card-hover p-8 sm:p-10 border border-border/50">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="gradient-primary p-2 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">SmartMart</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-foreground">Forgot password</h2>
            <p className="text-muted-foreground mt-2">
              {variant === "admin"
                ? "Enter your admin email. We’ll send reset instructions if an account exists."
                : "Enter your email. We’ll send reset instructions if an account exists."}
            </p>
          </div>

          {done && !error ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                If an account exists for that email, you can complete reset using the link from your
                email (when configured). In development, the server may return a token below.
              </p>
              {devToken && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground text-center">
                    Dev mode: open reset page with this token.
                  </p>
                  <Button asChild className="w-full" variant="default">
                    <Link
                      to={`${resetBase}?token=${encodeURIComponent(devToken)}`}
                      className="flex items-center justify-center gap-2"
                    >
                      Continue to set new password
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
              <Button asChild variant="outline" className="w-full">
                <Link to={loginPath}>Back to sign in</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 gradient-primary text-primary-foreground font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Sending…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center">
                    Send reset link
                    <ArrowRight className="h-5 w-5" />
                  </span>
                )}
              </Button>
            </form>
          )}

          <div className="mt-8 text-center">
            <Link
              to={loginPath}
              className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {variant === "admin" ? "admin " : ""}login
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
