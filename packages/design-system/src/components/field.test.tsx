import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './checkbox';
import { Field } from './field';
import { Input } from './input';
import { Select } from './select';
import { Textarea } from './textarea';

describe('Field + controls wiring', () => {
  it('labels the input and links the hint', () => {
    render(
      <Field label="Endpoint" hint="Include the port">
        <Input placeholder="http://localhost:9000" />
      </Field>,
    );
    const input = screen.getByLabelText('Endpoint');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAccessibleDescription('Include the port');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('marks the control invalid and announces the error with the hint', () => {
    render(
      <Field label="Access key" hint="20 characters" error="Access key is required" required>
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: /Access key/ });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('20 characters Access key is required');
  });

  it('keeps an explicit id and merges an existing aria-describedby', () => {
    render(
      <>
        <p id="extra">Extra help</p>
        <Field label="Region" hint="Closest to you" id="region">
          <Input aria-describedby="extra" />
        </Field>
      </>,
    );
    const input = screen.getByLabelText('Region');
    expect(input).toHaveAttribute('id', 'region');
    expect(input).toHaveAccessibleDescription('Extra help Closest to you');
  });

  it('wires Textarea and Select the same way', () => {
    render(
      <>
        <Field label="Notes" hint="Markdown supported">
          <Textarea />
        </Field>
        <Field label="Theme" error="Pick a theme">
          <Select defaultValue="">
            <option value="">Choose…</option>
            <option value="dark">Dark</option>
          </Select>
        </Field>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveAccessibleDescription(
      'Markdown supported',
    );
    const select = screen.getByRole('combobox', { name: 'Theme' });
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('Pick a theme');
  });

  it('disables the control through the Field', () => {
    render(
      <Field label="Bucket" disabled>
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText('Bucket')).toBeDisabled();
  });

  it('typing works and the visible label focuses the input', async () => {
    const user = userEvent.setup();
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );
    await user.click(screen.getByText('Name'));
    expect(screen.getByLabelText('Name')).toHaveFocus();
    await user.keyboard('jafari');
    expect(screen.getByLabelText('Name')).toHaveValue('jafari');
  });

  it('Input works standalone with invalid', () => {
    render(<Input aria-label="Search" invalid />);
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('Checkbox: label row toggles, description is linked, indeterminate is applied', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Checkbox label="Keep versions" description="Retain old objects" />,
    );
    const box = screen.getByRole('checkbox', { name: 'Keep versions' });
    expect(box).toHaveAccessibleDescription('Retain old objects');
    await user.click(screen.getByText('Keep versions'));
    expect(box).toBeChecked();
    rerender(<Checkbox label="Keep versions" description="Retain old objects" indeterminate />);
    expect((box as HTMLInputElement).indeterminate).toBe(true);
    expect(box).toBePartiallyChecked();
  });
});
