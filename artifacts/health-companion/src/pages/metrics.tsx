import { useListMetrics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Metrics() {
  const { data: metrics = [], isLoading } = useListMetrics();

  if (isLoading) return <div className="p-6">Loading metrics...</div>;

  // Group metrics by type for charts
  const metricsByType = metrics.reduce((acc, metric) => {
    if (!acc[metric.type]) acc[metric.type] = [];
    acc[metric.type].push({
      ...metric,
      dateFormatted: format(new Date(metric.recordedAt), "MMM d")
    });
    return acc;
  }, {} as Record<string, any[]>);

  // Sort each array by date
  Object.keys(metricsByType).forEach(key => {
    metricsByType[key].sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Health Metrics Tracker</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        {Object.entries(metricsByType).map(([type, data]) => (
          <Card key={type} className="overflow-hidden">
            <CardHeader className="pb-2 bg-muted/30">
              <CardTitle className="text-lg capitalize">{type.replace('_', ' ')}</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                    <XAxis 
                      dataKey="dateFormatted" 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickLine={false}
                      axisLine={false}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: 'hsl(var(--primary))' }}
                      activeDot={{ r: 6 }}
                    />
                    {type === 'blood_pressure' && (
                      <Line 
                        type="monotone" 
                        dataKey="value2" 
                        stroke="hsl(var(--destructive))" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: 'hsl(var(--destructive))' }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        ))}
        {metrics.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No metrics recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
