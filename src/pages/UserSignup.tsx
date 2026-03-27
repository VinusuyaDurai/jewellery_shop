import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const UserSignup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, signUp } = useAuth();
  const navigate = useNavigate();

  if (user?.role === "customer") {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp(email, password, name);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 max-w-md">
        <div className="bg-card rounded-lg p-8 shadow-elegant">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold">User Signup</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Create your Ballu Jewellery customer account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            <Button variant="gold" size="lg" className="w-full" type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Create User Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <button className="text-primary font-semibold hover:underline" onClick={() => navigate("/user/login")}>
              User Login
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

export default UserSignup;
