import { useState } from "react";
import {
  useListAppointments,
  useCreateAppointment,
  useUpdateAppointment,
  useDeleteAppointment,
  getListAppointmentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin, Plus, Pencil, Trash2, User } from "lucide-react";
import { toast } from "sonner";

type AppointmentStatus = "upcoming" | "past" | "cancelled";

interface AppointmentForm {
  providerName: string;
  specialty: string;
  location: string;
  dateTime: string;
  status: AppointmentStatus;
  notes: string;
}

const EMPTY_FORM: AppointmentForm = {
  providerName: "",
  specialty: "",
  location: "",
  dateTime: "",
  status: "upcoming",
  notes: "",
};

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  upcoming: "bg-green-100 text-green-800",
  past: "bg-gray-100 text-gray-600",
  cancelled: "bg-red-100 text-red-700",
};

export default function Appointments() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AppointmentForm>(EMPTY_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: appointments = [], isLoading } = useListAppointments(
    statusFilter !== "all" ? { status: statusFilter } : undefined,
  );
  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();
  const deleteMutation = useDeleteAppointment();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (apt: (typeof appointments)[number]) => {
    setForm({
      providerName: apt.providerName,
      specialty: apt.specialty,
      location: apt.location,
      dateTime: format(new Date(apt.dateTime), "yyyy-MM-dd'T'HH:mm"),
      status: apt.status as AppointmentStatus,
      notes: apt.notes ?? "",
    });
    setEditingId(apt.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.providerName || !form.specialty || !form.location || !form.dateTime) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const payload = {
      ...form,
      dateTime: form.dateTime,
      notes: form.notes || undefined,
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast.success("Appointment updated.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to update appointment."),
        },
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast.success("Appointment created.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to create appointment."),
        },
      );
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Appointment deleted.");
          setDeleteConfirmId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete appointment."),
      },
    );
  };

  if (isLoading) return <div className="p-6">Loading appointments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as AppointmentStatus | "all")}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="past">Past</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1" />
            Add Appointment
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {appointments.map((apt) => (
          <Card key={apt.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-start">
                <span className="font-semibold">{apt.specialty}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full capitalize ${STATUS_COLORS[apt.status as AppointmentStatus]}`}
                >
                  {apt.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <User className="w-4 h-4 mr-2 shrink-0" />
                {apt.providerName}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <CalendarIcon className="w-4 h-4 mr-2 shrink-0" />
                {format(new Date(apt.dateTime), "MMM d, yyyy")}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="w-4 h-4 mr-2 shrink-0" />
                {format(new Date(apt.dateTime), "h:mm a")}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2 shrink-0" />
                {apt.location}
              </div>
              {apt.notes && (
                <p className="text-sm text-muted-foreground italic">
                  {apt.notes}
                </p>
              )}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => openEdit(apt)}
                >
                  <Pencil className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  aria-label="Delete appointment"
                  onClick={() => setDeleteConfirmId(apt.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {appointments.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg">
            No appointments found. Click "Add Appointment" to schedule one.
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Appointment" : "New Appointment"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Provider Name *</Label>
              <Input
                value={form.providerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, providerName: e.target.value }))
                }
                placeholder="Dr. Jane Smith"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Specialty *</Label>
              <Input
                value={form.specialty}
                onChange={(e) =>
                  setForm((f) => ({ ...f, specialty: e.target.value }))
                }
                placeholder="Primary Care"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Location *</Label>
              <Input
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder="123 Main St"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Date & Time *</Label>
              <Input
                type="datetime-local"
                value={form.dateTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dateTime: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as AppointmentStatus }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Notes</Label>
              <Input
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Optional notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                createMutation.isPending || updateMutation.isPending
              }
            >
              {editingId !== null ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={() => setDeleteConfirmId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Appointment</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this appointment? This cannot be
            undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleteConfirmId !== null && handleDelete(deleteConfirmId)
              }
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
