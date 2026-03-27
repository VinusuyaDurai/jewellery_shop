import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { User, Package, Heart, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";

const Profile = () => {
  const { user, signOutUser } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return <Navigate to="/user/login" replace />;
  }

  const handleSignOut = async () => {
    await signOutUser();
    toast.success("Signed out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <h1 className="font-display text-4xl font-bold mb-8">My Account</h1>

        <div className="bg-card rounded-lg p-8 shadow-elegant space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">{user.name || "Customer"}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {[
              { icon: Package, label: "Order History", desc: "View past orders", action: () => navigate("/user/orders") },
              { icon: Heart, label: "Wishlist", desc: "Saved items", action: () => navigate("/user/wishlist") },
              { icon: Settings, label: "Settings", desc: "Account settings", action: () => toast.info("Settings coming soon") },
              { icon: LogOut, label: "Sign Out", desc: "Log out of your account", action: handleSignOut },
            ].map(({ icon: Icon, label, desc, action }) => (
              <button key={label} onClick={action} className="flex items-center gap-4 p-4 rounded-lg bg-background hover:bg-accent transition-colors text-left">
                <Icon className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
