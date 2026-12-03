import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { dismissToast, toast, Toaster } from './toast';

beforeAll(() => {
  // jsdom lacks pointer capture, which Radix Toast uses for swipe-to-dismiss.
  const proto = Element.prototype as unknown as Record<string, unknown>;
  proto.hasPointerCapture ??= () => false;
  proto.setPointerCapture ??= () => {};
  proto.releasePointerCapture ??= () => {};
});

afterEach(() => {
  act(() => dismissToast());
});

/** The toast element (Radix renders each toast as an <li> in the viewport list). */
const toastFor = (text: string) => screen.getByText(text).closest('li')!;

describe('Toast', () => {
  it('toast() shows a titled toast with description in the notifications region', async () => {
    render(<Toaster />);
    act(() => {
      toast({ title: 'Settings saved', description: 'Theme set to dark.' });
    });
    const region = screen.getByRole('region', { name: /Notifications/ });
    await screen.findByText('Settings saved');
    const item = toastFor('Settings saved');
    expect(region).toContainElement(item);
    expect(item).toHaveTextContent('Theme set to dark.');
  });

  it('variants set data-variant; danger toasts are assertive', async () => {
    render(<Toaster />);
    act(() => {
      toast.success('Copied');
      toast.error('Upload failed', { description: 'This is a preview: nothing was uploaded.' });
    });
    await screen.findByText('Upload failed');
    expect(toastFor('Copied')).toHaveAttribute('data-variant', 'success');
    expect(toastFor('Upload failed')).toHaveAttribute('data-variant', 'danger');
    // Radix announces through a separate live region; danger toasts use an assertive one.
    await waitFor(() => {
      const live = screen
        .getAllByRole('status')
        .filter((el) => el.getAttribute('aria-live') === 'assertive');
      expect(live.some((el) => el.textContent?.includes('Upload failed'))).toBe(true);
    });
  });

  it('dismiss button closes the toast', async () => {
    const user = userEvent.setup();
    render(<Toaster />);
    act(() => {
      toast('Hello');
    });
    await user.click(await screen.findByRole('button', { name: 'Dismiss notification' }));
    await waitFor(() => expect(screen.queryByText('Hello')).not.toBeInTheDocument());
  });

  it('action runs its handler', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Toaster />);
    act(() => {
      toast({
        title: 'Item removed',
        action: { label: 'Undo', altText: 'Undo the removal', onClick },
      });
    });
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('dismissToast(id) closes one; reusing an id replaces instead of stacking', async () => {
    render(<Toaster />);
    let first = '';
    act(() => {
      first = toast({ title: 'Uploading 1/3', id: 'upload' });
    });
    expect(first).toBe('upload');
    act(() => {
      toast({ title: 'Uploading 2/3', id: 'upload' });
      toast('Other');
    });
    expect(await screen.findByText('Uploading 2/3')).toBeInTheDocument();
    expect(screen.queryByText('Uploading 1/3')).not.toBeInTheDocument();
    act(() => dismissToast('upload'));
    await waitFor(() => expect(screen.queryByText('Uploading 2/3')).not.toBeInTheDocument());
    expect(screen.getByText('Other')).toBeInTheDocument();
  });

  it('keeps at most three toasts', async () => {
    render(<Toaster />);
    act(() => {
      for (let i = 1; i <= 5; i += 1) toast(`Toast ${i}`);
    });
    await screen.findByText('Toast 5');
    expect(screen.queryByText('Toast 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Toast 2')).not.toBeInTheDocument();
    expect(screen.getByText('Toast 3')).toBeInTheDocument();
  });
});
