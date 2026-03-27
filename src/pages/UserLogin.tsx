import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { forgotPasswordApi, resetPasswordApi } from "@/lib/api";

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  if (user?.role === "customer") {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const sendResetCode = async () => {
    if (!resetEmail) {
      toast.error("Enter your email");
      return;
    }
    setIsResetSubmitting(true);
    try {
      const response = await forgotPasswordApi(resetEmail, "user");
      if (response.resetCode) {
        toast.success(`Reset code: ${response.resetCode}`);
      } else {
        toast.success(response.message || "If account exists, reset code is sent");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not send reset code");
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || !resetCode || !newPassword) {
      toast.error("Enter email, code and new password");
      return;
    }
    setIsResetSubmitting(true);
    try {
      const response = await resetPasswordApi(resetEmail, resetCode, newPassword, "user");
      toast.success(response.message || "Password reset successful");
      setShowForgotPassword(false);
      setResetCode("");
      setNewPassword("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not reset password");
    } finally {
      setIsResetSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 max-w-md">
        <div className="bg-card rounded-lg p-8 shadow-elegant">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold">User Login</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Sign in to your Ballu Jewellery customer account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            <Button variant="gold" size="lg" className="w-full" type="submit" disabled={loading}>
              {loading ? "Please wait..." : "User Sign In"}
            </Button>
          </form>
          <p className="text-right text-sm mt-3">
            <button className="text-primary font-semibold hover:underline" onClick={() => { setShowForgotPassword((s) => !s); setResetEmail(email); }}>
              Forgot Password?
            </button>
          </p>

          {showForgotPassword && (
            <form className="mt-4 border border-border rounded-md p-4 space-y-3" onSubmit={handleResetPassword}>
              <p className="font-semibold text-sm">Reset User Password</p>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
              </div>
              <div className="flex gap-2">
                <Input placeholder="6-digit reset code" value={resetCode} onChange={(e) => setResetCode(e.target.value)} />
                <Button type="button" variant="outline" onClick={sendResetCode} disabled={isResetSubmitting}>
                  Send Code
                </Button>
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required />
              </div>
              <Button variant="gold" className="w-full" type="submit" disabled={isResetSubmitting}>
                {isResetSubmitting ? "Please wait..." : "Reset Password"}
              </Button>
            </form>
          )}

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{" "}
            <button className="text-primary font-semibold hover:underline" onClick={() => navigate("/user/signup")}>
              User Signup
            </button>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            Managing the store?{" "}
            <button className="text-primary font-semibold hover:underline" onClick={() => navigate("/admin/login")}>
              Admin Login
            </button>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default UserLogin;
