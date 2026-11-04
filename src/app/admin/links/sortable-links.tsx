"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type ScreenReaderInstructions,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { reorderLinks } from "./actions";
import { useAdminHref } from "@/components/admin/admin-base";

export type LinkItem = {
  id: string;
  kind: "SOCIAL" | "BUTTON";
  label: string;
  url: string;
  icon: string | null;
  highlighted: boolean;
  active: boolean;
  scheduled: boolean;
};

const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    "Para mover, pressione espaço. Use as setas para mudar a posição e espaço de novo para soltar, ou Esc para cancelar.",
};

export function SortableLinks({ initialLinks }: { initialLinks: LinkItem[] }) {
  const [links, setLinks] = useState(initialLinks);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const labelOf = (id: string | number) => links.find((l) => l.id === id)?.label ?? "";
  const positionOf = (id: string | number) => links.findIndex((l) => l.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${labelOf(active.id)} selecionado, posição ${positionOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${labelOf(active.id)} na posição ${positionOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${labelOf(active.id)} solto na posição ${positionOf(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `Movimento de ${labelOf(active.id)} cancelado.`,
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const previous = links;
    const next = arrayMove(
      links,
      links.findIndex((l) => l.id === active.id),
      links.findIndex((l) => l.id === over.id),
    );
    setLinks(next);
    setError(null);
    startTransition(async () => {
      const result = await reorderLinks(next.map((l) => l.id));
      if (result.message) {
        setLinks(previous);
        setError(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {pending ? "Salvando ordem…" : error ?? "Arraste pela alça para reordenar."}
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        accessibility={{ announcements, screenReaderInstructions }}
      >
        <SortableContext items={links} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-2">
            {links.map((l) => (
              <SortableRow key={l.id} link={l} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow({ link }: { link: LinkItem }) {
  const adminHref = useAdminHref();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-background p-3",
        isDragging && "z-10 shadow-lg",
        !link.active && "opacity-50",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`Mover ${link.label}`}
        className="flex size-8 touch-none items-center justify-center rounded text-muted-foreground hover:bg-muted"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={18} />
      </button>
      <span className="flex size-8 shrink-0 items-center justify-center">
        {link.icon && <Icon name={link.icon} size={20} />}
      </span>
      <Link href={adminHref(`/links/${link.id}`)} className="flex min-w-0 flex-1 flex-col hover:underline">
        <span className="truncate font-medium">{link.label}</span>
        <span className="truncate text-xs text-muted-foreground">{link.url}</span>
      </Link>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {link.kind === "SOCIAL" && <Badge variant="secondary">Social</Badge>}
        {link.highlighted && <Badge>Destaque</Badge>}
        {link.scheduled && <Badge variant="outline">Agendado</Badge>}
      </span>
    </li>
  );
}
