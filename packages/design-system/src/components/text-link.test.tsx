import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextLink } from './text-link';

describe('TextLink', () => {
  it('internal links stay in the tab and carry no rel', () => {
    render(
      <TextLink href="/products" arrow>
        Products
      </TextLink>,
    );
    const link = screen.getByRole('link', { name: 'Products' });
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('external links open a new tab safely and say so', () => {
    render(
      <TextLink href="https://github.com/startupjafari" external rel="me">
        GitHub
      </TextLink>,
    );
    const link = screen.getByRole('link', { name: /^GitHub\s*\(opens in a new tab\)$/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')!.split(' ').sort()).toEqual(['me', 'noopener', 'noreferrer']);
  });
});
