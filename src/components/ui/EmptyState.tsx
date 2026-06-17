import { CalendarX, Scissors, Users, Search } from 'lucide-react';

interface EmptyStateProps {
  icon?: 'calendar' | 'scissors' | 'users' | 'search';
  title: string;
  description: string;
  action?: React.ReactNode;
}

const icons = {
  calendar: CalendarX,
  scissors: Scissors,
  users: Users,
  search: Search,
};

export function EmptyState({ icon = 'calendar', title, description, action }: EmptyStateProps) {
  const Icon = icons[icon];
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-primary-400" />
      </div>
      <h3 className="text-lg font-semibold text-primary-900 mb-2">{title}</h3>
      <p className="text-primary-500 mb-6 max-w-sm">{description}</p>
      {action}
    </div>
  );
}
