import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Inbox } from 'lucide-react';
import { DayGroups } from '#/components/DayGroups';
import { EmptyState } from '#/components/EmptyState';
import { Pagination } from '#/components/Pagination';
import { Button } from '#/components/ui/button';
import { TransactionRow } from './TransactionRow';
import type { ActivityItem } from '#/types/dashboard';

interface RecentActivityProps {
  items: ActivityItem[];
  totalCount?: number;
  onSend: () => void;
}

const PAGE_SIZE = 10;

export function RecentActivity({ items, totalCount = 0, onSend }: RecentActivityProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section className="rounded-3xl bg-background p-5 sm:p-7">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Activity</h2>
        {items.length > 0 && (
          <Button asChild variant="link" size="sm" className="px-0">
            <Link to="/payments/transfers">View all</Link>
          </Button>
        )}
      </header>

      {items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No activity yet"
          description="Money you send and receive on Topr shows up here."
        >
          <Button type="button" onClick={onSend}>
            Send money
          </Button>
        </EmptyState>
      ) : (
        <>
          <DayGroups
            items={paginatedItems}
            getDate={(item) => item.occurredAt}
            renderItem={(item) => <TransactionRow key={item.id} item={item} />}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(startIndex + PAGE_SIZE, items.length)} of{' '}
            {totalCount} transactions
          </p>
        </>
      )}
    </section>
  );
}
