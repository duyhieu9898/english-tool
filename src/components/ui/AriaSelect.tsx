// Adapted from shadcn/ui aria-vega Select for the LingoMe UI v1 tokens.
import { cn } from '@/utils/cn';
import { useRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Button, ListBox, ListBoxItem, Popover, Select, SelectValue } from 'react-aria-components';

type Option = { value: string; label: string };
type AriaSelectProps = {
  label: string;
  options: readonly Option[];
  value: string | null;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
};

export function AriaSelect({ label, options, value, onChange, className, placeholder, isRequired, isDisabled, isInvalid }: AriaSelectProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  // React Aria reserves the empty key. Prefix every value so even "All topics" has a key.
  const keyFor = (optionValue: string) => 'option:' + optionValue;

  return (
    <Select
      aria-label={label}
      value={value === null ? null : keyFor(value)}
      placeholder={placeholder}
      isRequired={isRequired}
      onChange={(key) => {
        const option = options.find((item) => keyFor(item.value) === key);
        if (!option) return;
        onChange(option.value);
        // Filtering can update the popover collection before React Aria restores focus.
        window.setTimeout(() => {
          const button = trigger.current;
          if (button && button.ownerDocument.activeElement === button.ownerDocument.body) {
            button.focus({ preventScroll: true });
          }
        }, 100);
      }}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      className={cn("w-fit min-w-0 max-w-full", className)}
      data-slot="select"
    >
      <Button
        ref={trigger}
        data-slot="select-trigger"
        className="flex min-h-10 w-full items-center justify-between gap-2 rounded-control border-2 border-muted bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent focus-visible:shadow-none aria-invalid:border-danger aria-invalid:focus-visible:outline-danger disabled:opacity-50 pointer-coarse:min-h-11"
      >
        <SelectValue className="min-w-0 truncate text-left data-placeholder:text-muted" />
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted" />
      </Button>
      <Popover
        data-slot="select-content"
        placement="bottom start"
        className="z-50 w-max min-w-[var(--trigger-width)] max-w-[min(22rem,calc(100vw-2rem))] overflow-auto rounded-control border-2 border-divider bg-surface p-1 text-ink shadow-md"
      >
        <ListBox aria-label={label} className="outline-none">
          {options.map((item) => (
            <ListBoxItem
              key={item.value}
              id={keyFor(item.value)}
              textValue={item.label}
              data-slot="select-item"
              className="flex min-h-9 cursor-default items-center justify-between gap-2 rounded-control px-3 py-2 text-sm data-focused:bg-soft data-focused:text-accent data-selected:font-bold pointer-coarse:min-h-11"
            >
              {({ isSelected }) => (
                <>
                  <span className="min-w-0 wrap-break-word">{item.label}</span>
                  {isSelected && <Check aria-hidden className="size-4 shrink-0 text-accent" />}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}
