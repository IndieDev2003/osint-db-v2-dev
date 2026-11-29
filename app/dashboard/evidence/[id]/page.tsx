
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    getEvidenceById,
    createEvidenceDownloadUrl,
} from "@/lib/server/evidences.server";

import { getCaseById } from "@/lib/server/cases.server";
import { getPersonWithId } from "@/lib/server/persons.server";

import { notFound } from "next/navigation";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
    Download,
    ExternalLink,
    FileText,
    FileAudio,
    FileVideo,
} from "lucide-react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import Link from "next/link";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

async function SingleEvidencePagebyID({ params }: Props) {
    const { id } = await params;

    if (!id) return notFound();

    const data = await getEvidenceById(id);

    if (!data?.success || !data.evidence) {
        return notFound();
    }

    const evidence = data.evidence as Evidence;

    const [caseAssociated, personAssociated, attachmentResult] =
        await Promise.all([
            getCaseById(evidence.caseId),
            evidence.personId
                ? getPersonWithId(evidence.personId)
                : Promise.resolve(null),
            evidence.attachment?.key
                ? createEvidenceDownloadUrl(id)
                : Promise.resolve(null),
        ]);

    const attachmentUrl =
        attachmentResult?.success
            ? attachmentResult.downloadUrl
            : null;

    // Attachment MIME type detection
    const contentType =
        evidence.attachment?.contentType?.toLowerCase() || "";

    const isImage = contentType.startsWith("image/");
    const isVideo = contentType.startsWith("video/");
    const isAudio = contentType.startsWith("audio/");
    const isPdf = contentType === "application/pdf";

    return (
        <Card className="">

            {/* Page Header */}
            <CardHeader>
                <CardTitle className="text-2xl font-bold tracking-tight">
                    {evidence.title}
                </CardTitle>

                <p className="text-sm text-muted-foreground">
                    Evidence Details and Attachments
                </p>
            </CardHeader>

            {/* Two Panel Layout */}
            <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                {/* LEFT PANEL - ATTACHMENT */}
                <Card className="h-fit">
                    <CardHeader>
                        <CardTitle>Evidence Attachment</CardTitle>

                        <CardDescription>
                            {evidence.attachment?.fileName ??
                                "No attachment available"}
                        </CardDescription>

                        <CardAction>
                            {evidence.attachment && (
                                <Badge variant="secondary">
                                    {evidence.attachment.contentType}
                                </Badge>
                            )}
                        </CardAction>
                    </CardHeader>

                    <CardContent className="space-y-4">

                        {!evidence.attachment ? (
                            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                                <FileText className="mb-3 size-12 text-muted-foreground" />

                                <p className="font-medium">
                                    No attachment
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    This evidence does not have an uploaded file.
                                </p>
                            </div>
                        ) : !attachmentUrl ? (
                            <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed p-6 text-center">
                                <p className="text-sm text-destructive">
                                    Unable to generate attachment URL.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* IMAGE PREVIEW */}
                                {isImage && (
                                    <div className="overflow-hidden rounded-lg border bg-muted">
                                        <AspectRatio ratio={4 / 3}>
                                            <Image
                                                src={attachmentUrl}
                                                alt={evidence.attachment.fileName}
                                                fill
                                                unoptimized
                                                className="object-contain"
                                            />
                                        </AspectRatio>
                                    </div>
                                )}

                                {/* VIDEO PREVIEW */}
                                {isVideo && (
                                    <div className="overflow-hidden rounded-lg border bg-muted">
                                        <video
                                            src={attachmentUrl}
                                            controls
                                            playsInline
                                            preload="metadata"
                                            className="max-h-[600px] w-full"
                                        >
                                            Your browser does not support video playback.
                                        </video>
                                    </div>
                                )}

                                {/* AUDIO PREVIEW */}
                                {isAudio && (
                                    <div className="flex min-h-64 flex-col items-center justify-center gap-5 rounded-lg border border-dashed p-6 text-center">
                                        <FileAudio className="size-16 text-muted-foreground" />

                                        <div className="space-y-1">
                                            <p className="break-all font-medium">
                                                {evidence.attachment.fileName}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                Audio Evidence
                                            </p>
                                        </div>

                                        <audio
                                            src={attachmentUrl}
                                            controls
                                            preload="metadata"
                                            className="w-full"
                                        >
                                            Your browser does not support audio playback.
                                        </audio>
                                    </div>
                                )}

                                {/* PDF PREVIEW */}
                                {isPdf && (
                                    <div className="overflow-hidden rounded-lg border bg-muted">
                                        <iframe
                                            src={attachmentUrl}
                                            title={evidence.attachment.fileName}
                                            className="h-[700px] w-full"
                                        />
                                    </div>
                                )}


                                {/* OTHER FILE PREVIEW */}
                                {!isImage &&
                                    !isVideo &&
                                    !isAudio &&
                                    !isPdf && (
                                        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                                            <FileText className="mb-4 size-16 text-muted-foreground" />

                                            <p className="max-w-full break-all font-medium">
                                                {evidence.attachment.fileName}
                                            </p>

                                            <p className="mt-2 text-sm text-muted-foreground">
                                                {(
                                                    evidence.attachment.size /
                                                    (1024 * 1024)
                                                ).toFixed(2)} MB
                                            </p>

                                            <Badge
                                                variant="outline"
                                                className="mt-3"
                                            >
                                                {evidence.attachment.contentType}
                                            </Badge>
                                        </div>
                                    )}

                                {/* File Actions */}
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={attachmentUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Button>
                                            <ExternalLink className="mr-2 size-4" />
                                            Open File
                                        </Button>
                                    </Link>

                                    <Link
                                        href={attachmentUrl}
                                        download={evidence.attachment.fileName}
                                    >
                                        <Button variant="outline">
                                            <Download className="mr-2 size-4" />
                                            Download
                                        </Button>
                                    </Link>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* RIGHT PANEL - EVIDENCE DETAILS */}
                <Card className="h-fit">
                    <CardHeader>
                        <CardTitle>Evidence Details</CardTitle>

                        <CardDescription>
                            Information, source and associations for this evidence.
                        </CardDescription>

                        <CardAction>
                            <Badge variant="secondary">
                                {evidence.status}
                            </Badge>
                        </CardAction>
                    </CardHeader>

                    <CardContent className="space-y-6">

                        {/* Description */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold">
                                Description
                            </h3>

                            <p className="text-sm leading-6 text-muted-foreground whitespace-pre-wrap">
                                {evidence.description || "No description provided."}
                            </p>
                        </div>

                        <div className="border-t" />

                        {/* Basic Information */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold">
                                General Information
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Evidence Type
                                    </p>

                                    <p className="text-sm font-medium capitalize">
                                        {evidence.type}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Status
                                    </p>

                                    <Badge variant="outline">
                                        {evidence.status}
                                    </Badge>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Source
                                    </p>

                                    <p className="text-sm font-medium">
                                        {evidence.source || "Not specified"}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        File Size
                                    </p>

                                    <p className="text-sm font-medium">
                                        {evidence.attachment
                                            ? `${(evidence.attachment.size / (1024 * 1024)).toFixed(2)} MB`
                                            : "N/A"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Case Association */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold">
                                Associated Case
                            </h3>

                            <div className="rounded-lg border p-3">
                                <p className="font-medium">
                                    {caseAssociated?.data?.title ?? "Unknown Case"}
                                </p>

                                <p className="mt-1 break-all text-xs text-muted-foreground">
                                    ID: {evidence.caseId}
                                </p>
                            </div>
                        </div>

                        {/* Person Association */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold">
                                Associated Person
                            </h3>

                            <div className="rounded-lg border p-3">
                                {personAssociated?.person ? (
                                    <>
                                        <p className="font-medium">
                                            {personAssociated.person._id}
                                        </p>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Person ID
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No person associated with this evidence.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Source URL */}
                        {evidence.sourceUrl && (
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold">
                                    Source URL
                                </h3>

                                <a
                                    href={evidence.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="break-all text-sm text-primary underline underline-offset-4"
                                >
                                    {evidence.sourceUrl}
                                </a>
                            </div>
                        )}

                        {/* Tags */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold">
                                Tags
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {evidence.tags?.length ? (
                                    evidence.tags.map(
                                        (tag: string, index: number) => (
                                            <Badge
                                                key={index}
                                                variant="secondary"
                                            >
                                                {tag}
                                            </Badge>
                                        )
                                    )
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No tags added.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Timestamps */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">
                                    Created At
                                </p>

                                <p className="text-sm">
                                    {new Date(evidence.createdAt).toLocaleString()}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">
                                    Updated At
                                </p>

                                <p className="text-sm">
                                    {new Date(evidence.updatedAt).toLocaleString()}
                                </p>
                            </div>
                        </div>

                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}

export default SingleEvidencePagebyID;
