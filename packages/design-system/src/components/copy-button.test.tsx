import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CopyButton } from './copy-button';

describe('CopyButton', () => {
  it('copies the value and confirms visually and to screen readers', async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();
    render(<CopyButton value="pnpm add @startupjafari/charts" onCopied={onCopied} />);
    const button = screen.getByRole('button', { name: 'Copy' });
    await user.click(button);
    expect(await navigator.clipboard.readText()).toBe('pnpm add @startupjafari/charts');
    expect(onCopied).toHaveBeenCalledWith('pnpm add @startupjafari/charts');
    expect(screen.getByRole('button', { name: 'Copied' })).toHaveAttribute('data-state', 'copied');
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
  });

  it('accepts a function value resolved at click time', async () => {
    const user = userEvent.setup();
    let n = 1;
    render(<CopyButton value={() => `value-${n}`} />);
    n = 2;
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await navigator.clipboard.readText()).toBe('value-2');
  });

  it('shows a visible label when asked', async () => {
    const user = userEvent.setup();
    render(<CopyButton value="x" showLabel label="Copy command" copiedLabel="Copied!" />);
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument();
  });

  it('resets the feedback after the timeout', async () => {
    const user = userEvent.setup();
    render(<CopyButton value="x" feedbackDuration={60} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Copy' })).toHaveAttribute('data-state', 'idle'),
    );
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('reports failure when the clipboard and the fallback both fail', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    const execCommand = vi.fn(() => false);
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
    const onCopyError = vi.fn();
    render(<CopyButton value="secret" onCopyError={onCopyError} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(onCopyError).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copy failed' })).toHaveAttribute(
      'data-state',
      'error',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
  });

  it('uses the execCommand fallback when the Clipboard API rejects', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('insecure context'));
    const execCommand = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
    render(<CopyButton value="fallback" />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(document.querySelector('textarea')).toBeNull();
  });
});
