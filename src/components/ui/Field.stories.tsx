import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Field';

const meta: Meta<typeof Input> = {
  title: 'UI/Field',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['default', 'compact'] },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: 'Short answer', 'aria-label': 'Short answer' },
};

export const Compact: Story = {
  args: { variant: 'compact', placeholder: 'Search vocabulary', 'aria-label': 'Search vocabulary' },
};

export const Error: Story = {
  args: { error: true, placeholder: 'Required field', 'aria-label': 'Required field' },
};
