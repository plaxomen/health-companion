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
import { PageSkeleton } from "@/components/ui/page-skeleton";

type AppointmentStatus = "upcoming" | "past" | "cancelled";

interface AppointmentForm {
  providerName: string;
  specialty: string;
  location: string;
  dateTime: string;
  status: AppointmentStatus;
  notes: string;
}

interface FormErrors {
  providerName?: string;
  specialty?: string;
  location?: string;
  dateTime?: string;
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

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <span
      id={id}
      role="alert"
      aria-live="polite"
      className="text-xs text-destructive min-h-[1rem] block"
    >
      {message ?? ""}
    </span>
  );
}

export default function Appointments() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AppointmentForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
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
    setErrors({});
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
    setErrors({});
    setEditingId(apt.id);
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.providerName.trim()) next.providerName = "Provider name is required.";
    if (!form.specialty.trim()) next.specialty = "Specialty is required.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.dateTime) next.dateTime = "Date and time are required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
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

  if (isLoading) return <PageSkeleton cards={6} columns="md:grid-cols-2 lg:grid-cols-3" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as AppointmentStatus | "all")}
          >
            <SelectTrigger className="w-36" aria-label="Filter by status">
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

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setErrors({}); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Appointment" : "New Appointment"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1">
              <Label htmlFor="apt-provider">Provider Name *</Label>
              <Input
                id="apt-provider"
                value={form.providerName}
                aria-describedby="apt-provider-err"
                aria-invalid={!!errors.providerName}
                onChange={(e) => {
                  setForm((f) => ({ ...f, providerName: e.target.value }));
                  if (errors.providerName) setErrors((er) => ({ ...er, providerName: undefined }));
                }}
                placeholder="Dr. Jane Smith"
              />
              <FieldError id="apt-provider-err" message={errors.providerName} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="apt-specialty">Specialty *</Label>
              <Input
                id="apt-specialty"
                value={form.specialty}
                aria-describedby="apt-specialty-err"
                aria-invalid={!!errors.specialty}
                onChange={(e) => {
                  setForm((f) => ({ ...f, specialty: e.target.value }));
                  if (errors.specialty) setErrors((er) => ({ ...er, specialty: undefined }));
                }}
                placeholder="Primary Care"
              />
              <FieldError id="apt-specialty-err" message={errors.specialty} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="apt-location">Location *</Label>
              <Input
                id="apt-location"
                value={form.location}
                aria-describedby="apt-location-err"
                aria-invalid={!!errors.location}
                onChange={(e) => {
                  setForm((f) => ({ ...f, location: e.target.value }));
                  if (errors.location) setErrors((er) => ({ ...er, location: undefined }));
                }}
                placeholder="123 Main St"
              />
              <FieldError id="apt-location-err" message={errors.location} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="apt-datetime">Date & Time *</Label>
              <Input
                id="apt-datetime"
                type="datetime-local"
                value={form.dateTime}
                aria-describedby="apt-datetime-err"
                aria-invalid={!!errors.dateTime}
                onChange={(e) => {
                  setForm((f) => ({ ...f, dateTime: e.target.value }));
                  if (errors.dateTime) setErrors((er) => ({ ...er, dateTime: undefined }));
                }}
              />
              <FieldError id="apt-datetime-err" message={errors.dateTime} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="apt-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as AppointmentStatus }))
                }
              >
                <SelectTrigger id="apt-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="apt-notes">Notes</Label>
              <Input
                id="apt-notes"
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
