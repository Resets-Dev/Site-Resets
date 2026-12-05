import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  pointerWithin,
  type DragEndEvent,
} from '@dnd-kit/core';
import { GripVertical } from 'lucide-react';
import { stages, type Case, type Stage } from './data';

function BoardCard({
  item,
  details,
  move,
}: {
  item: Case;
  details: (id: string) => void;
  move: (id: string, stage: Stage) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item.id });
  return (
    <div
      ref={setNodeRef}
      className="gci-board-card"
      data-dragging={isDragging || undefined}
      style={
        transform
          ? {
              transform:
                'translate3d(' + transform.x + 'px,' + transform.y + 'px,0)',
            }
          : undefined
      }
    >
      <div className="gci-board-card__head">
        <button
          type="button"
          className="gci-text"
          onClick={() => details(item.id)}
        >
          {item.title}
        </button>
        <button
          type="button"
          className="gci-grip"
          {...attributes}
          {...listeners}
          aria-label={'Arrastar ' + item.title}
          title="Arrastar"
        >
          <GripVertical size={17} aria-hidden="true" />
        </button>
      </div>
      <span>
        {item.id} · {item.area}
      </span>
      <label>
        <span className="gci-sr">Mover {item.title} para</span>
        <select
          value={item.stage}
          onChange={(event) =>
            move(item.id, event.currentTarget.value as Stage)
          }
        >
          {stages.map((stage) => (
            <option key={stage}>{stage}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

function Column({
  stage,
  cases,
  details,
  move,
}: {
  stage: Stage;
  cases: Case[];
  details: (id: string) => void;
  move: (id: string, stage: Stage) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const items = cases.filter((item) => item.stage === stage);
  return (
    <section
      ref={setNodeRef}
      className="gci-column"
      data-over={isOver || undefined}
      aria-label={stage}
    >
      <div className="gci-column__head">
        <h3>{stage}</h3>
        <span>{items.length}</span>
      </div>
      {items.length ? (
        items.map((item) => (
          <BoardCard key={item.id} item={item} details={details} move={move} />
        ))
      ) : (
        <p className="gci-empty">Nenhum cartão nesta etapa.</p>
      )}
    </section>
  );
}

export function Board({
  cases,
  move,
  details,
}: {
  cases: Case[];
  move: (id: string, stage: Stage) => void;
  details: (id: string) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 7 } }),
  );
  function drop({ active, over }: DragEndEvent) {
    if (over && stages.includes(over.id as Stage))
      move(String(active.id), over.id as Stage);
  }
  return (
    <DndContext
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Para mover pelo teclado, use o seletor de etapa no cartão.',
        },
      }}
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragEnd={drop}
    >
      <div className="gci-board">
        {stages.map((stage) => (
          <Column
            key={stage}
            stage={stage}
            cases={cases}
            details={details}
            move={move}
          />
        ))}
      </div>
    </DndContext>
  );
}
