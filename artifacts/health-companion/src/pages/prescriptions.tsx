import { useState } from "react";
import {
  useListPrescriptions,
  useCreatePrescription,
  useUpdatePrescription,
  useDeletePrescription,
  useRequestRefill,
  useUpdatePrescriptionReminders,
  useGetAdherenceSummary,
  getListPrescriptionsQueryKey,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import {
  Pill,
  Calendar,
  Repeat,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Bell,
  X,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/ui/page-skeleton";

type PrescriptionStatus = "active" | "past";

interface PrescriptionForm {
  medicationName: string;
  dosage: string;
  frequency: string;
  prescriber: string;
  startDate: string;
  endDate: string;
  status: PrescriptionStatus;
  refillsRemaining: string;
}

interface RxFormErrors {
  medicationName?: string;
  dosage?: string;
  frequency?: string;
  prescriber?: string;
  startDate?: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <span id={id} role="alert" aria-live="polite" className="text-xs text-destructive min-h-[1rem] block">
      {message ?? ""}
    </span>
  );
}

const EMPTY_FORM: PrescriptionForm = {
  medicationName: "",
  dosage: "",
  frequency: "",
  prescriber: "",
  startDate: "",
  endDate: "",
  status: "active",
  refillsRemaining: "0",
};

export default function Prescriptions() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<PrescriptionStatus | "all">(
    "all",
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PrescriptionForm>(EMPTY_FORM);
  const [rxErrors, setRxErrors] = useState<RxFormErrors>({});
  const [reminderDialogId, setReminderDialogId] = useState<number | null>(null);
  const [reminderTimes, setReminderTimes] = useState<string[]>([]);
  const [newReminderTime, setNewReminderTime] = useState("08:00");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: prescriptions = [], isLoading } = useListPrescriptions(
    statusFilter !== "all" ? { status: statusFilter } : undefined,
  );
  const { data: adherenceSummaries = [] } = useGetAdherenceSummary();

  const createMutation = useCreatePrescription();
  const updateMutation = useUpdatePrescription();
  const deleteMutation = useDeletePrescription();
  const refillMutation = useRequestRefill();
  const reminderMutation = useUpdatePrescriptionReminders();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListPrescriptionsQueryKey() });

  const adherenceMap = new Map(
    adherenceSummaries.map((s) => [s.prescriptionId, s.adherenceRate]),
  );

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setRxErrors({});
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (rx: (typeof prescriptions)[number]) => {
    setForm({
      medicationName: rx.medicationName,
      dosage: rx.dosage,
      frequency: rx.frequency,
      prescriber: rx.prescriber,
      startDate: format(new Date(rx.startDate), "yyyy-MM-dd"),
      endDate: rx.endDate ? format(new Date(rx.endDate), "yyyy-MM-dd") : "",
      status: rx.status as PrescriptionStatus,
      refillsRemaining: String(rx.refillsRemaining),
    });
    setRxErrors({});
    setEditingId(rx.id);
    setDialogOpen(true);
  };

  const validateRx = (): boolean => {
    const next: RxFormErrors = {};
    if (!form.medicationName.trim()) next.medicationName = "Medication name is required.";
    if (!form.dosage.trim()) next.dosage = "Dosage is required.";
    if (!form.frequency.trim()) next.frequency = "Frequency is required.";
    if (!form.prescriber.trim()) next.prescriber = "Prescriber is required.";
    if (!form.startDate) next.startDate = "Start date is required.";
    setRxErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validateRx()) return;
    const payload = {
      medicationName: form.medicationName,
      dosage: form.dosage,
      frequency: form.frequency,
      prescriber: form.prescriber,
      startDate: form.startDate,
      endDate: form.endDate || undefined,
      status: form.status,
      refillsRemaining: parseInt(form.refillsRemaining, 10) || 0,
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast.success("Prescription updated.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to update prescription."),
        },
      );
    } else {
      createMutation.mutate(
        { data: { ...payload, reminderTimes: [] } },
        {
          onSuccess: () => {
            toast.success("Prescription added.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to add prescription."),
        },
      );
    }
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    deleteMutation.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          toast.success("Prescription deleted.");
          setDeleteId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete prescription."),
      },
    );
  };

  const handleRefill = (id: number) => {
    refillMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Refill requested.");
          invalidate();
        },
        onError: () => toast.error("Failed to request refill."),
      },
    );
  };

  const openReminders = (rx: (typeof prescriptions)[number]) => {
    setReminderDialogId(rx.id);
    setReminderTimes([...(rx.reminderTimes as string[])]);
  };

  const handleSaveReminders = () => {
    if (reminderDialogId === null) return;
    reminderMutation.mutate(
      { id: reminderDialogId, data: { reminderTimes } },
      {
        onSuccess: () => {
          toast.success("Reminder times saved.");
          setReminderDialogId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to save reminders."),
      },
    );
  };

  if (isLoading) return <PageSkeleton cards={6} columns="md:grid-cols-2 lg:grid-cols-3" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) =>
              setStatusFilter(v as PrescriptionStatus | "all")
            }
          >
            <SelectTrigger className="w-32" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="past">Past</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1" />
            Add Prescription
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {prescriptions.map((rx) => {
          const adherenceRate = adherenceMap.get(rx.id);
          return (
            <Card key={rx.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-primary shrink-0" />
                    <span>{rx.medicationName}</span>
                  </div>
                  <Badge
                    variant={rx.status === "active" ? "default" : "secondary"}
                  >
                    {rx.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-base font-medium">{rx.dosage}</div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Repeat className="w-4 h-4 mr-2 shrink-0" />
                  {rx.frequency}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 mr-2 shrink-0" />
                  Refills remaining: {rx.refillsRemaining}
                </div>
                {adherenceRate != null && (
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Activity className="w-3 h-3" />
                        Adherence (30 days)
                      </span>
                      <span
                        className={`font-semibold ${
                          adherenceRate >= 80
                            ? "text-green-600"
                            : adherenceRate >= 50
                              ? "text-yellow-600"
                              : "text-destructive"
                        }`}
                      >
                        {Math.round(adherenceRate)}%
                      </span>
                    </div>
                    <Progress value={adherenceRate} className="h-1.5" />
                  </div>
                )}
                {(rx.reminderTimes as string[]).length > 0 && (
                  <div className="flex items-center text-sm text-muted-foreground flex-wrap gap-1">
                    <Bell className="w-4 h-4 mr-1 shrink-0" />
                    {(rx.reminderTimes as string[]).join(", ")}
                  </div>
                )}
                {rx.lastRefillRequestedAt && (
                  <p className="text-xs text-muted-foreground">
                    Last refill requested:{" "}
                    {format(
                      new Date(rx.lastRefillRequestedAt),
                      "MMM d, yyyy",
                    )}
                  </p>
                )}
                <div className="flex gap-2 pt-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(rx)}
                  >
                    <Pencil className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  {rx.status === "active" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRefill(rx.id)}
                      disabled={refillMutation.isPending}
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      Refill
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openReminders(rx)}
                  >
                    <Bell className="w-3 h-3 mr-1" />
                    Reminders
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label="Delete prescription"
                    onClick={() => setDeleteId(rx.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {prescriptions.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg">
            No prescriptions found.
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setRxErrors({}); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Prescription" : "Add Prescription"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1">
              <Label htmlFor="rx-med">Medication Name *</Label>
              <Input
                id="rx-med"
                value={form.medicationName}
                aria-describedby="rx-med-err"
                aria-invalid={!!rxErrors.medicationName}
                onChange={(e) => {
                  setForm((f) => ({ ...f, medicationName: e.target.value }));
                  if (rxErrors.medicationName) setRxErrors((er) => ({ ...er, medicationName: undefined }));
                }}
                placeholder="Lisinopril"
              />
              <FieldError id="rx-med-err" message={rxErrors.medicationName} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="rx-dosage">Dosage *</Label>
                <Input
                  id="rx-dosage"
                  value={form.dosage}
                  aria-describedby="rx-dosage-err"
                  aria-invalid={!!rxErrors.dosage}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, dosage: e.target.value }));
                    if (rxErrors.dosage) setRxErrors((er) => ({ ...er, dosage: undefined }));
                  }}
                  placeholder="10mg"
                />
                <FieldError id="rx-dosage-err" message={rxErrors.dosage} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="rx-refills">Refills Remaining</Label>
                <Input
                  id="rx-refills"
                  type="number"
                  min="0"
                  value={form.refillsRemaining}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      refillsRemaining: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rx-freq">Frequency *</Label>
              <Input
                id="rx-freq"
                value={form.frequency}
                aria-describedby="rx-freq-err"
                aria-invalid={!!rxErrors.frequency}
                onChange={(e) => {
                  setForm((f) => ({ ...f, frequency: e.target.value }));
                  if (rxErrors.frequency) setRxErrors((er) => ({ ...er, frequency: undefined }));
                }}
                placeholder="Once daily"
              />
              <FieldError id="rx-freq-err" message={rxErrors.frequency} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rx-prescriber">Prescriber *</Label>
              <Input
                id="rx-prescriber"
                value={form.prescriber}
                aria-describedby="rx-prescriber-err"
                aria-invalid={!!rxErrors.prescriber}
                onChange={(e) => {
                  setForm((f) => ({ ...f, prescriber: e.target.value }));
                  if (rxErrors.prescriber) setRxErrors((er) => ({ ...er, prescriber: undefined }));
                }}
                placeholder="Dr. Jane Smith"
              />
              <FieldError id="rx-prescriber-err" message={rxErrors.prescriber} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="rx-start">Start Date *</Label>
                <Input
                  id="rx-start"
                  type="date"
                  value={form.startDate}
                  aria-describedby="rx-start-err"
                  aria-invalid={!!rxErrors.startDate}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, startDate: e.target.value }));
                    if (rxErrors.startDate) setRxErrors((er) => ({ ...er, startDate: undefined }));
                  }}
                />
                <FieldError id="rx-start-err" message={rxErrors.startDate} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="rx-end">End Date</Label>
                <Input
                  id="rx-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, endDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rx-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as PrescriptionStatus }))
                }
              >
                <SelectTrigger id="rx-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {editingId !== null ? "Save Changes" : "Add Prescription"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={reminderDialogId !== null}
        onOpenChange={() => setReminderDialogId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Medication Reminder Times</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex gap-2">
              <Input
                type="time"
                value={newReminderTime}
                onChange={(e) => setNewReminderTime(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={() => {
                  if (
                    newReminderTime &&
                    !reminderTimes.includes(newReminderTime)
                  ) {
                    setReminderTimes((t) =>
                      [...t, newReminderTime].sort(),
                    );
                  }
                }}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {reminderTimes.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No reminder times set.
                </p>
              )}
              {reminderTimes.map((t) => (
                <div
                  key={t}
                  className="flex items-center justify-between p-2 border rounded-md"
                >
                  <span className="text-sm font-medium">{t}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove reminder at ${t}`}
                    onClick={() =>
                      setReminderTimes((prev) => prev.filter((x) => x !== t))
                    }
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReminderDialogId(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveReminders}
              disabled={reminderMutation.isPending}
            >
              Save Reminders
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Prescription</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The prescription and its associated
              adherence logs will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
