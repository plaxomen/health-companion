import { useState } from "react";
import {
  useListAdherence,
  useGetAdherenceSummary,
  useLogAdherence,
  useListPrescriptions,
  getListAdherenceQueryKey,
  getGetAdherenceSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageSkeleton } from "@/components/ui/page-skeleton";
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
import { CheckCircle2, XCircle, Plus } from "lucide-react";
import { toast } from "sonner";

interface DoseForm {
  prescriptionId: string;
  scheduledDate: string;
  scheduledTime: string;
  skipped: boolean;
  takenAt: string;
}

const EMPTY_FORM: DoseForm = {
  prescriptionId: "",
  scheduledDate: format(new Date(), "yyyy-MM-dd"),
  scheduledTime: "08:00",
  skipped: false,
  takenAt: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
};

export default function Adherence() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<DoseForm>(EMPTY_FORM);

  const { data: logs = [], isLoading: isLoadingLogs } = useListAdherence();
  const { data: summary = [], isLoading: isLoadingSummary } =
    useGetAdherenceSummary();
  const { data: prescriptions = [] } = useListPrescriptions({
    status: "active",
  });
  const logMutation = useLogAdherence();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListAdherenceQueryKey() });
    queryClient.invalidateQueries({
      queryKey: getGetAdherenceSummaryQueryKey(),
    });
  };

  const handleSave = () => {
    if (!form.prescriptionId || !form.scheduledDate || !form.scheduledTime) {
      toast.error("Please fill in all required fields.");
      return;
    }
    logMutation.mutate(
      {
        data: {
          prescriptionId: parseInt(form.prescriptionId, 10),
          scheduledDate: form.scheduledDate,
          scheduledTime: form.scheduledTime,
          skipped: form.skipped,
          takenAt: !form.skipped && form.takenAt ? form.takenAt : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success(form.skipped ? "Dose marked as skipped." : "Dose logged as taken.");
          setDialogOpen(false);
          invalidate();
        },
        onError: () => toast.error("Failed to log dose."),
      },
    );
  };

  if (isLoadingLogs || isLoadingSummary)
    return <PageSkeleton cards={4} columns="md:grid-cols-2" />;

  const overallRate =
    summary.length > 0
      ? Math.round(
          summary.reduce((sum, s) => sum + s.adherenceRate, 0) / summary.length,
        )
      : null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Medication Adherence</h1>
        <Button onClick={() => { setForm(EMPTY_FORM); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" />
          Log Dose
        </Button>
      </div>

      {overallRate != null && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-primary mb-1">
                Overall Adherence Rate
              </h2>
              <p className="text-sm text-muted-foreground">Last 30 days</p>
            </div>
            <div className="text-4xl font-bold text-primary">{overallRate}%</div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Logs</h2>
          <div className="space-y-3">
            {logs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 border rounded-lg bg-card"
              >
                <div>
                  <div className="font-medium text-sm">
                    {format(new Date(log.scheduledDate), "MMM d, yyyy")} •{" "}
                    {log.scheduledTime}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Prescription ID: {log.prescriptionId}
                  </div>
                </div>
                <div>
                  {log.skipped ? (
                    <div className="flex items-center text-destructive text-sm font-medium">
                      <XCircle className="w-4 h-4 mr-1" />
                      Skipped
                    </div>
                  ) : (
                    <div className="flex items-center text-green-600 text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Taken
                    </div>
                  )}
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-center py-6 text-muted-foreground border rounded-lg">
                No adherence logs recorded.
              </div>
            )}
          </div>
        </div>

        {summary.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">By Prescription</h2>
            <div className="space-y-3">
              {summary.map((s) => (
                <Card key={s.prescriptionId}>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-sm flex justify-between">
                      <span>{s.medicationName}</span>
                      <span className="font-bold">
                        {Math.round(s.adherenceRate)}%
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="w-full bg-secondary rounded-full h-2 mt-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${s.adherenceRate}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-2">
                      <span>Taken: {s.totalTaken}</span>
                      <span>Skipped: {s.totalSkipped}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log a Dose</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Medication *</Label>
              <Select
                value={form.prescriptionId}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, prescriptionId: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select prescription..." />
                </SelectTrigger>
                <SelectContent>
                  {prescriptions.map((rx) => (
                    <SelectItem key={rx.id} value={String(rx.id)}>
                      {rx.medicationName} — {rx.dosage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Scheduled Date *</Label>
                <Input
                  type="date"
                  value={form.scheduledDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, scheduledDate: e.target.value }))
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Scheduled Time *</Label>
                <Input
                  type="time"
                  value={form.scheduledTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, scheduledTime: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select
                value={form.skipped ? "skipped" : "taken"}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, skipped: v === "skipped" }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="taken">Taken</SelectItem>
                  <SelectItem value="skipped">Skipped</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {!form.skipped && (
              <div className="grid gap-1.5">
                <Label>Taken At</Label>
                <Input
                  type="datetime-local"
                  value={form.takenAt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, takenAt: e.target.value }))
                  }
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={logMutation.isPending}>
              Save Log
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
