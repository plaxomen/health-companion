import { useState } from "react";
import {
  useGetEmergencyProfile,
  useUpsertEmergencyProfile,
  useListPrescriptions,
  getGetEmergencyProfileQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

interface ProfileForm {
  bloodType: string;
  allergies: string[];
  currentConditions: string[];
  emergencyContacts: EmergencyContact[];
  insuranceProvider: string;
  insuranceMemberId: string;
  insuranceGroupId: string;
}

export default function Emergency() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    bloodType: "",
    allergies: [],
    currentConditions: [],
    emergencyContacts: [],
    insuranceProvider: "",
    insuranceMemberId: "",
    insuranceGroupId: "",
  });
  const [newAllergy, setNewAllergy] = useState("");
  const [newCondition, setNewCondition] = useState("");
  const [newContact, setNewContact] = useState<EmergencyContact>({
    name: "",
    relationship: "",
    phone: "",
  });

  const { data: profile, isLoading } = useGetEmergencyProfile();
  const { data: activePrescriptions = [] } = useListPrescriptions({ status: "active" });
  const upsertMutation = useUpsertEmergencyProfile();

  const openEdit = () => {
    if (profile) {
      setForm({
        bloodType: profile.bloodType ?? "",
        allergies: (profile.allergies as string[]) ?? [],
        currentConditions: (profile.currentConditions as string[]) ?? [],
        emergencyContacts: (profile.emergencyContacts as EmergencyContact[]) ?? [],
        insuranceProvider: profile.insuranceProvider ?? "",
        insuranceMemberId: profile.insuranceMemberId ?? "",
        insuranceGroupId: profile.insuranceGroupId ?? "",
      });
    }
    setDialogOpen(true);
  };

  const handleSave = () => {
    upsertMutation.mutate(
      {
        data: {
          bloodType: form.bloodType || undefined,
          allergies: form.allergies,
          currentConditions: form.currentConditions,
          emergencyContacts: form.emergencyContacts,
          insuranceProvider: form.insuranceProvider || undefined,
          insuranceMemberId: form.insuranceMemberId || undefined,
          insuranceGroupId: form.insuranceGroupId || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Emergency profile saved.");
          setDialogOpen(false);
          queryClient.invalidateQueries({
            queryKey: getGetEmergencyProfileQueryKey(),
          });
        },
        onError: () => toast.error("Failed to save emergency profile."),
      },
    );
  };

  const addAllergy = () => {
    const trimmed = newAllergy.trim();
    if (trimmed && !form.allergies.includes(trimmed)) {
      setForm((f) => ({ ...f, allergies: [...f.allergies, trimmed] }));
      setNewAllergy("");
    }
  };

  const addCondition = () => {
    const trimmed = newCondition.trim();
    if (trimmed && !form.currentConditions.includes(trimmed)) {
      setForm((f) => ({ ...f, currentConditions: [...f.currentConditions, trimmed] }));
      setNewCondition("");
    }
  };

  const addContact = () => {
    if (newContact.name && newContact.phone) {
      setForm((f) => ({
        ...f,
        emergencyContacts: [...f.emergencyContacts, { ...newContact }],
      }));
      setNewContact({ name: "", relationship: "", phone: "" });
    }
  };

  if (isLoading) return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-9 w-28" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 w-full rounded-lg" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-destructive">
          Emergency Profile
        </h1>
        <Button variant="outline" onClick={openEdit}>
          <Pencil className="w-4 h-4 mr-1" />
          {profile ? "Edit Profile" : "Set Up Profile"}
        </Button>
      </div>

      {!profile ? (
        <div className="py-12 text-center text-muted-foreground border rounded-lg">
          No emergency profile configured. Click "Set Up Profile" to get started.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-destructive/20 shadow-sm">
            <CardHeader className="bg-destructive/5 pb-4">
              <CardTitle className="text-destructive">Critical Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <div className="text-sm text-muted-foreground font-medium mb-1">
                  Blood Type
                </div>
                <div className="text-xl font-bold text-red-600">
                  {profile.bloodType || "Unknown"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground font-medium mb-2">
                  Allergies
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.allergies as string[]).length > 0 ? (
                    (profile.allergies as string[]).map((allergy, i) => (
                      <Badge key={i} variant="destructive">
                        {allergy}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None recorded</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground font-medium mb-2">
                  Current Conditions
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.currentConditions as string[]).length > 0 ? (
                    (profile.currentConditions as string[]).map((cond, i) => (
                      <Badge key={i} variant="secondary">
                        {cond}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None recorded</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Emergency Contacts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-2">
                {(profile.emergencyContacts as EmergencyContact[]).length > 0 ? (
                  (profile.emergencyContacts as EmergencyContact[]).map((contact, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center py-2 border-b last:border-0"
                    >
                      <div>
                        <div className="font-medium">{contact.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {contact.relationship}
                        </div>
                      </div>
                      <div className="font-medium">{contact.phone}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-muted-foreground">
                    No contacts added
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Insurance Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-2 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="font-medium">
                    {profile.insuranceProvider || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Member ID:</span>
                  <span className="font-medium">
                    {profile.insuranceMemberId || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Group ID:</span>
                  <span className="font-medium">
                    {profile.insuranceGroupId || "N/A"}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Current Medications</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                {activePrescriptions.length > 0 ? (
                  <div className="space-y-2">
                    {activePrescriptions.map((rx) => (
                      <div
                        key={rx.id}
                        className="flex justify-between items-center py-1.5 border-b last:border-0 text-sm"
                      >
                        <span className="font-medium">{rx.medicationName}</span>
                        <span className="text-muted-foreground text-xs">
                          {rx.dosage} · {rx.frequency}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No active medications.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Emergency Profile</DialogTitle>
          </DialogHeader>
          <div className="grid gap-5 py-2">
            <div className="grid gap-1.5">
              <Label>Blood Type</Label>
              <Input
                value={form.bloodType}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bloodType: e.target.value }))
                }
                placeholder="A+, B-, O+, AB+..."
              />
            </div>

            <div className="grid gap-2">
              <Label>Allergies</Label>
              <div className="flex gap-2">
                <Input
                  value={newAllergy}
                  onChange={(e) => setNewAllergy(e.target.value)}
                  placeholder="e.g. Penicillin"
                  onKeyDown={(e) => e.key === "Enter" && addAllergy()}
                />
                <Button type="button" variant="outline" onClick={addAllergy}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.allergies.map((a) => (
                  <Badge
                    key={a}
                    variant="destructive"
                    className="cursor-pointer"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        allergies: f.allergies.filter((x) => x !== a),
                      }))
                    }
                  >
                    {a} <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Current Conditions</Label>
              <div className="flex gap-2">
                <Input
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  placeholder="e.g. Hypertension"
                  onKeyDown={(e) => e.key === "Enter" && addCondition()}
                />
                <Button type="button" variant="outline" onClick={addCondition}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.currentConditions.map((c) => (
                  <Badge
                    key={c}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        currentConditions: f.currentConditions.filter(
                          (x) => x !== c,
                        ),
                      }))
                    }
                  >
                    {c} <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Emergency Contacts</Label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  value={newContact.name}
                  onChange={(e) =>
                    setNewContact((c) => ({ ...c, name: e.target.value }))
                  }
                  placeholder="Name"
                />
                <Input
                  value={newContact.relationship}
                  onChange={(e) =>
                    setNewContact((c) => ({
                      ...c,
                      relationship: e.target.value,
                    }))
                  }
                  placeholder="Relationship"
                />
                <div className="flex gap-1">
                  <Input
                    value={newContact.phone}
                    onChange={(e) =>
                      setNewContact((c) => ({ ...c, phone: e.target.value }))
                    }
                    placeholder="Phone"
                  />
                  <Button type="button" variant="outline" size="icon" onClick={addContact}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                {form.emergencyContacts.map((contact, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 border rounded-md text-sm"
                  >
                    <span className="font-medium">{contact.name}</span>
                    <span className="text-muted-foreground">
                      {contact.relationship}
                    </span>
                    <span>{contact.phone}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove contact ${contact.name}`}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          emergencyContacts: f.emergencyContacts.filter(
                            (_, idx) => idx !== i,
                          ),
                        }))
                      }
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 grid gap-3">
              <Label className="text-base font-semibold">Insurance</Label>
              <div className="grid gap-1.5">
                <Label>Provider</Label>
                <Input
                  value={form.insuranceProvider}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, insuranceProvider: e.target.value }))
                  }
                  placeholder="BlueCross BlueShield"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label>Member ID</Label>
                  <Input
                    value={form.insuranceMemberId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        insuranceMemberId: e.target.value,
                      }))
                    }
                    placeholder="XYZ123456"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label>Group ID</Label>
                  <Input
                    value={form.insuranceGroupId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        insuranceGroupId: e.target.value,
                      }))
                    }
                    placeholder="GRP9876"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={upsertMutation.isPending}
            >
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
