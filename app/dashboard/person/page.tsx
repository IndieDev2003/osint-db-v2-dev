
import Link from "next/link";
import {
    Users,
    UserRound,
    UserCheck,
    UserX,
    CircleHelp,
    Eye,
    BriefcaseBusiness,
    CalendarDays,
    Tags,
} from "lucide-react";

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
import { getUserPersons } from "@/lib/server/persons.server";


type Person = {
    _id: string;
    caseId: string;
    caseTitle: string;
    name: string;
    role: string;
    status: "active" | "inactive" | "unknown";
    description: string;
    tags: string[];
    createdAt: string | null;
};

function formatDate(date: string | null) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

const statusStyles = {
    active: "bg-green-500/10 text-green-600 border-green-500/20",
    inactive: "bg-red-500/10 text-red-600 border-red-500/20",
    unknown: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
};

function AllPersonsPage() {
    return <PersonsContent />;
}

async function PersonsContent() {
    const result = await getUserPersons();

    const persons = (result.data ?? []) as Person[];

    const totalPersons = persons.length;
    const activePersons = persons.filter(
        (person) => person.status === "active"
    ).length;

    const inactivePersons = persons.filter(
        (person) => person.status === "inactive"
    ).length;

    const unknownPersons = persons.filter(
        (person) => person.status === "unknown"
    ).length;

    return (
        <Card className="w-full space-y-6">
            {/* Page Header */}
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        All Persons
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                        Manage and view all individuals added to your investigations.
                    </CardDescription>
                </div>

                <Badge variant="secondary" className="w-fit">
                    <Users className="mr-1 size-3.5" />
                    {totalPersons} {totalPersons === 1 ? "Person" : "Persons"}
                </Badge>
            </CardHeader>

            {/* Statistics */}
            <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="flex items-center justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">
                                    Total Persons
                                </p>
                                <p className="text-2xl font-semibold">{totalPersons}</p>
                            </div>
                            <div className="rounded-lg bg-primary/10 p-3">
                                <Users className="size-5 text-primary" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="flex items-center justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Active</p>
                                <p className="text-2xl font-semibold">{activePersons}</p>
                            </div>
                            <div className="rounded-lg bg-green-500/10 p-3">
                                <UserCheck className="size-5 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="flex items-center justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Inactive</p>
                                <p className="text-2xl font-semibold">{inactivePersons}</p>
                            </div>
                            <div className="rounded-lg bg-red-500/10 p-3">
                                <UserX className="size-5 text-red-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="flex items-center justify-between p-5">
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Unknown</p>
                                <p className="text-2xl font-semibold">{unknownPersons}</p>
                            </div>
                            <div className="rounded-lg bg-yellow-500/10 p-3">
                                <CircleHelp className="size-5 text-yellow-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Persons Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Investigation Persons</CardTitle>
                        <CardDescription>
                            A list of all persons you have added to your cases.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {persons.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Person</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead>Associated Case</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Tags</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {persons.map((person) => (
                                            <TableRow key={person._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                                            <UserRound className="size-4 text-primary" />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="font-medium">
                                                                {person.name || "Unnamed person"}
                                                            </p>
                                                            <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                                                                {person.description || "No description"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    {person.role || (
                                                        <span className="text-muted-foreground">N/A</span>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    {person.caseId ? (
                                                        <Link
                                                            href={`/dashboard/cases/${person.caseId}`}
                                                            className="flex items-center gap-2 text-sm text-primary hover:underline"
                                                        >
                                                            <BriefcaseBusiness className="size-4 shrink-0" />
                                                            <span className="max-w-[160px] truncate">
                                                                {person.caseTitle}
                                                            </span>
                                                        </Link>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            No case
                                                        </span>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            statusStyles[person.status] ??
                                                            statusStyles.unknown
                                                        }
                                                    >
                                                        {person.status}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell>
                                                    <div className="flex max-w-[180px] flex-wrap gap-1">
                                                        {person.tags?.length ? (
                                                            <>
                                                                {person.tags.slice(0, 2).map((tag) => (
                                                                    <Badge
                                                                        key={tag}
                                                                        variant="secondary"
                                                                        className="text-xs"
                                                                    >
                                                                        {tag}
                                                                    </Badge>
                                                                ))}

                                                                {person.tags.length > 2 && (
                                                                    <Badge variant="outline" className="text-xs">
                                                                        +{person.tags.length - 2}
                                                                    </Badge>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                No tags
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>

                                                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-2">
                                                        <CalendarDays className="size-3.5" />
                                                        {formatDate(person.createdAt)}
                                                    </span>
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    <Link href={`/dashboard/persons/${person._id}`}>
                                                        <Button variant="outline" size="sm" >
                                                            <Eye className="mr-2 size-4" />
                                                            View
                                                        </Button>
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                                <div className="mb-4 rounded-full bg-muted p-4">
                                    <Users className="size-8 text-muted-foreground" />
                                </div>

                                <h3 className="text-lg font-semibold">No persons found</h3>

                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    You have not added any persons to your investigations yet.
                                    Add a person from an existing case to see them here.
                                </p>

                                <Link href="/dashboard/cases">
                                    <Button variant="outline" className="mt-5">
                                        View Investigations
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </CardContent>
                </Card>
           </CardContent>
        </Card>
    );
}

export default AllPersonsPage;
