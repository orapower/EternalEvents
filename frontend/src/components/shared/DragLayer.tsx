import { DragOverlay } from '@dnd-kit/core';

interface Props {
  activeLabel: string | null;
}

export function DragLayer({ activeLabel }: Props) {
  return (
    <DragOverlay>
      {activeLabel ? (
        <div className="drag-overlay">{activeLabel}</div>
      ) : null}
    </DragOverlay>
  );
}
