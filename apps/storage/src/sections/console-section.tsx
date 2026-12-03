import { Kbd, Section } from '@jafari/design-system';
import { ConsolePreview } from './console/console-preview';

export function ConsoleSection() {
  return (
    <Section
      id="console"
      eyebrow="Operator console"
      title="An operator console, not a file manager"
      description={
        <>
          The console ships in the same binary and is served at <Mono>/console/</Mono> on the admin
          port. Operators browse buckets and objects, inspect versions, segments and renditions, and
          manage keys, roles, encryption and placement. Objects themselves are written with S3
          clients.
        </>
      }
      tone="subtle"
      container="wide"
    >
      <ul className="-mt-4 mb-6 flex flex-wrap gap-x-6 gap-y-2 text-small text-fg-secondary sm:-mt-6">
        <li>Open a folder in the bucket</li>
        <li>Open an object for its versions, segments and renditions</li>
        <li className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd> closes the details
        </li>
      </ul>
      <ConsolePreview />
    </Section>
  );
}

function Mono({ children }: { children: string }) {
  return <code className="font-mono text-[0.9em] text-fg">{children}</code>;
}
