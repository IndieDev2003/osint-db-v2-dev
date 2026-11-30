import ReconScanner from "@/components/reconnaissance/ReconScanner";

export default function WebsiteReconPage() {
  return (
    <div className="container mx-auto space-y-6 py-6">
      <div>
        <h1 className="text-2xl font-bold">Website Reconnaissance</h1>

        <p className="text-muted-foreground">
          Discover website technologies, DNS records, metadata and publicly
          accessible information.
        </p>
      </div>

      <ReconScanner />
    </div>
  );
}
