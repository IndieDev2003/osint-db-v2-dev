"use client";

import { Clock, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createTimelineEvent,
  deleteTimelineEventById,
  type SerializedTimelineEvent,
} from "@/lib/server/timeline.server";

interface Props {
  caseId: string;
  events: SerializedTimelineEvent[];
}

export default function CaseTimeline({ caseId, events }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [occurredAt, setOccurredAt] = useState(() =>
    new Date().toISOString().slice(0, 16),
  );
  const [category, setCategory] =
    useState<SerializedTimelineEvent["category"]>("observation");
  const [confidence, setConfidence] = useState<"low" | "medium" | "high">(
    "medium",
  );
  const [source, setSource] = useState("");
  const [description, setDescription] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createTimelineEvent({
        caseId,
        title,
        description,
        occurredAt,
        category,
        confidence,
        source,
      });

      if (res.success) {
        toast.success(res.message);
        setTitle("");
        setDescription("");
        setSource("");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="size-5" />
          Investigation Timeline
        </CardTitle>
        <CardDescription>
          Chronological sequence of observed events, reconnaissance milestones,
          and evidence discoveries.
        </CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 size-4" />
            Add Event
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No timeline events recorded yet. Add key dates and investigative
            milestones to build the case chronology.
          </p>
        ) : (
          <div className="space-y-4 border-l-2 border-muted pl-4">
            {events.map((event) => (
              <div
                key={event._id}
                className="relative flex flex-col justify-between gap-2 rounded-lg border p-3 sm:flex-row sm:items-start"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {new Date(event.occurredAt).toLocaleString()}
                    </span>
                    <Badge variant="outline" className="capitalize">
                      {event.category}
                    </Badge>
                    <Badge variant="secondary" className="capitalize">
                      {event.confidence} confidence
                    </Badge>
                  </div>
                  <p className="font-medium">{event.title}</p>
                  {event.description && (
                    <p className="text-sm text-muted-foreground">
                      {event.description}
                    </p>
                  )}
                  {event.source && (
                    <p className="text-xs text-muted-foreground">
                      Source: {event.source}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={isPending}
                  aria-label="Delete timeline event"
                  onClick={() =>
                    startTransition(async () => {
                      const res = await deleteTimelineEventById(
                        event._id,
                        caseId,
                      );
                      if (res.success) {
                        toast.success(res.message);
                        router.refresh();
                      } else {
                        toast.error(res.message);
                      }
                    })
                  }
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Timeline Event</DialogTitle>
            <DialogDescription>
              Record a timestamped event for this case.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="tl-title">Event Title</Label>
              <Input
                id="tl-title"
                required
                placeholder="e.g. Phishing domain registered"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="tl-date">Occurred At</Label>
                <Input
                  id="tl-date"
                  type="datetime-local"
                  required
                  value={occurredAt}
                  onChange={(e) => setOccurredAt(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="tl-cat">Category</Label>
                <select
                  id="tl-cat"
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as SerializedTimelineEvent["category"],
                    )
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="observation">Observation</option>
                  <option value="recon">Reconnaissance</option>
                  <option value="evidence">Evidence</option>
                  <option value="incident">Incident</option>
                  <option value="milestone">Milestone</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="tl-conf">Confidence</Label>
                <select
                  id="tl-conf"
                  value={confidence}
                  onChange={(e) =>
                    setConfidence(e.target.value as "low" | "medium" | "high")
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="tl-source">Source</Label>
                <Input
                  id="tl-source"
                  placeholder="RDAP / Analyst"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="tl-desc">Notes</Label>
              <Textarea
                id="tl-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Add Event"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
