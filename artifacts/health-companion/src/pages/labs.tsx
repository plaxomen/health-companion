import { useState } from "react";
import {
  useListLabs,
  useCreateLab,
  useUpdateLab,
  useDeleteLab,
  getListLabsQueryKey,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Plus, Pencil, Trash2, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/ui/page-skeleton";

type LabStatus = "pending" | "resulted" | "reviewed";

interface LabForm {
  testName: string;
  orderedBy: string;
  orderedDate: string;
  status: LabStatus;
  resultValue: string;
  resultUnit: string;
  referenceRange: string;
}

interface LabFormErrors {
  testName?: string;
  orderedBy?: string;
  orderedDate?: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <span id={id} role="alert" aria-live="polite" className="text-xs text-destructive min-h-[1rem] block">
      {message ?? ""}
    </span>
  );
}

const EMPTY_FORM: LabForm = {
  testName: "",
  orderedBy: "",
  orderedDate: "",
  status: "pending",
  resultValue: "",
  resultUnit: "",
  referenceRange: "",
};

const STATUS_COLORS: Record<LabStatus, "secondary" | "default" | "outline"> = {
  pending: "secondary",
  resulted: "default",
  reviewed: "outline",
};

export default function Labs() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<LabForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<LabFormErrors>({});
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: labs = [], isLoading } = useListLabs();
  const createMutation = useCreateLab();
  const updateMutation = useUpdateLab();
  const deleteMutation = useDeleteLab();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListLabsQueryKey() });

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (lab: (typeof labs)[number]) => {
    setForm({
      testName: lab.testName,
      orderedBy: lab.orderedBy,
      orderedDate: format(new Date(lab.orderedDate), "yyyy-MM-dd"),
      status: lab.status as LabStatus,
      resultValue: lab.resultValue ?? "",
      resultUnit: lab.resultUnit ?? "",
      referenceRange: lab.referenceRange ?? "",
    });
    setErrors({});
    setEditingId(lab.id);
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const next: LabFormErrors = {};
    if (!form.testName.trim()) next.testName = "Test name is required.";
    if (!form.orderedBy.trim()) next.orderedBy = "Ordered by is required.";
    if (!form.orderedDate) next.orderedDate = "Date ordered is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      testName: form.testName,
      orderedBy: form.orderedBy,
      orderedDate: form.orderedDate,
      status: form.status,
      resultValue: form.resultValue || undefined,
      resultUnit: form.resultUnit || undefined,
      referenceRange: form.referenceRange || undefined,
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast.success("Lab result updated.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to update lab result."),
        },
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast.success("Lab result added.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to add lab result."),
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
          toast.success("Lab result deleted.");
          setDeleteId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete lab result."),
      },
    );
  };

  if (isLoading) return <PageSkeleton cards={4} columns="md:grid-cols-2" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Lab Results</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-1" />
          Add Lab Result
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {labs.map((lab) => (
          <Card key={lab.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-primary shrink-0" />
                  <span>{lab.testName}</span>
                </div>
                <Badge variant={STATUS_COLORS[lab.status as LabStatus]}>
                  {lab.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Result:</span>
                <span className="font-medium">
                  {lab.resultValue
                    ? `${lab.resultValue} ${lab.resultUnit ?? ""}`.trim()
                    : "Pending"}
                </span>
              </div>
              {lab.referenceRange && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Reference Range:
                  </span>
                  <span>{lab.referenceRange}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ordered By:</span>
                <span>{lab.orderedBy}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date:</span>
                <span>
                  {format(new Date(lab.orderedDate), "MMM d, yyyy")}
                </span>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(lab)}
                >
                  <Pencil className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label="Delete lab result"
                  onClick={() => setDeleteId(lab.id)}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {labs.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg">
            No lab results found. Click "Add Lab Result" to add one.
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setErrors({}); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Lab Result" : "Add Lab Result"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1">
              <Label htmlFor="lab-testname">Test Name *</Label>
              <Input
                id="lab-testname"
                value={form.testName}
                aria-describedby="lab-testname-err"
                aria-invalid={!!errors.testName}
                onChange={(e) => {
                  setForm((f) => ({ ...f, testName: e.target.value }));
                  if (errors.testName) setErrors((er) => ({ ...er, testName: undefined }));
                }}
                placeholder="Complete Blood Count"
              />
              <FieldError id="lab-testname-err" message={errors.testName} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="lab-orderedby">Ordered By *</Label>
              <Input
                id="lab-orderedby"
                value={form.orderedBy}
                aria-describedby="lab-orderedby-err"
                aria-invalid={!!errors.orderedBy}
                onChange={(e) => {
                  setForm((f) => ({ ...f, orderedBy: e.target.value }));
                  if (errors.orderedBy) setErrors((er) => ({ ...er, orderedBy: undefined }));
                }}
                placeholder="Dr. Jane Smith"
              />
              <FieldError id="lab-orderedby-err" message={errors.orderedBy} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="lab-date">Date Ordered *</Label>
              <Input
                id="lab-date"
                type="date"
                value={form.orderedDate}
                aria-describedby="lab-date-err"
                aria-invalid={!!errors.orderedDate}
                onChange={(e) => {
                  setForm((f) => ({ ...f, orderedDate: e.target.value }));
                  if (errors.orderedDate) setErrors((er) => ({ ...er, orderedDate: undefined }));
                }}
              />
              <FieldError id="lab-date-err" message={errors.orderedDate} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="lab-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as LabStatus }))
                }
              >
                <SelectTrigger id="lab-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="resulted">Resulted</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="lab-result">Result Value</Label>
                <Input
                  id="lab-result"
                  value={form.resultValue}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, resultValue: e.target.value }))
                  }
                  placeholder="5.2"
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="lab-unit">Unit</Label>
                <Input
                  id="lab-unit"
                  value={form.resultUnit}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, resultUnit: e.target.value }))
                  }
                  placeholder="mg/dL"
                />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="lab-ref">Reference Range</Label>
              <Input
                id="lab-ref"
                value={form.referenceRange}
                onChange={(e) =>
                  setForm((f) => ({ ...f, referenceRange: e.target.value }))
                }
                placeholder="4.5 – 5.5"
              />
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
              {editingId !== null ? "Save Changes" : "Add Result"}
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
            <AlertDialogTitle>Delete Lab Result</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The lab result will be permanently
              deleted.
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
