import {
  useListAdherence,
  useGetAdherenceSummary,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { CheckCircle2, XCircle } from "lucide-react";

export default function Adherence() {
  const { data: logs = [], isLoading: isLoadingLogs } = useListAdherence();
  const { data: summary = [], isLoading: isLoadingSummary } =
    useGetAdherenceSummary();

  if (isLoadingLogs || isLoadingSummary)
    return <div className="p-6">Loading adherence data...</div>;

  const overallRate =
    summary.length > 0
      ? Math.round(
          summary.reduce((sum, s) => sum + s.adherenceRate, 0) / summary.length,
        )
      : null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Medication Adherence</h1>

      {overallRate != null && (
        <Card className="mb-6 bg-primary/5 border-primary/20">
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
                      <span className="font-bold">{Math.round(s.adherenceRate)}%</span>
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
    </div>
  );
}
