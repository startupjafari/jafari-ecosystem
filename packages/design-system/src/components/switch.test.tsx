import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Field } from './field';
import { Switch } from './switch';

describe('Switch', () => {
  it('has switch semantics and toggles with click and Space', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Encryption at rest" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch', { name: 'Encryption at rest' });
    expect(control).toHaveAttribute('aria-checked', 'false');
    await user.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
    await user.keyboard(' ');
    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(onCheckedChange.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });

  it('supports controlled state', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Sync" checked onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch', { name: 'Sync' });
    await user.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('is named and described by a surrounding Field', async () => {
    const user = userEvent.setup();
    render(
      <Field label="Telemetry" hint="Off by default" layout="inline">
        <Switch />
      </Field>,
    );
    const control = screen.getByRole('switch', { name: 'Telemetry' });
    expect(control).toHaveAccessibleDescription('Off by default');
    await user.click(screen.getByText('Telemetry'));
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="Locked" disabled />);
    const control = screen.getByRole('switch', { name: 'Locked' });
    expect(control).toBeDisabled();
    await user.click(control);
    expect(control).toHaveAttribute('aria-checked', 'false');
  });
});
