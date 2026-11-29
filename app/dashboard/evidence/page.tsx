
import Link from "next/link";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    FileText,
    Image as ImageIcon,
    Video,
    Link as LinkIcon,
    File,
    FolderKanban,
    Eye,
    Database,
    ShieldCheck,
    Clock,
} from "lucide-react";
import { getUserEvidences } from "@/lib/server/evidences.server";



type Evidence = {
    _id: string;
    caseId: string;
    personIds: string[];
    title: string;
    description: string;
    type: "document" | "image" | "video" | "url" | "other";
    source: string;
    sourceUrl: string;
    status: "verified" | "unverified" | "under_review";
    tags: string[];
    createdBy: string;
    createdAt: string | null;
    updatedAt: string | null;
    attachment: {
        key: string;
        fileName: string;
        contentType: string;
        size: number;
    } | null;
};

const evidenceTypeStyles = {
    document: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    image: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    video: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    url: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
    other: "bg-muted text-muted-foreground",
};

const statusStyles = {
    verified: "bg-green-500/10 text-green-600 border-green-500/20",
    unverified: "bg-muted text-muted-foreground",
    under_review: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
};

function getEvidenceIcon(type: Evidence["type"]) {
    switch (type) {
        case "document":
            return FileText;
        case "image":
            return ImageIcon;
        case "video":
            return Video;
        case "url":
            return LinkIcon;
        default:
            return File;
    }
}

function formatDate(date: string | null) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatStatus(status: string) {
    return status.replaceAll("_", " ");
}

function formatFileSize(size: number) {
    if (!size) return null;

    if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

async function AllEvidencesPage() {
    const result = await getUserEvidences();

    const evidences: Evidence[] = result.success
        ? (result.evidences as Evidence[])
        : [];

    const totalEvidences = evidences.length;

    const verifiedCount = evidences.filter(
        (item) => item.status === "verified"
    ).length;

    const underReviewCount = evidences.filter(
        (item) => item.status === "under_review"
    ).length;

    const attachedCount = evidences.filter(
        (item) => Boolean(item.attachment)
    ).length;

    const overview = [
        {
            title: "Total Evidence",
            value: totalEvidences,
            description: "Evidence records created by you",
            icon: Database,
            iconStyle: "bg-primary/10 text-primary",
        },
        {
            title: "Verified",
            value: verifiedCount,
            description: "Verified evidence records",
            icon: ShieldCheck,
            iconStyle: "bg-green-500/10 text-green-600",
        },
        {
            title: "Under Review",
            value: underReviewCount,
            description: "Awaiting verification",
            icon: Clock,
            iconStyle: "bg-yellow-500/10 text-yellow-600",
        },
        {
            title: "Attachments",
            value: attachedCount,
            description: "Evidence with uploaded files",
            icon: FileText,
            iconStyle: "bg-blue-500/10 text-blue-600",
        },
    ];

    return (
        <Card className="space-y-6">
            {/* Page Header */}
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Database className="size-4" />
                        Workspace
                        <span>/</span>
                        Evidence
                    </div>

                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        Evidence Library
                    </CardTitle>

                    <CardDescription className="text-sm text-muted-foreground">
                        Manage and explore all evidence records created by you.
                    </CardDescription>
                </div>

                <Badge variant="outline" className="w-fit">
                    {totalEvidences} Evidence Records
                </Badge>
            </CardHeader>

            <CardContent>
                {/* Overview Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {overview.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Card key={item.title}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {item.title}
                                    </CardTitle>

                                    <div
                                        className={`flex size-9 items-center justify-center rounded-lg ${item.iconStyle}`}
                                    >
                                        <Icon className="size-4" />
                                    </div>
                                </CardHeader>

                                <CardContent>
                                    <div className="text-2xl font-bold tabular-nums">
                                        {item.value}
                                    </div>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {item.description}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Evidence Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Evidence</CardTitle>

                        <CardDescription>
                            A complete list of evidence records associated with your account.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {evidences.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                                    <FileText className="size-7 text-muted-foreground" />
                                </div>

                                <h3 className="font-semibold">
                                    No evidence found
                                </h3>

                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Evidence records you create in your investigations will
                                    appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Evidence</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Case</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="text-right">
                                                Action
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {evidences.map((evidence) => {
                                            const EvidenceIcon = getEvidenceIcon(
                                                evidence.type
                                            );

                                            return (
                                                <TableRow key={evidence._id}>
                                                    {/* Evidence Details */}
                                                    <TableCell className="min-w-64">
                                                        <div className="flex items-start gap-3">
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40">
                                                                <EvidenceIcon className="size-4 text-muted-foreground" />
                                                            </div>

                                                            <div className="min-w-0 space-y-1">
                                                                <p className="truncate text-sm font-medium">
                                                                    {evidence.title}
                                                                </p>

                                                                <p className="max-w-64 truncate text-xs text-muted-foreground">
                                                                    {evidence.description ||
                                                                        "No description"}
                                                                </p>

                                                                {evidence.attachment && (
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {evidence.attachment.fileName}
                                                                        {evidence.attachment.size
                                                                            ? ` · ${formatFileSize(
                                                                                evidence.attachment.size
                                                                            )}`
                                                                            : ""}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </TableCell>

                                                    {/* Type */}
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                evidenceTypeStyles[evidence.type] ??
                                                                evidenceTypeStyles.other
                                                            }
                                                        >
                                                            {evidence.type}
                                                        </Badge>
                                                    </TableCell>

                                                    {/* Case */}
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <FolderKanban className="size-4 text-muted-foreground" />

                                                            <span className="max-w-32 truncate text-xs font-mono">
                                                                {evidence.caseId}
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Status */}
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                statusStyles[evidence.status] ??
                                                                statusStyles.unverified
                                                            }
                                                        >
                                                            {formatStatus(evidence.status)}
                                                        </Badge>
                                                    </TableCell>

                                                    {/* Created Date */}
                                                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                                        {formatDate(evidence.createdAt)}
                                                    </TableCell>

                                                    {/* Action */}
                                                    <TableCell className="text-right">
                                                        <Link
                                                            href={`/dashboard/evidence/${evidence._id}`}
                                                        >
                                                            <Button
                                                                variant="outline"
                                                                size="sm"

                                                            >

                                                                <Eye className="mr-2 size-4" />
                                                                View
                                                            </Button>
                                                        </Link>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}

export default AllEvidencesPage;
