import {
  Button,
  CopyButton,
  IconButton,
  SegmentedControl,
  TextLink,
  Tooltip,
  buttonClasses,
  iconButtonClasses,
} from '@jafari/design-system';
import {
  ArrowRight,
  Download,
  Github,
  LayoutGrid,
  Menu,
  Plus,
  Settings,
  Table,
} from '@jafari/icons';
import { useState } from 'react';
import { A11y, DocSection, Example, PropsTable, State } from '../../docs/doc';

const focusRing = 'outline-2 outline-offset-2 outline-accent';

export function ButtonDocs() {
  const [loading, setLoading] = useState(false);
  return (
    <DocSection
      id="button"
      title="Button"
      description="Primary actions use the accent; secondary is a hairline button; ghost for toolbars; link for inline actions. Use buttonClasses() to style links as buttons."
    >
      <Example
        title="Variants and sizes"
        code={`<Button>Get started</Button>
<Button variant="secondary">View on GitHub</Button>
<Button variant="ghost">Cancel</Button>
<Button variant="link">Read the docs</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large <ArrowRight /></Button>`}
      >
        <Button>Get started</Button>
        <Button variant="secondary">
          <Github /> View on GitHub
        </Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="link">Read the docs</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">
          Large <ArrowRight />
        </Button>
      </Example>

      <Example
        title="States"
        description="Hover and focus are forced here for review; disabled and loading are real."
      >
        {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
          <div key={variant} className="flex w-full flex-wrap items-start gap-4">
            <State label="default">
              <Button variant={variant}>Deploy</Button>
            </State>
            <State label="hover">
              <Button
                variant={variant}
                className={
                  variant === 'primary'
                    ? 'bg-accent-hover'
                    : variant === 'secondary'
                      ? 'border-control-border bg-surface-hover'
                      : 'bg-surface-hover text-fg'
                }
              >
                Deploy
              </Button>
            </State>
            <State label="focus">
              <Button variant={variant} className={focusRing}>
                Deploy
              </Button>
            </State>
            <State label="disabled">
              <Button variant={variant} disabled>
                Deploy
              </Button>
            </State>
            <State label="loading">
              <Button variant={variant} loading>
                Deploying
              </Button>
            </State>
          </div>
        ))}
      </Example>

      <Example
        title="Loading and links styled as buttons"
        code={`<Button loading={saving} onClick={save}>Save</Button>

<Button asChild variant="secondary">
  <a href="https://github.com/startupjafari/jafari-storage">Build from source</a>
</Button>

// or, without a component:
<a className={buttonClasses('primary', 'lg')} href="/docs">Docs</a>`}
      >
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1500);
          }}
        >
          {loading ? 'Saving' : 'Save'}
        </Button>
        <Button asChild variant="secondary">
          <a href="#/components/button">
            <Download /> Build from source
          </a>
        </Button>
        <a className={buttonClasses('primary', 'md')} href="#/components/button">
          buttonClasses()
        </a>
      </Example>

      <PropsTable
        label="Button"
        rows={[
          {
            name: 'variant',
            type: "'primary' | 'secondary' | 'ghost' | 'link'",
            default: "'primary'",
            description: 'Visual weight.',
          },
          {
            name: 'size',
            type: "'sm' | 'md' | 'lg'",
            default: "'md'",
            description: 'Height 32 / 40 / 48px.',
          },
          {
            name: 'loading',
            type: 'boolean',
            default: 'false',
            description: 'Spinner + aria-busy; blocks clicks.',
          },
          {
            name: 'asChild',
            type: 'boolean',
            default: 'false',
            description: 'Style the child element (e.g. <a>) instead of rendering <button>.',
          },
          {
            name: '…button props',
            type: 'ComponentProps<"button">',
            description: 'type defaults to "button".',
          },
        ]}
      />
      <A11y>
        <li>Native &lt;button type=&quot;button&quot;&gt;; Enter and Space activate it.</li>
        <li>Visible 2px accent focus ring with 2px offset on :focus-visible.</li>
        <li>
          loading sets aria-busy and disables the button; with asChild the link gets aria-disabled.
        </li>
        <li>Icons inside are decorative; the text is the name. Icon-only? Use IconButton.</li>
      </A11y>
    </DocSection>
  );
}

export function IconButtonDocs() {
  return (
    <DocSection
      id="icon-button"
      title="IconButton"
      description="Square icon-only button. aria-label is a required prop; pair it with a Tooltip when the icon is not obvious."
    >
      <Example
        code={`<Tooltip content="Settings">
  <IconButton aria-label="Settings"><Settings /></IconButton>
</Tooltip>
<IconButton aria-label="Add bucket" variant="secondary"><Plus /></IconButton>
<IconButton aria-label="Open menu" variant="primary"><Menu /></IconButton>`}
      >
        <Tooltip content="Settings">
          <IconButton aria-label="Settings">
            <Settings />
          </IconButton>
        </Tooltip>
        <Tooltip content="Add bucket">
          <IconButton aria-label="Add bucket" variant="secondary">
            <Plus />
          </IconButton>
        </Tooltip>
        <IconButton aria-label="Open menu" variant="primary">
          <Menu />
        </IconButton>
        <IconButton aria-label="Small" size="sm" variant="secondary">
          <Plus />
        </IconButton>
        <IconButton aria-label="Large" size="lg" variant="secondary">
          <Plus />
        </IconButton>
        <span className="mx-2 h-6 w-px bg-border" aria-hidden="true" />
        <State label="hover">
          <span
            className={iconButtonClasses(
              'secondary',
              'md',
              'border-control-border bg-surface-hover text-fg',
            )}
          >
            <Settings />
          </span>
        </State>
        <State label="focus">
          <span className={iconButtonClasses('secondary', 'md', focusRing)}>
            <Settings />
          </span>
        </State>
        <State label="disabled">
          <IconButton aria-label="Disabled" variant="secondary" disabled>
            <Settings />
          </IconButton>
        </State>
        <State label="loading">
          <IconButton aria-label="Syncing" variant="secondary" loading>
            <Settings />
          </IconButton>
        </State>
      </Example>
      <PropsTable
        label="IconButton"
        rows={[
          {
            name: 'aria-label',
            type: 'string',
            default: 'required',
            description: 'Accessible name.',
          },
          {
            name: 'variant',
            type: "'ghost' | 'secondary' | 'primary'",
            default: "'ghost'",
            description: 'Visual weight.',
          },
          {
            name: 'size',
            type: "'sm' | 'md' | 'lg'",
            default: "'md'",
            description: '28 / 36 / 44px square.',
          },
          { name: 'loading, asChild', type: 'boolean', description: 'As Button.' },
        ]}
      />
      <A11y>
        <li>TypeScript requires aria-label, so an icon-only control always has a name.</li>
        <li>Touch target: use size=&quot;lg&quot; (44px) for primary mobile controls.</li>
      </A11y>
    </DocSection>
  );
}

export function TextLinkDocs() {
  return (
    <DocSection
      id="text-link"
      title="TextLink"
      description="Links in text and calls to action. external marks links that leave the jafari.tech sites: new tab, rel=noopener noreferrer, ↗ and a screen-reader hint."
    >
      <Example
        code={`<TextLink href="/products" arrow>All products</TextLink>
<TextLink href="https://github.com/startupjafari" external>GitHub</TextLink>
<TextLink href="/privacy" variant="subtle">Privacy</TextLink>
<p>Read the <TextLink href="/docs" underline="always">documentation</TextLink>.</p>`}
      >
        <TextLink href="#/components/text-link" arrow>
          All products
        </TextLink>
        <TextLink href="https://github.com/startupjafari" external>
          GitHub
        </TextLink>
        <TextLink href="#/components/text-link" variant="subtle">
          Privacy
        </TextLink>
        <p className="text-fg-secondary">
          Read the{' '}
          <TextLink href="#/components/text-link" underline="always">
            documentation
          </TextLink>
          .
        </p>
        <State label="focus">
          <TextLink href="#/components/text-link" className={focusRing}>
            Focused link
          </TextLink>
        </State>
      </Example>
      <PropsTable
        label="TextLink"
        rows={[
          {
            name: 'external',
            type: 'boolean',
            default: 'false',
            description: 'Leaves the JAFARI sites (not for links between jafari.tech subdomains).',
          },
          {
            name: 'arrow',
            type: 'boolean',
            default: 'false',
            description: '→ after internal call-to-action links.',
          },
          {
            name: 'variant',
            type: "'accent' | 'subtle' | 'inherit'",
            default: "'accent'",
            description: 'Colour.',
          },
          {
            name: 'underline',
            type: "'hover' | 'always'",
            default: "'hover'",
            description: 'Use always inside running text.',
          },
        ]}
      />
      <A11y>
        <li>External links announce “(opens in a new tab)”; arrows are aria-hidden.</li>
        <li>
          Inside paragraphs use underline=&quot;always&quot;, so links are not identified by colour
          alone.
        </li>
      </A11y>
    </DocSection>
  );
}

export function CopyButtonDocs() {
  return (
    <DocSection
      id="copy-button"
      title="CopyButton"
      description="Copies text with visual and screen-reader feedback. Falls back to execCommand when the Clipboard API is unavailable."
    >
      <Example
        code={`<CopyButton value="pnpm add @startupjafari/charts" />
<CopyButton value={() => getToken()} showLabel label="Copy token" />`}
      >
        <div className="flex items-center gap-2 rounded-md border border-border bg-bg-subtle py-1 pl-3 pr-1 font-mono text-sm text-fg">
          pnpm add @startupjafari/charts
          <CopyButton value="pnpm add @startupjafari/charts" />
        </div>
        <CopyButton
          value="docker run ghcr.io/startupjafari/jafari-storage"
          showLabel
          label="Copy command"
          size="md"
        />
      </Example>
      <A11y>
        <li>Icon-only mode is named by label (“Copy”, then “Copied”).</li>
        <li>A polite live region announces “Copied to clipboard” or the failure.</li>
      </A11y>
    </DocSection>
  );
}

export function SegmentedControlDocs() {
  const [view, setView] = useState('grid');
  return (
    <DocSection
      id="segmented-control"
      title="SegmentedControl"
      description="A few mutually exclusive options (view mode, period, theme). Built on native radio inputs. To switch panels, use Tabs."
    >
      <Example
        code={`<SegmentedControl
  aria-label="View"
  value={view}
  onValueChange={setView}
  options={[
    { value: 'grid', label: 'Grid', icon: <LayoutGrid /> },
    { value: 'table', label: 'Table', icon: <Table /> },
  ]}
/>`}
      >
        <SegmentedControl
          aria-label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'grid', label: 'Grid', icon: <LayoutGrid /> },
            { value: 'table', label: 'Table', icon: <Table /> },
          ]}
        />
        <SegmentedControl
          aria-label="Period"
          size="sm"
          defaultValue="7d"
          options={[
            { value: '24h', label: '24h' },
            { value: '7d', label: '7d' },
            { value: '30d', label: '30d' },
            { value: 'all', label: 'All', disabled: true },
          ]}
        />
      </Example>
      <A11y>
        <li>
          role=&quot;radiogroup&quot; with native radios: Tab enters, arrow keys change, forms
          receive the value.
        </li>
        <li>Icon-only segments need an aria-label on the option.</li>
      </A11y>
    </DocSection>
  );
}
