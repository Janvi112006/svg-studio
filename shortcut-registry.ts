"use client";

import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import type { ProjectSummary } from "@/types/project.types";

function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

interface ProjectCardProps {
  project: ProjectSummary;
  onDelete: (id: string) => void;
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card className="group relative flex flex-col justify-between transition-shadow hover:shadow-md">
      <Link href={`/projects/${project.id}`} className="flex flex-1 flex-col">
        <CardHeader>
          <CardTitle className="truncate">{project.name}</CardTitle>
          <CardDescription>Saved locally in this browser</CardDescription>
        </CardHeader>
        <div className="mx-4 flex h-20 items-center justify-center rounded-md bg-canvas-bg text-xs text-muted-foreground">
          Thumbnail preview lands once export exists
        </div>
      </Link>
      <CardFooter>
        <span className="text-xs text-muted-foreground">Updated {formatRelativeDate(project.updatedAt)}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Delete project"
          onClick={(e) => {
            e.preventDefault();
            setConfirmOpen(true);
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{project.name}&rdquo;?</DialogTitle>
            <DialogDescription>
              This permanently removes it from this browser&apos;s local storage. There is no
              undo and no server copy.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(project.id);
                setConfirmOpen(false);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
