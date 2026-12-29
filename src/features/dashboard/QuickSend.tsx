import { Plus } from 'lucide-react';
import { UserAvatar } from '#/components/UserAvatar';
import type { Person } from '#/types';

interface QuickSendProps {
  people: Person[];
  onPick: (person: Person) => void;
  onNew: () => void;
}

const itemClass =
  'flex w-18 shrink-0 flex-col items-center gap-2 rounded-2xl text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/40';

export function QuickSend({ people, onPick, onNew }: QuickSendProps) {
  return (
    <section>
      <h2 className="mb-3 text-2xl font-bold tracking-tight">Send again</h2>
      <div className="flex gap-3 overflow-x-auto pb-1 max-md:[scrollbar-width:none]! max-md:[&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={onNew} className={itemClass}>
          <span className="flex size-16 items-center justify-center rounded-full bg-background">
            <Plus className="size-6" />
          </span>
          New
        </button>
        {people.map((person) => (
          <button
            key={person.id}
            type="button"
            onClick={() => onPick(person)}
            className={itemClass}
          >
            <UserAvatar name={person.username} className="size-16 bg-background text-lg" />
            <span className="w-full truncate">{person.username}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
