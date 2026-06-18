"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useTransition } from "react";
import Link from "next/link";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import {
  createListAction,
  deleteListAction,
  type ListActionResult,
} from "@/app/actions/lists";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import type { LeadList } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const initial: ListActionResult = {};

function CreateSubmit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="gap-2">
      <Plus className="h-4 w-4" />
      {pending ? "Creating…" : "Create list"}
    </Button>
  );
}

export function ListsClient({
  lists,
}: {
  lists: Array<LeadList & { item_count: number }>;
}) {
  const [state, action] = useFormState(createListAction, initial);
  const [pending, startTransition] = useTransition();

  function remove(id: string) {
    startTransition(async () => {
      await deleteListAction(id);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardContent className="pt-6">
          <h3 className="mb-3 font-semibold">New list</h3>
          <form action={action} className="space-y-3">
            {state.error ? (
              <p className="text-sm text-destructive">{state.error}</p>
            ) : null}
            {state.message ? (
              <p className="text-sm text-emerald-600">{state.message}</p>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="list_name">List name</Label>
              <Input
                id="list_name"
                name="list_name"
                placeholder="e.g. Q3 priority outreach"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>
            <CreateSubmit />
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        {lists.length === 0 ? (
          <EmptyState
            icon={<ListChecks className="h-5 w-5" />}
            title="No lists yet"
            description="Create a list, then add leads to it from the Leads table using bulk select."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {lists.map((list) => (
              <Card key={list.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">
                        {list.list_name}
                      </h3>
                      {list.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {list.description}
                        </p>
                      ) : null}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => remove(list.id)}
                      disabled={pending}
                      aria-label="Delete list"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {list.item_count} lead{list.item_count === 1 ? "" : "s"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(list.created_at)}
                    </span>
                  </div>
                  <Link
                    href={`/api/export?listId=${list.id}`}
                    className="mt-3 inline-block text-sm text-primary hover:underline"
                  >
                    Export this list →
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
