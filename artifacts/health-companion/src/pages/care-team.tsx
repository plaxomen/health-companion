import { useState } from "react";
import {
  useListCareTeam,
  useCreateCareTeamProvider,
  useUpdateCareTeamProvider,
  useDeleteCareTeamProvider,
  getListCareTeamQueryKey,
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
import { Phone, MapPin, Building, UserCircle, Plus, Pencil, Trash2, Navigation } from "lucide-react";
import { toast } from "sonner";

interface ProviderForm {
  name: string;
  specialty: string;
  clinicName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

const EMPTY_FORM: ProviderForm = {
  name: "",
  specialty: "",
  clinicName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  zip: "",
};

export default function CareTeam() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProviderForm>(EMPTY_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: providers = [], isLoading } = useListCareTeam();
  const createMutation = useCreateCareTeamProvider();
  const updateMutation = useUpdateCareTeamProvider();
  const deleteMutation = useDeleteCareTeamProvider();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListCareTeamQueryKey() });

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (p: (typeof providers)[number]) => {
    setForm({
      name: p.name,
      specialty: p.specialty,
      clinicName: p.clinicName ?? "",
      phone: p.phone ?? "",
      address: p.address ?? "",
      city: p.city ?? "",
      state: p.state ?? "",
      zip: p.zip ?? "",
    });
    setEditingId(p.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.specialty || !form.clinicName || !form.phone || !form.city || !form.state) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const payload = {
      name: form.name,
      specialty: form.specialty,
      clinicName: form.clinicName || undefined,
      phone: form.phone || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
      address: form.address || undefined,
      zip: form.zip || undefined,
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast.success("Provider updated.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to update provider."),
        },
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast.success("Provider added.");
            setDialogOpen(false);
            invalidate();
          },
          onError: () => toast.error("Failed to add provider."),
        },
      );
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Provider removed.");
          setDeleteConfirmId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to remove provider."),
      },
    );
  };

  if (isLoading) return <PageSkeleton cards={4} columns="md:grid-cols-2" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Care Team</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-1" />
          Add Provider
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((provider) => (
          <Card key={provider.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-start gap-3">
                <div className="p-2 bg-muted rounded-full shrink-0">
                  <UserCircle className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-semibold">{provider.name}</div>
                  <div className="text-sm font-normal text-muted-foreground">
                    {provider.specialty}
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 mt-2 text-sm">
              <div className="flex items-center text-muted-foreground">
                <Building className="w-4 h-4 mr-2 shrink-0" />
                {provider.clinicName}
              </div>
              {provider.phone && (
                <a
                  href={`tel:${provider.phone}`}
                  className="flex items-center text-muted-foreground hover:text-primary transition-colors"
                >
                  <Phone className="w-4 h-4 mr-2 shrink-0" />
                  {provider.phone}
                </a>
              )}
              {(provider.city || provider.address) && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    [provider.address, provider.city, provider.state]
                      .filter(Boolean)
                      .join(", "),
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-muted-foreground hover:text-primary transition-colors"
                >
                  <MapPin className="w-4 h-4 mr-2 shrink-0" />
                  {provider.city}, {provider.state}
                  <Navigation className="w-3 h-3 ml-1 opacity-60" />
                </a>
              )}
              {provider.notes && (
                <div className="text-muted-foreground text-xs italic truncate">
                  {provider.notes}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => openEdit(provider)}
                >
                  <Pencil className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  aria-label="Remove provider"
                  onClick={() => setDeleteConfirmId(provider.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {providers.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg">
            No care team providers found. Click "Add Provider" to add one.
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Provider" : "Add Care Team Provider"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Dr. Jane Smith"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Specialty *</Label>
                <Input
                  value={form.specialty}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, specialty: e.target.value }))
                  }
                  placeholder="Cardiology"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Phone *</Label>
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="(555) 000-0000"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Clinic / Practice *</Label>
              <Input
                value={form.clinicName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, clinicName: e.target.value }))
                }
                placeholder="City Medical Center"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="123 Main St"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 grid gap-1.5">
                <Label>City *</Label>
                <Input
                  value={form.city}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, city: e.target.value }))
                  }
                  placeholder="New York"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>State *</Label>
                <Input
                  value={form.state}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, state: e.target.value }))
                  }
                  placeholder="NY"
                  maxLength={2}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>ZIP</Label>
              <Input
                value={form.zip}
                onChange={(e) =>
                  setForm((f) => ({ ...f, zip: e.target.value }))
                }
                placeholder="10001"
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
              {editingId !== null ? "Save Changes" : "Add Provider"}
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
            <DialogTitle>Remove Provider</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove this provider from your care team?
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
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
