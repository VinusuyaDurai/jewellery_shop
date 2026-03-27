import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { CalendarDays, Clock, User, Video } from "lucide-react";
import { createAppointment, fetchMyAppointments, AppointmentRecord } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const timeSlots = ["10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];

const statusClass: Record<AppointmentRecord["status"], string> = {
  pending: "text-amber-600",
  confirmed: "text-emerald-600",
  completed: "text-blue-600",
  cancelled: "text-red-600",
};

const Appointments = () => {
  const { user } = useAuth();
  const [date, setDate] = useState<Date | undefined>();
  const [slot, setSlot] = useState("");
  const [type, setType] = useState<"store-visit" | "video-call" | "">("");
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [notes, setNotes] = useState("");
  const [myAppointments, setMyAppointments] = useState<AppointmentRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(false);

  const loadMyAppointments = async () => {
    setIsLoadingList(true);
    try {
      const data = await fetchMyAppointments();
      setMyAppointments(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not load your appointments");
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      loadMyAppointments();
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/user/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !slot || !type || !name || !phone) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await createAppointment({
        type,
        date: date.toISOString().slice(0, 10),
        timeSlot: slot,
        name,
        phone,
        email,
        notes,
      });
      toast.success(type === "video-call" ? "Video consultation booked" : "Store visit booked");
      setDate(undefined);
      setSlot("");
      setType("");
      setPhone("");
      setNotes("");
      await loadMyAppointments();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not book appointment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <p className="font-sans text-xs uppercase tracking-[0.3em] text-primary">Personal Service</p>
            <h1 className="font-display text-4xl font-bold">Book an Appointment</h1>
            <p className="font-body text-lg text-muted-foreground max-w-2xl mx-auto">
              Book a shop visit or a video call consultation to view jewellery designs remotely.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-lg p-6 shadow-card">
                <h3 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-primary" /> Select Date & Time
                </h3>
                <Calendar mode="single" selected={date} onSelect={setDate} disabled={(d) => d < new Date()} className="rounded-md border" />
                {date && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" /> Available Slots
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map((t) => (
                        <Button key={t} variant={slot === t ? "gold" : "outline"} size="sm" onClick={() => setSlot(t)} className="text-xs">
                          {t}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 shadow-card space-y-4">
                <h3 className="font-display text-xl font-semibold mb-2 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" /> Your Details
                </h3>
                <div className="space-y-2">
                  <Label>Appointment Type *</Label>
                  <Select value={type} onValueChange={(v) => setType(v as "store-visit" | "video-call")}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="store-visit">Store Visit</SelectItem>
                      <SelectItem value="video-call">Video Call Consultation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Requirements</Label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Mention jewelry type, budget, special request..." />
                </div>
                <Button variant="gold" size="lg" className="w-full" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Booking..." : "Book Appointment"}
                </Button>
              </form>
            </div>

            <div className="bg-card rounded-lg p-6 shadow-card">
              <h3 className="font-display text-2xl font-semibold mb-4">My Appointments</h3>
              {isLoadingList ? (
                <p className="text-muted-foreground">Loading...</p>
              ) : myAppointments.length === 0 ? (
                <p className="text-muted-foreground">No appointments booked yet.</p>
              ) : (
                <div className="space-y-4">
                  {myAppointments.map((item) => (
                    <div key={item.id} className="rounded-lg bg-background p-4 border border-border space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">
                          {item.type === "video-call" ? "Video Call Consultation" : "Store Visit"}
                        </p>
                        <p className={`text-sm font-semibold capitalize ${statusClass[item.status]}`}>{item.status}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.date} at {item.timeSlot}</p>
                      {item.notes && <p className="text-sm">{item.notes}</p>}
                      {item.type === "video-call" && item.videoCallLink && (
                        <a href={item.videoCallLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
                          <Video className="h-4 w-4" /> Join Video Call
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Appointments;
