import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Calendar, ClipboardList, Pill, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const METRIC_LABELS: Record<string, string> = {
  bloodPressure: "Blood Pressure",
  weight: "Weight",
  bloodSugar: "Blood Sugar",
  heartRate: "Heart Rate",
};

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading || !dashboard) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const latestMetricEntries = Object.entries(dashboard.latestMetrics).filter(
    ([, value]) => value !== null,
  );

  const hasOverdue =
    dashboard.overdueMedicationsToday != null &&
    dashboard.overdueMedicationsToday > 0;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Health Summary</h1>

      {hasOverdue && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span className="font-medium">
            {dashboard.overdueMedicationsToday} overdue{" "}
            {dashboard.overdueMedicationsToday === 1
              ? "medication"
              : "medications"}{" "}
            today — check your adherence log.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Appointments
            </CardTitle>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboard.upcomingAppointmentsCount}
            </div>
            {dashboard.nextAppointment && (
              <p className="text-xs text-muted-foreground mt-1">
                Next:{" "}
                {format(
                  new Date(dashboard.nextAppointment.dateTime),
                  "MMM d, yyyy",
                )}
              </p>
            )}
            {dashboard.upcomingAppointmentsCount === 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                No upcoming appointments
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active Prescriptions
            </CardTitle>
            <Pill className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboard.activePrescriptionsCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently taking
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Labs</CardTitle>
            <ClipboardList className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboard.pendingLabsCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting results
            </p>
          </CardContent>
        </Card>

        <Card
          className={
            hasOverdue ? "border-destructive/50 bg-destructive/5" : ""
          }
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Medication Adherence
            </CardTitle>
            <Activity
              className={`w-4 h-4 ${hasOverdue ? "text-destructive" : "text-muted-foreground"}`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${hasOverdue ? "text-destructive" : ""}`}
            >
              {dashboard.adherenceRateThisMonth != null
                ? `${Math.round(dashboard.adherenceRateThisMonth)}%`
                : "N/A"}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs text-muted-foreground">Last 30 days</p>
              {hasOverdue && (
                <Badge variant="destructive" className="text-xs py-0 h-4">
                  {dashboard.overdueMedicationsToday} overdue today
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {latestMetricEntries.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Latest Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {latestMetricEntries.map(([key, metric]) => {
              if (!metric) return null;
              return (
                <Card key={key}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">
                      {METRIC_LABELS[key] ?? key}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold">
                      {Math.round(metric.value * 10) / 10}
                      {metric.value2 != null
                        ? ` / ${Math.round(metric.value2 * 10) / 10}`
                        : ""}{" "}
                      {metric.unit}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(metric.recordedAt), "MMM d, h:mm a")}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
