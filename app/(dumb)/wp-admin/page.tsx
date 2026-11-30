import { Card, CardContent } from "@/components/ui/card";

export default function WpAdminPage() {
  return (
    <div className="p-8">
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-xl font-bold">Access Restricted</h2>
          <p className="text-muted-foreground mt-2">
            You do not have permission to view this route.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
