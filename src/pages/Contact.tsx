import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll get back to you soon.");
    setName(""); setEmail(""); setMessage("");
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent("Hi, I'm interested in your jewelry collection.")}`, "_blank");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <div className="text-center mb-12 space-y-3">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-primary">Get in Touch</p>
          <h1 className="font-display text-4xl font-bold">Contact Us</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto">
          {/* Info */}
          <div className="space-y-8">
            <div className="space-y-6">
              {[
                { icon: Phone, label: "Phone", value: "+91 98765 43210" },
                { icon: Mail, label: "Email", value: "info@ballujewellery.com" },
                { icon: MapPin, label: "Address", value: "123 Jewellers Street, Hyderabad, Telangana 500001" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10"><Icon className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
                    <p className="font-semibold">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="gold" size="lg" onClick={openWhatsApp} className="w-full">
              <MessageCircle className="h-4 w-4 mr-2" /> Chat on WhatsApp
            </Button>

            {/* Map */}
            <div className="rounded-lg overflow-hidden h-64 bg-muted">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3807.5!2d78.47!3d17.38!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDIyJzQ4LjAiTiA3OMKwMjgnMTIuMCJF!5e0!3m2!1sen!2sin!4v1"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy"
                title="Ballu Jewellery Location"
              />
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card rounded-lg p-8 shadow-elegant space-y-4">
            <h2 className="font-display text-2xl font-bold mb-4">Send a Message</h2>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="How can we help you?" />
            </div>
            <Button variant="gold" size="lg" className="w-full" type="submit">Send Message</Button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Contact;
