import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { searchUserNotes, getAllUserActionItems } from "@/lib/notes";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ActionItemsPanel } from "@/components/notes/action-items-panel";

export const metadata: Metadata = {
  title: "Notes | Pune AI Events",
  description: "Search your notes, contacts, and action items across events.",
};

// Reads the signed-in user's own notes/action items on every request.
export const instant = false;

interface NotesPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function NotesPage({ searchParams }: NotesPageProps) {
  await io();
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { q } = await searchParams;
  const query = q ?? "";
  const [notes, actionItems] = await Promise.all([
    searchUserNotes(session.user.id, query),
    getAllUserActionItems(session.user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl text-ink">Margin Notes</h1>
        <Button
          nativeButton={false}
          render={<a href="/api/notes/export" />}
          variant="outline"
          size="sm"
          className="rounded-full"
        >
          Export Markdown
        </Button>
      </div>

      <form className="mt-6">
        <Input name="q" placeholder="Search notes by text or tag…" defaultValue={query} />
      </form>

      <div className="mt-6 space-y-4">
        {notes.map((note) => (
          <Link
            key={note.id}
            href={`/events/${note.event.slug}`}
            className="block rounded-md border p-3 text-sm transition-colors hover:border-foreground/30"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{note.event.title}</span>
              <Badge variant="outline">{note.section}</Badge>
            </div>
            <p className="mt-1 line-clamp-2 text-muted-foreground">{note.contentText}</p>
            {note.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {note.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </Link>
        ))}

        {notes.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {query ? "No notes match your search." : "You haven't written any notes yet."}
          </p>
        )}
      </div>

      <h2 className="mt-10 font-serif text-xl text-ink">Action items</h2>
      <div className="mt-3">
        <ActionItemsPanel eventId={null} slug={null} actionItems={actionItems} />
      </div>
    </div>
  );
}
