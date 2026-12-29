import { groupByDay } from '#/lib/group-by-day';

interface DayGroupsProps<T> {
  items: T[];
  getDate: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
}

export function DayGroups<T>({ items, getDate, renderItem }: DayGroupsProps<T>) {
  return (
    <div className="space-y-6">
      {groupByDay(items, getDate).map((group) => (
        <section key={group.label}>
          <h3 className="mb-1.5 border-b pb-2 text-sm font-semibold">{group.label}</h3>
          <ul>{group.items.map(renderItem)}</ul>
        </section>
      ))}
    </div>
  );
}
