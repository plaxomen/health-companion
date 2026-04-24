import { useListLabs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

export default function Labs() {
  const { data: labs = [], isLoading } = useListLabs();

  if (isLoading) return <div className="p-6">Loading lab results...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Lab Results</h1>
      
      <div className="grid gap-4 md:grid-cols-2">
        {labs.map((lab) => (
          <Card key={lab.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between">
                <span>{lab.testName}</span>
                <span className="text-sm font-normal text-muted-foreground capitalize bg-muted px-2 py-1 rounded-full">
                  {lab.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Result:</span>
                <span className="font-medium">
                  {lab.resultValue ? `${lab.resultValue} ${lab.resultUnit}` : 'Pending'}
                </span>
              </div>
              {lab.referenceRange && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reference Range:</span>
                  <span>{lab.referenceRange}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ordered By:</span>
                <span>{lab.orderedBy}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date:</span>
                <span>{format(new Date(lab.orderedDate), "MMM d, yyyy")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {labs.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No lab results found.
          </div>
        )}
      </div>
    </div>
  );
}
