
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import UserAvatar from "./_components/UserAvatar";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleUserRound,
  FileText,
  Fingerprint,
  Mail,
  ShieldCheck,
  Users,
  Image,
} from "lucide-react";

async function UserProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Unable to load profile</CardTitle>
            <CardDescription>
              Please sign in to view your account information.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const user = session.user;

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    : "Not available";

  const statistics = [
    {
      title: "Cases",
      description: "Your investigation cases",
      icon: BriefcaseBusiness,
      href: "/dashboard/cases",
      iconStyle: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Evidence",
      description: "Collected investigation evidence",
      icon: FileText,
      href: "/dashboard/evidence",
      iconStyle: "bg-orange-500/10 text-orange-500",
    },
    {
      title: "Persons",
      description: "People linked to investigations",
      icon: Users,
      href: "/dashboard/persons",
      iconStyle: "bg-purple-500/10 text-purple-500",
    },
  ];

  return (
    <Card className="space-y-6">
      {/* Page Heading */}
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleUserRound className="size-4" />
          Account
          <span>/</span>
          Profile
        </div>

        <CardTitle className="text-2xl font-semibold tracking-tight">
          My Profile
        </CardTitle>

        <CardDescription className="text-sm text-muted-foreground">
          Manage your account information and view your investigation workspace.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Profile Overview */}
        <Card className="overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent" />

          <CardContent className="-mt-12 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="rounded-2xl border-4 border-background bg-background">
                  <UserAvatar
                    avatarImage={user.image ?? ""}
                    emailVerified={user.emailVerified}
                  />
                </div>

                <div className="min-w-0 space-y-1 pb-1">
                  <h2 className="truncate text-xl font-semibold">
                    {user.name}
                  </h2>

                  <p className="truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pb-1">
                <Badge
                  variant={user.emailVerified ? "default" : "secondary"}
                  className="gap-1"
                >
                  {user.emailVerified ? (
                    <CheckCircle2 className="size-3" />
                  ) : (
                    <Mail className="size-3" />
                  )}

                  {user.emailVerified
                    ? "Email Verified"
                    : "Email Not Verified"}
                </Badge>

                <Badge variant="outline">
                  <ShieldCheck className="mr-1 size-3" />
                  Account
                </Badge>
              </div>
            </div>

            <div className="grid gap-3 border-t pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                <div className="flex size-9 items-center justify-center rounded-md bg-background border">
                  <Mail className="size-4 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Email Address
                  </p>
                  <p className="truncate text-sm font-medium">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                <div className="flex size-9 items-center justify-center rounded-md bg-background border">
                  <CalendarDays className="size-4 text-muted-foreground" />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Member Since
                  </p>
                  <p className="text-sm font-medium">
                    {formattedDate}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workspace Statistics */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              Investigation Workspace
            </h2>

            <p className="text-sm text-muted-foreground">
              Access and manage your investigation resources.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <Card
                  key={item.title}
                  className="group transition-all hover:-translate-y-1 hover:shadow-md"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex size-11 items-center justify-center rounded-xl ${item.iconStyle}`}
                      >
                        <Icon className="size-5" />
                      </div>

                      <Badge variant="outline">
                        Workspace
                      </Badge>
                    </div>

                    <CardTitle className="pt-2">
                      {item.title}
                    </CardTitle>

                    <CardDescription>
                      {item.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="flex items-center justify-between border-t pt-4">
                      <span className="text-xs text-muted-foreground">
                        Explore your {item.title.toLowerCase()}
                      </span>

                      <Link href={item.href}>
                        <Button
                          variant="ghost"
                          size="sm"

                          className="group-hover:text-primary"
                        >
                          Explore
                          <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg border bg-muted/40">
                <Fingerprint className="size-4 text-muted-foreground" />
              </div>

              <div>
                <CardTitle className="text-base">
                  Account Information
                </CardTitle>

                <CardDescription>
                  Basic information associated with your account.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted-foreground">
                Full Name
              </span>

              <span className="text-sm font-medium">
                {user.name}
              </span>
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted-foreground">
                Email
              </span>

              <span className="text-sm font-medium">
                {user.email}
              </span>
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted-foreground">
                Email Verification
              </span>

              <Badge
                variant={user.emailVerified ? "default" : "secondary"}
              >
                {user.emailVerified ? "Verified" : "Not Verified"}
              </Badge>
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted-foreground">
                Account Created
              </span>

              <span className="text-sm font-medium">
                {formattedDate}
              </span>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

export default UserProfilePage;
