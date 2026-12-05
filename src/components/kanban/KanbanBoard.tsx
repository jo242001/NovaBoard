import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Box } from '@mui/material';
import { STATUS_META, TASK_STATUSES } from '@/constants';
import { useUpdateTask } from '@/hooks/queries/useTasks';
import { usePermissions } from '@/hooks/usePermissions';
import type { Task } from '@/types';
import { groupTasksByStatus, isTaskStatus } from '@/utils/task';
import { KanbanCardBody } from './KanbanCard';
import { KanbanColumn } from './KanbanColumn';

/** Prefer the column under the pointer; fall back to the most-overlapped column. */
const collisionDetection: CollisionDetection = (args) => {
  const pointer = pointerWithin(args);
  return pointer.length > 0 ? pointer : rectIntersection(args);
};

const columnLabel = (id: unknown) => (isTaskStatus(id) ? STATUS_META[id].label : 'a new position');

export const KanbanBoard = ({ tasks }: { tasks: readonly Task[] }) => {
  const updateTask = useUpdateTask();
  const { can } = usePermissions();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  );

  const grouped = useMemo(() => groupTasksByStatus(tasks), [tasks]);
  const activeTask = useMemo(
    () => tasks.find((task) => task.id === activeId) ?? null,
    [tasks, activeId],
  );

  const findTask = (id: unknown) => tasks.find((task) => task.id === id);

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${findTask(active.id)?.key ?? 'task'}.`,
    onDragOver: ({ active, over }) =>
      over ? `${findTask(active.id)?.key ?? 'Task'} is over ${columnLabel(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? `Moved ${findTask(active.id)?.key ?? 'task'} to ${columnLabel(over.id)}.`
        : `${findTask(active.id)?.key ?? 'Task'} was dropped outside a column.`,
    onDragCancel: ({ active }) =>
      `Move cancelled. ${findTask(active.id)?.key ?? 'Task'} was not moved.`,
  };

  const onDragStart = (event: DragStartEvent) => setActiveId(String(event.active.id));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over || !isTaskStatus(over.id)) return;
    const task = findTask(active.id);
    if (!task || task.status === over.id) return;
    updateTask.mutate({ id: task.id, status: over.id });
  };

  const board = (
    <Box
      sx={{
        display: 'grid',
        gap: 1.5,
        alignItems: 'stretch',
        gridTemplateColumns: 'repeat(4, minmax(272px, 1fr))',
        overflowX: 'auto',
        pb: 1,
      }}
    >
      {TASK_STATUSES.map((status) => (
        <KanbanColumn key={status} status={status} tasks={grouped[status]} />
      ))}
    </Box>
  );

  // Read-only roles still see the board; they just cannot drag.
  if (!can('task:update')) return board;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      accessibility={{ announcements }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      {board}
      <DragOverlay dropAnimation={{ duration: 160, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
        {activeTask ? (
          <Box sx={{ width: 272 }}>
            <KanbanCardBody task={activeTask} overlay />
          </Box>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
