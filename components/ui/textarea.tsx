import * as React from 'react';
import { cn } from '@/lib/utils';

export type TextareaProps = React.ComponentProps<'textarea'> & {
  rows?: number;
};

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, rows, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    {...props}
    className={cn(
      'flex w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground outline-none hover:border-input-hover/50 focus-visible:border-input-focus focus-visible:ring-4 focus-visible:ring-input-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
      className,
    )}
  />
));
Textarea.displayName = 'Textarea';

export { Textarea };
