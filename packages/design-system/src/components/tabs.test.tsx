import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

function Example({
  variant,
  onValueChange,
}: {
  variant?: 'underline' | 'segmented';
  onValueChange?: (v: string) => void;
}) {
  return (
    <Tabs defaultValue="npm" variant={variant} onValueChange={onValueChange}>
      <TabsList aria-label="Package manager">
        <TabsTrigger value="npm">npm</TabsTrigger>
        <TabsTrigger value="pnpm">pnpm</TabsTrigger>
        <TabsTrigger value="yarn" disabled>
          yarn
        </TabsTrigger>
      </TabsList>
      <TabsContent value="npm">npm install</TabsContent>
      <TabsContent value="pnpm">pnpm add</TabsContent>
      <TabsContent value="yarn">yarn add</TabsContent>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('exposes tablist / tab / tabpanel semantics', () => {
    render(<Example />);
    expect(screen.getByRole('tablist', { name: 'Package manager' })).toBeInTheDocument();
    const npm = screen.getByRole('tab', { name: 'npm' });
    expect(npm).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent('npm install');
    expect(panel).toHaveAttribute('aria-labelledby', npm.id);
    expect(npm).toHaveAttribute('aria-controls', panel.id);
  });

  it('switches panels on click', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await user.click(screen.getByRole('tab', { name: 'pnpm' }));
    expect(screen.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('pnpm add');
    expect(onValueChange).toHaveBeenCalledWith('pnpm');
  });

  it('supports arrow-key navigation and skips disabled tabs', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'npm' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'pnpm' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    // yarn is disabled: focus wraps to npm.
    expect(screen.getByRole('tab', { name: 'npm' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'pnpm' })).toHaveFocus();
  });

  it('applies the variant styling', () => {
    render(<Example variant="segmented" />);
    expect(screen.getByRole('tablist').className).toContain('bg-bg-subtle');
    expect(screen.getByRole('tab', { name: 'npm' }).className).toContain(
      'data-[state=active]:bg-surface',
    );
  });
});
