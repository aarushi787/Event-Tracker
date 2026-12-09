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
      <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta">Your field guide</p>
      <div className="mt-1 flex items-center justify-between gap-4 border-b border-rule pb-6">
        <h1 className="font-serif text-4xl text-ink">Margin Notes</h1>
        <Button
          nativeButton={false}
          render={<a href="/api/notes/export" />}
          variant="outline"
          size="sm"
          className="rounded-full border-rule text-stone hover:text-ink"
        >
          Export Markdown
        </Button>
      </div>

      <form className="mt-6">
        <Input name="q" placeholder="Search notes by text or tag…" defaultValue={query} />
      </form>

      <div className="mt-6 space-y-3">
        {notes.map((note, index) => (
          <Link
            key={note.id}
            href={`/events/${note.event.slug}`}
            className="glass-card fade-in-up block p-4 text-[13px]"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-lg text-ink">{note.event.title}</span>
              <Badge variant="outline" className="border-rule text-stone">
                {note.section}
              </Badge>
            </div>
            <p className="mt-1 line-clamp-2 text-stone">{note.contentText}</p>
            {note.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {note.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-sand text-ink">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </Link>
        ))}

        {notes.length === 0 && (
          <p className="font-mono text-[11px] uppercase tracking-widest text-stone">
            {query ? "No notes match your search." : "You haven't written any notes yet."}
          </p>
        )}
      </div>

      <h2 className="mt-10 border-b border-rule pb-2 font-serif text-2xl text-ink">Action items</h2>
      <div className="mt-4">
        <ActionItemsPanel eventId={null} slug={null} actionItems={actionItems} />
      </div>
    </div>
  );
}
