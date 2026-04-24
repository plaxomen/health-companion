import React, { Suspense, useState } from "react";
import {
  useListPharmacies,
  useCreatePharmacy,
  useUpdatePharmacy,
  useDeletePharmacy,
  getListPharmaciesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Phone, Clock, Shield, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

const MapComponent = React.lazy(
  () => import("@/components/map/PharmacyMap"),
);

interface PharmacyForm {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  hours: string;
  latitude: string;
  longitude: string;
  acceptsInsurance: boolean;
}

const EMPTY_FORM: PharmacyForm = {
  name: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  phone: "",
  hours: "",
  latitude: "",
  longitude: "",
  acceptsInsurance: true,
};

export default function Pharmacies() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [insuranceOnly, setInsuranceOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PharmacyForm>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: pharmacies = [], isLoading } = useListPharmacies({
    search: search || undefined,
  });
  const createMutation = useCreatePharmacy();
  const updateMutation = useUpdatePharmacy();
  const deleteMutation = useDeletePharmacy();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListPharmaciesQueryKey() });

  const filtered = insuranceOnly
    ? pharmacies.filter((p) => p.acceptsInsurance)
    : pharmacies;

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (p: (typeof pharmacies)[number]) => {
    setForm({
      name: p.name,
      address: p.address,
      city: p.city,
      state: p.state,
      zip: p.zip,
      phone: p.phone ?? "",
      hours: p.hours ?? "",
      latitude: String(p.latitude),
      longitude: String(p.longitude),
      acceptsInsurance: p.acceptsInsurance ?? true,
    });
    setEditingId(p.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.address || !form.city || !form.state || !form.zip) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (isNaN(lat) || isNaN(lng)) {
      toast.error("Please enter valid latitude and longitude.");
      return;
    }
    const payload = {
      name: form.name,
      address: form.address,
      city: form.city,
      state: form.state,
      zip: form.zip,
      phone: form.phone || "",
      hours: form.hours || undefined,
      latitude: lat,
      longitude: lng,
      acceptsInsurance: form.acceptsInsurance,
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast.success("Pharmacy updated.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to update pharmacy."),
        },
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast.success("Pharmacy added.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to add pharmacy."),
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
          toast.success("Pharmacy deleted.");
          if (focusedId === deleteId) setFocusedId(null);
          setDeleteId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete pharmacy."),
      },
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] gap-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Pharmacy Locator</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="w-4 h-4 mr-1" />
          Add Pharmacy
        </Button>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        <div className="w-72 shrink-0 flex flex-col gap-3">
          <Input
            placeholder="Search by name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={insuranceOnly}
              onChange={(e) => setInsuranceOnly(e.target.checked)}
              className="rounded"
            />
            Accepts insurance only
          </label>

          <ScrollArea className="flex-1">
            <div className="space-y-2 pr-2">
              {isLoading && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Loading...
                </p>
              )}
              {!isLoading && filtered.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No pharmacies found.
                </p>
              )}
              {filtered.map((pharmacy) => (
                <div
                  key={pharmacy.id}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    focusedId === pharmacy.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card"
                  }`}
                >
                  <button
                    className="w-full text-left"
                    onClick={() =>
                      setFocusedId(
                        focusedId === pharmacy.id ? null : pharmacy.id,
                      )
                    }
                  >
                    <div className="font-medium text-sm">{pharmacy.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {pharmacy.address}, {pharmacy.city}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {pharmacy.phone && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {pharmacy.phone}
                        </span>
                      )}
                      {pharmacy.acceptsInsurance && (
                        <Badge
                          variant="secondary"
                          className="text-xs py-0 h-4"
                        >
                          <Shield className="w-3 h-3 mr-1" />
                          Insurance
                        </Badge>
                      )}
                    </div>
                    {pharmacy.hours && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3" />
                        {pharmacy.hours}
                      </div>
                    )}
                  </button>
                  <div className="flex gap-1 mt-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs"
                      aria-label="Edit pharmacy"
                      onClick={() => openEdit(pharmacy)}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                      aria-label="Delete pharmacy"
                      onClick={() => setDeleteId(pharmacy.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="flex-1 rounded-lg overflow-hidden border">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-muted text-sm text-muted-foreground">
                Loading map...
              </div>
            }
          >
            <MapComponent search={search} focusedPharmacyId={focusedId} />
          </Suspense>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Pharmacy" : "Add Pharmacy"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-1.5">
              <Label>Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Walgreens"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Address *</Label>
              <Input
                value={form.address}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="123 Main St"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="grid gap-1.5 col-span-2">
                <Label>City *</Label>
                <Input
                  value={form.city}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, city: e.target.value }))
                  }
                  placeholder="Boston"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>State *</Label>
                <Input
                  value={form.state}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, state: e.target.value }))
                  }
                  placeholder="MA"
                  maxLength={2}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1.5">
                <Label>ZIP *</Label>
                <Input
                  value={form.zip}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, zip: e.target.value }))
                  }
                  placeholder="02101"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="(617) 555-0100"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1.5">
                <Label>Latitude *</Label>
                <Input
                  value={form.latitude}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, latitude: e.target.value }))
                  }
                  placeholder="42.3601"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Longitude *</Label>
                <Input
                  value={form.longitude}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, longitude: e.target.value }))
                  }
                  placeholder="-71.0589"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Hours</Label>
              <Input
                value={form.hours}
                onChange={(e) =>
                  setForm((f) => ({ ...f, hours: e.target.value }))
                }
                placeholder="Mon–Fri 8am–10pm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptsInsurance}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    acceptsInsurance: e.target.checked,
                  }))
                }
              />
              Accepts insurance
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {editingId !== null ? "Save Changes" : "Add Pharmacy"}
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
            <AlertDialogTitle>Delete Pharmacy</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The pharmacy will be permanently
              removed.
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
