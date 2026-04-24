import { useListPrescriptions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, Calendar, Repeat } from "lucide-react";

export default function Prescriptions() {
  const { data: prescriptions = [], isLoading } = useListPrescriptions();

  if (isLoading) return <div className="p-6">Loading prescriptions...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {prescriptions.map((script) => (
          <Card key={script.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-primary" />
                  <span>{script.medicationName}</span>
                </div>
                <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full capitalize">
                  {script.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-lg font-medium">{script.dosage}</div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Repeat className="w-4 h-4 mr-2" />
                {script.frequency}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="w-4 h-4 mr-2" />
                Refills remaining: {script.refillsRemaining}
              </div>
            </CardContent>
          </Card>
        ))}
        {prescriptions.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No prescriptions found.
          </div>
        )}
      </div>
    </div>
  );
}
