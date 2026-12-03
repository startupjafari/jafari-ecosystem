import {
  Callout,
  Section,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jafari/design-system';
import { PLATFORMS } from '../content/facts';

const CAPTION =
  'Status of the unpublished v0.1.0 release run. The release workflow builds packages but never publishes them.';

export function Platforms() {
  return (
    <Section
      id="platforms"
      eyebrow="Platforms"
      title="Platform support, as tested."
      description="Installers are built for Linux, Windows and macOS. Only Linux has run the automated tests; Windows and macOS are built in CI and not yet tested on real machines."
      className="border-y border-border bg-bg-subtle"
    >
      {/* Narrow screens: one card per platform, so "CI only" is never off-screen. */}
      <ul className="flex flex-col gap-3 md:hidden" aria-label="Platform support">
        {PLATFORMS.map((p) => (
          <li key={p.os} className="rounded-lg border border-border bg-bg p-4">
            <h3 className="text-base font-semibold text-fg">{p.os}</h3>
            <p className="mt-1 text-caption text-fg-tertiary">{p.requirements}</p>
            <dl className="mt-4 grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-small">
              <dt className="text-fg-tertiary">Packages</dt>
              <dd className="font-mono text-xs leading-5 text-fg-secondary">{p.packages}</dd>
              <dt className="text-fg-tertiary">Built</dt>
              <dd className="text-fg">{p.built}</dd>
              <dt className="text-fg-tertiary">Tested</dt>
              <dd className="text-fg">{p.tested}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-caption text-fg-tertiary md:hidden">{CAPTION}</p>

      <Table
        label="Platform support"
        containerClassName="hidden bg-bg md:block"
        className="min-w-[44rem]"
      >
        <TableCaption>{CAPTION}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[30%]">Platform</TableHead>
            <TableHead>Packages</TableHead>
            <TableHead>Built</TableHead>
            <TableHead className="w-[34%]">Tested</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PLATFORMS.map((p) => (
            <TableRow key={p.os}>
              <TableCell className="align-top">
                <span className="block font-medium text-fg">{p.os}</span>
                <span className="mt-1 block text-caption text-fg-tertiary">{p.requirements}</span>
              </TableCell>
              <TableCell className="align-top font-mono text-xs">{p.packages}</TableCell>
              <TableCell className="align-top">{p.built}</TableCell>
              <TableCell className="align-top">{p.tested}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <Callout variant="warning" title="Unsigned builds">
          Code signing is not set up yet: SmartScreen and Gatekeeper will warn. There is no
          auto-update.
        </Callout>
        <Callout variant="info" title="Nothing to download yet">
          v0.1.0 has no tag and no GitHub release. Build it from source to try it today.
        </Callout>
      </div>
    </Section>
  );
}
