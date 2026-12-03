import type { PageId } from './route';

export interface NavGroup {
  label: string;
  items: readonly { id: string; label: string }[];
}

/** Sidebar structure; section ids are the anchors used by the pages. */
export const NAV: Record<PageId, readonly NavGroup[]> = {
  overview: [
    {
      label: 'Getting started',
      items: [
        { id: 'principles', label: 'Principles' },
        { id: 'usage', label: 'Using the system' },
        { id: 'theming', label: 'Theming & accents' },
        { id: 'honesty', label: 'Honest previews' },
      ],
    },
  ],
  foundations: [
    {
      label: 'Colour',
      items: [
        { id: 'colors', label: 'Theme colours' },
        { id: 'accents', label: 'Product accents' },
        { id: 'status', label: 'Status & tints' },
        { id: 'syntax', label: 'Syntax colours' },
      ],
    },
    {
      label: 'Type & space',
      items: [
        { id: 'typography', label: 'Typography' },
        { id: 'spacing', label: 'Spacing' },
        { id: 'radii', label: 'Radii' },
      ],
    },
    {
      label: 'Depth & motion',
      items: [
        { id: 'shadows', label: 'Shadows & gradients' },
        { id: 'motion', label: 'Motion' },
        { id: 'layout', label: 'Layout & layers' },
      ],
    },
  ],
  components: [
    {
      label: 'Actions',
      items: [
        { id: 'button', label: 'Button' },
        { id: 'icon-button', label: 'IconButton' },
        { id: 'text-link', label: 'TextLink' },
        { id: 'copy-button', label: 'CopyButton' },
        { id: 'segmented-control', label: 'SegmentedControl' },
      ],
    },
    {
      label: 'Forms',
      items: [
        { id: 'field', label: 'Field & Input' },
        { id: 'checkbox', label: 'Checkbox' },
        { id: 'switch', label: 'Switch' },
      ],
    },
    {
      label: 'Display',
      items: [
        { id: 'badge', label: 'Badge & StatusBadge' },
        { id: 'card', label: 'Card' },
        { id: 'feature-card', label: 'FeatureCard' },
        { id: 'stat', label: 'Stat' },
        { id: 'callout', label: 'Callout & DemoLabel' },
        { id: 'table', label: 'Table' },
        { id: 'feedback', label: 'Empty, loading' },
        { id: 'divider', label: 'Divider' },
      ],
    },
    {
      label: 'Code & previews',
      items: [
        { id: 'code-block', label: 'CodeBlock' },
        { id: 'inline-code', label: 'InlineCode & Kbd' },
        { id: 'window-frame', label: 'WindowFrame' },
      ],
    },
    {
      label: 'Overlays',
      items: [
        { id: 'tabs', label: 'Tabs' },
        { id: 'dialog', label: 'Dialog' },
        { id: 'dropdown-menu', label: 'DropdownMenu' },
        { id: 'tooltip', label: 'Tooltip' },
        { id: 'toast', label: 'Toast' },
      ],
    },
    {
      label: 'Layout',
      items: [
        { id: 'layout-primitives', label: 'Container, Section, Grid' },
        { id: 'prose', label: 'Prose' },
        { id: 'visually-hidden', label: 'VisuallyHidden' },
      ],
    },
  ],
};
