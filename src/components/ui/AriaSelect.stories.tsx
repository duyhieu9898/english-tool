import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { AriaSelect } from './AriaSelect';

const meta = {
  title: 'UI/Aria Select',
  component: AriaSelect,
  args: {
    label: 'Topic',
    onChange: fn(),
    value: '',
    options: [
      { value: '', label: 'All topics' },
      { value: 'fiction', label: 'Fiction' },
      { value: 'history', label: 'History' },
    ],
  },
  render: function SelectExample(args) {
    const [value, setValue] = useState(args.value);
    return <AriaSelect {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof AriaSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const screen = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /topic/i });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const list = await screen.findByRole('listbox');
    await expect(within(list).getByRole('option', { name: 'All topics' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(trigger).toHaveTextContent('Fiction');
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const reopened = await screen.findByRole('listbox');
    await waitFor(() => expect(within(reopened).getByRole('option', { name: 'Fiction' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };
export const Invalid: Story = { args: { isInvalid: true } };
