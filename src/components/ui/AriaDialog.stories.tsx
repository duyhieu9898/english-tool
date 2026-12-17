import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AriaDialog, DialogTrigger, DialogTriggerButton } from './AriaDialog';
import { Input } from './Field';

const meta = {
  title: 'UI/Aria Dialog',
  component: AriaDialog,
  args: { title: 'Study time', children: null },
  render: (args) => (
    <DialogTrigger>
      <DialogTriggerButton className="min-h-11 rounded-control bg-soft px-4 text-accent">
        Change study time
      </DialogTriggerButton>
      <AriaDialog {...args}>
        <label className="block">
          Minutes
          <Input autoFocus type="number" defaultValue={30} />
        </label>
      </AriaDialog>
    </DialogTrigger>
  ),
} satisfies Meta<typeof AriaDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Change study time' });
    const screen = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const dialog = within(await screen.findByRole('dialog', { name: 'Study time' }));
    const minutes = dialog.getByRole('spinbutton');
    const close = dialog.getByRole('button', { name: 'Close' });
    await waitFor(() => expect(minutes).toHaveFocus());
    await userEvent.tab();
    await expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(minutes).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  },
};
