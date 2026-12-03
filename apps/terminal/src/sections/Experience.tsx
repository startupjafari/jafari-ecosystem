import { Section } from '@jafari/design-system';
import { Contrast, Folder, Info, Keyboard, Monitor, SlidersHorizontal } from '@jafari/icons';
import { FeatureList, type FeatureItem } from '../components/FeatureList';

const ITEMS: readonly FeatureItem[] = [
  {
    icon: <Keyboard />,
    title: 'Keyboard-first',
    body: 'Every command is in the palette, the menus and a shortcut. Context menus open with Shift+F10 or the Menu key; lists answer to arrows, Enter and Delete.',
  },
  {
    icon: <SlidersHorizontal />,
    title: 'Remappable hotkeys',
    body: 'Change any shortcut in Settings → Keys. Conflicts are highlighted; menus, the palette and hints update at once.',
  },
  {
    icon: <Contrast />,
    title: 'Light, dark or system',
    body: 'Follows the OS theme without a restart. Compact or comfortable density.',
  },
  {
    icon: <Folder />,
    title: 'Portable Mode',
    body: 'Run from a folder, with the data next to the program. Secrets go to the encrypted vault.',
  },
  {
    icon: <Monitor />,
    title: 'Tray for running tunnels',
    body: 'Off by default. When it is on, closing the last window keeps running tunnels alive in the tray.',
  },
  {
    icon: <Info />,
    title: 'Notifications that matter',
    body: 'While the window is in the background: a lost connection, a stopped tunnel, a long transfer that finished or failed.',
  },
];

export function Experience() {
  return (
    <Section
      id="experience"
      eyebrow="Experience"
      title="Desktop details that stay out of your way."
      description="A Tauri 2 window with an integrated title bar, settings that apply at once, and nothing that phones home."
      className="border-t border-border"
    >
      <FeatureList items={ITEMS} columns={3} />
    </Section>
  );
}
