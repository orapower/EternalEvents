import { useState } from 'react';
import { DragEndEvent, DragStartEvent } from '@dnd-kit/core';

interface UseDragDropOptions {
  onDrop: (draggableId: string, droppableId: string, data: Record<string, unknown>) => Promise<void>;
}

export function useDragDrop({ onDrop }: UseDragDropOptions) {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<Record<string, unknown>>({});

  function handleDragStart(event: DragStartEvent) {
    const data = (event.active.data.current ?? {}) as Record<string, unknown>;
    setActiveData(data);
    setActiveLabel((data.guestName as string) ?? (data.eventName as string) ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveLabel(null);
    const { active, over } = event;
    if (!over) return;
    await onDrop(String(active.id), String(over.id), activeData);
  }

  return { activeLabel, handleDragStart, handleDragEnd };
}
