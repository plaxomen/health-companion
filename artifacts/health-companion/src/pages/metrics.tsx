import { useState } from "react";
import {
  useListMetrics,
  useCreateMetric,
  useDeleteMetric,
  getListMetricsQueryKey,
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
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/ui/page-skeleton";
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

type MetricType = "blood_pressure" | "weight" | "blood_sugar" | "heart_rate";

const METRIC_LABELS: Record<MetricType, string> = {
  blood_pressure: "Blood Pressure",
  weight: "Weight",
  blood_sugar: "Blood Sugar",
  heart_rate: "Heart Rate",
};

const METRIC_UNITS: Record<MetricType, string> = {
  blood_pressure: "mmHg",
  weight: "lbs",
  blood_sugar: "mg/dL",
  heart_rate: "bpm",
};

interface MetricForm {
  type: MetricType;
  value: string;
  value2: string;
  unit: string;
  recordedAt: string;
}

const EMPTY_FORM: MetricForm = {
  type: "weight",
  value: "",
  value2: "",
  unit: METRIC_UNITS["weight"],
  recordedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
};

export default function Metrics() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<MetricForm>(EMPTY_FORM);
  const [selectedType, setSelectedType] = useState<MetricType | "all">("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: metrics = [], isLoading } = useListMetrics(
    selectedType !== "all" ? { type: selectedType } : undefined,
  );
  const createMutation = useCreateMetric();
  const deleteMutation = useDeleteMetric();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListMetricsQueryKey() });

  const handleTypeChange = (type: MetricType) => {
    setForm((f) => ({
      ...f,
      type,
      unit: METRIC_UNITS[type],
      value2: "",
    }));
  };

  const handleSave = () => {
    if (!form.value || !form.recordedAt) {
      toast.error("Please fill in the value and date/time.");
      return;
    }
    const payload = {
      type: form.type,
      value: parseFloat(form.value),
      value2: form.type === "blood_pressure" && form.value2 ? parseFloat(form.value2) : undefined,
      unit: form.unit,
      recordedAt: form.recordedAt,
    };
    createMutation.mutate(
      { data: payload },
      {
        onSuccess: () => {
          toast.success("Metric logged.");
          setDialogOpen(false);
          invalidate();
        },
        onError: () => toast.error("Failed to log metric."),
      },
    );
  };

  const handleDelete = () => {
    if (deleteConfirmId === null) return;
    deleteMutation.mutate(
      { id: deleteConfirmId },
      {
        onSuccess: () => {
          toast.success("Metric deleted.");
          setDeleteConfirmId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete metric."),
      },
    );
  };

  const metricsByType = metrics.reduce(
    (acc, metric) => {
      if (!acc[metric.type]) acc[metric.type] = [];
      acc[metric.type].push({
        ...metric,
        dateFormatted: format(new Date(metric.recordedAt), "MMM d"),
      });
      return acc;
    },
    {} as Record<string, (typeof metrics[number] & { dateFormatted: string })[]>,
  );

  Object.keys(metricsByType).forEach((key) => {
    metricsByType[key].sort(
      (a, b) =>
        new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime(),
    );
  });

  if (isLoading) return <PageSkeleton cards={4} columns="md:grid-cols-2" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">
          Health Metrics Tracker
        </h1>
        <div className="flex items-center gap-2">
          <Select
            value={selectedType}
            onValueChange={(v) => setSelectedType(v as MetricType | "all")}
          >
            <SelectTrigger className="w-40" aria-label="Filter by metric type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {(Object.keys(METRIC_LABELS) as MetricType[]).map((t) => (
                <SelectItem key={t} value={t}>
                  {METRIC_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Log Metric
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {Object.entries(metricsByType).map(([type, data]) => (
          <Card key={type} className="overflow-hidden">
            <CardHeader className="pb-2 bg-muted/30">
              <CardTitle className="text-lg">
                {METRIC_LABELS[type as MetricType] ?? type.replace("_", " ")}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({METRIC_UNITS[type as MetricType] ?? ""})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="hsl(var(--muted))"
                    />
                    <XAxis
                      dataKey="dateFormatted"
                      tick={{
                        fontSize: 11,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{
                        fontSize: 11,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                      tickLine={false}
                      axisLine={false}
                      domain={["auto", "auto"]}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "hsl(var(--primary))" }}
                      activeDot={{ r: 5 }}
                    />
                    {type === "blood_pressure" && (
                      <Line
                        type="monotone"
                        dataKey="value2"
                        stroke="hsl(var(--destructive))"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: "hsl(var(--destructive))" }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1 max-h-28 overflow-y-auto">
                {[...data].reverse().slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs text-muted-foreground"
                  >
                    <span>
                      {format(new Date(m.recordedAt), "MMM d, h:mm a")}
                    </span>
                    <span className="font-medium text-foreground">
                      {type === "blood_pressure" && m.value2
                        ? `${m.value}/${m.value2}`
                        : m.value}{" "}
                      {m.unit}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete metric"
                      className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteConfirmId(m.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
        {Object.keys(metricsByType).length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg">
            No metrics recorded. Click "Log Metric" to get started.
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log a Health Metric</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Metric Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) => handleTypeChange(v as MetricType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(METRIC_LABELS) as MetricType[]).map((t) => (
                    <SelectItem key={t} value={t}>
                      {METRIC_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>
                  {form.type === "blood_pressure"
                    ? "Systolic (top)"
                    : `Value (${form.unit})`}
                </Label>
                <Input
                  type="number"
                  value={form.value}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, value: e.target.value }))
                  }
                  placeholder={
                    form.type === "blood_pressure" ? "120" : "Enter value"
                  }
                />
              </div>
              {form.type === "blood_pressure" ? (
                <div className="grid gap-1.5">
                  <Label>Diastolic (bottom)</Label>
                  <Input
                    type="number"
                    value={form.value2}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, value2: e.target.value }))
                    }
                    placeholder="80"
                  />
                </div>
              ) : (
                <div className="grid gap-1.5">
                  <Label>Unit</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, unit: e.target.value }))
                    }
                  />
                </div>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label>Date & Time</Label>
              <Input
                type="datetime-local"
                value={form.recordedAt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, recordedAt: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={createMutation.isPending}>
              Log Metric
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteConfirmId !== null}
        onOpenChange={() => setDeleteConfirmId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Metric</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This metric entry will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
