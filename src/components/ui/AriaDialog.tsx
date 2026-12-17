// Adapted from shadcn/ui aria-vega Dialog for the LingoMe UI v1 tokens.
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';

export { Button as DialogTriggerButton, DialogTrigger } from 'react-aria-components';

export function AriaDialog({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ModalOverlay
      data-slot="dialog-overlay"
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy/50 p-4"
    >
      <Modal
        data-slot="dialog-content"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[25rem] overflow-y-auto rounded-panel border-2 border-divider bg-surface p-4 text-ink shadow-lg sm:p-6"
      >
        <Dialog data-slot="dialog" className="space-y-4 outline-none">
          <header className="flex items-center justify-between gap-2">
            <Heading slot="title" className="text-xl font-bold">{title}</Heading>
            <Button
              slot="close"
              aria-label="Close"
              className="grid size-11 shrink-0 place-items-center rounded-control text-muted hover:bg-soft hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </Button>
          </header>
          {children}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
