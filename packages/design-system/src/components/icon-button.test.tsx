import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './icon-button';

const Icon = () => (
  <svg data-testid="icon" aria-hidden="true">
    <path d="M0 0h1" />
  </svg>
);

describe('IconButton', () => {
  it('is named by its required aria-label', () => {
    render(
      <IconButton aria-label="Close panel">
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Close panel' });
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('handles clicks and disabled state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton aria-label="Refresh" onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <IconButton aria-label="Refresh" onClick={onClick} disabled>
        <Icon />
      </IconButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('loading replaces the icon with a spinner and sets aria-busy', () => {
    render(
      <IconButton aria-label="Sync" loading>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Sync' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toBeDisabled();
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
  });

  it('asChild keeps the accessible name on the child', () => {
    render(
      <IconButton aria-label="Open on GitHub" asChild>
        <a href="https://github.com/startupjafari">
          <Icon />
        </a>
      </IconButton>,
    );
    expect(screen.getByRole('link', { name: 'Open on GitHub' })).toBeInTheDocument();
  });
});
