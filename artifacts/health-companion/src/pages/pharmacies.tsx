import React, { Suspense, useState } from "react";
import { useListPharmacies } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Phone, Clock, Shield } from "lucide-react";

const MapComponent = React.lazy(
  () => import("@/components/map/PharmacyMap"),
);

export default function Pharmacies() {
  const [search, setSearch] = useState("");
  const [insuranceOnly, setInsuranceOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<number | null>(null);

  const { data: pharmacies = [], isLoading } = useListPharmacies({
    search: search || undefined,
  });

  const filtered = insuranceOnly
    ? pharmacies.filter((p) => p.acceptsInsurance)
    : pharmacies;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] gap-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Pharmacy Locator</h1>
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
                <button
                  key={pharmacy.id}
                  onClick={() =>
                    setFocusedId(
                      focusedId === pharmacy.id ? null : pharmacy.id,
                    )
                  }
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    focusedId === pharmacy.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-accent"
                  }`}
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
                      <Badge variant="secondary" className="text-xs py-0 h-4">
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
    </div>
  );
}
