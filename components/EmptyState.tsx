interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-chat-foreground-muted">
      <p className="text-sm font-medium text-chat-foreground">{title}</p>
      {description && <p className="text-xs">{description}</p>}
    </div>
  );
}
