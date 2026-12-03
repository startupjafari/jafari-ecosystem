import {
  Button,
  CodeBlock,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  IconButton,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  toast,
} from '@jafari/design-system';
import { Copy, Download, Ellipsis, Settings, X } from '@jafari/icons';
import { useState } from 'react';
import { A11y, DocSection, Example, PropsTable } from '../../docs/doc';

export function TabsDocs() {
  return (
    <DocSection
      id="tabs"
      title="Tabs"
      description="Radix Tabs in two looks: underline for page-level panels, segmented for compact switches inside cards and code samples."
    >
      <Example stack>
        <Tabs defaultValue="npm">
          <TabsList aria-label="Install with">
            <TabsTrigger value="npm">npm</TabsTrigger>
            <TabsTrigger value="pnpm">pnpm</TabsTrigger>
            <TabsTrigger value="yarn">yarn</TabsTrigger>
            <TabsTrigger value="bun" disabled>
              bun
            </TabsTrigger>
          </TabsList>
          <TabsContent value="npm">
            <CodeBlock language="bash" code="npm install @startupjafari/charts" />
          </TabsContent>
          <TabsContent value="pnpm">
            <CodeBlock language="bash" code="pnpm add @startupjafari/charts" />
          </TabsContent>
          <TabsContent value="yarn">
            <CodeBlock language="bash" code="yarn add @startupjafari/charts" />
          </TabsContent>
        </Tabs>
        <Tabs defaultValue="overview" variant="segmented">
          <TabsList aria-label="Bucket">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="objects">Objects</TabsTrigger>
            <TabsTrigger value="policy">Policy</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="text-small text-fg-secondary">
            Segmented tabs keep the same keyboard model.
          </TabsContent>
          <TabsContent value="objects" className="text-small text-fg-secondary">
            Objects panel.
          </TabsContent>
          <TabsContent value="policy" className="text-small text-fg-secondary">
            Policy panel.
          </TabsContent>
        </Tabs>
      </Example>
      <CodeBlock
        language="tsx"
        code={`<Tabs defaultValue="npm" variant="underline">
  <TabsList aria-label="Install with">
    <TabsTrigger value="npm">npm</TabsTrigger>
    <TabsTrigger value="pnpm">pnpm</TabsTrigger>
  </TabsList>
  <TabsContent value="npm">…</TabsContent>
  <TabsContent value="pnpm">…</TabsContent>
</Tabs>`}
      />
      <A11y>
        <li>
          tablist/tab/tabpanel with aria-controls; ←/→ move and activate, Home/End jump, disabled
          tabs are skipped.
        </li>
        <li>Name the TabsList with aria-label when there is no visible heading.</li>
      </A11y>
    </DocSection>
  );
}

export function DialogDocs() {
  const [name, setName] = useState('');
  return (
    <DocSection
      id="dialog"
      title="Dialog"
      description="Modal dialog (Radix). title and description are required props, so every dialog has an accessible name and description."
    >
      <Example
        code={`<Dialog>
  <DialogTrigger asChild><Button variant="secondary">Delete bucket</Button></DialogTrigger>
  <DialogContent
    title="Delete bucket?"
    description="This removes the bucket and every object in it."
    footer={<>
      <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
      <Button>Delete</Button>
    </>}
  >
    <Field label="Type the bucket name"><Input /></Field>
  </DialogContent>
</Dialog>`}
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">Delete bucket</Button>
          </DialogTrigger>
          <DialogContent
            title="Delete bucket “photos”?"
            description="This preview removes nothing. In the console this would delete the bucket and every object in it."
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button disabled={name !== 'photos'}>Delete</Button>
                </DialogClose>
              </>
            }
          >
            <Field label="Type the bucket name to confirm" hint="Enter “photos” exactly.">
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            </Field>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost">Small dialog</Button>
          </DialogTrigger>
          <DialogContent
            size="sm"
            title="Keyboard shortcuts"
            description="Available everywhere in the app."
          >
            <p>Press Escape or click outside to close.</p>
          </DialogContent>
        </Dialog>
      </Example>
      <PropsTable
        label="DialogContent"
        rows={[
          {
            name: 'title',
            type: 'ReactNode',
            default: 'required',
            description: 'Heading and accessible name.',
          },
          {
            name: 'description',
            type: 'ReactNode',
            default: 'required',
            description: 'Accessible description (hideDescription keeps it screen-reader only).',
          },
          {
            name: 'size',
            type: "'sm' | 'md' | 'lg'",
            default: "'md'",
            description: 'Max width 384 / 512 / 672px.',
          },
          { name: 'footer', type: 'ReactNode', description: 'Action row; primary action last.' },
          {
            name: 'hideClose / closeLabel',
            type: 'boolean / string',
            default: "false / 'Close'",
            description: 'Corner close button.',
          },
        ]}
      />
      <A11y>
        <li>Focus moves into the dialog, is trapped, and returns to the trigger on close.</li>
        <li>Escape and outside click close it; the page behind is inert and scroll-locked.</li>
      </A11y>
    </DocSection>
  );
}

export function DropdownMenuDocs() {
  const [showHidden, setShowHidden] = useState(false);
  const [sort, setSort] = useState('name');
  return (
    <DocSection
      id="dropdown-menu"
      title="DropdownMenu"
      description="Menu of actions (Radix). For form values use Select; for navigation use links."
    >
      <Example
        code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <IconButton aria-label="Object actions"><Ellipsis /></IconButton>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem icon={<Download />} shortcut="⌘D">Download</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem destructive>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              Options <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Object</DropdownMenuLabel>
            <DropdownMenuItem icon={<Download />} shortcut="⌘D">
              Download
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Copy />} shortcut="⌘C">
              Copy URL
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Settings />} disabled>
              Permissions
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={showHidden} onCheckedChange={setShowHidden}>
              Show hidden files
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<X />} destructive>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton aria-label="Object actions" variant="secondary">
              <Ellipsis />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Example>
      <A11y>
        <li>
          Enter, Space or ↓ opens; arrows move; typeahead jumps; Escape closes and refocuses the
          trigger.
        </li>
        <li>Shortcuts are visual hints only (aria-hidden); they do not register key bindings.</li>
      </A11y>
    </DocSection>
  );
}

export function TooltipDocs() {
  return (
    <DocSection
      id="tooltip"
      title="Tooltip"
      description="Short hint for a control, on hover and keyboard focus. Supplementary only: never put essential information in a tooltip."
    >
      <Example
        code={`<TooltipProvider>  {/* once, near the root */}
  <Tooltip content="Copy URL">
    <IconButton aria-label="Copy URL"><Copy /></IconButton>
  </Tooltip>
</TooltipProvider>`}
      >
        <Tooltip content="Copy URL">
          <IconButton aria-label="Copy URL" variant="secondary">
            <Copy />
          </IconButton>
        </Tooltip>
        <Tooltip content="Opens below" side="bottom">
          <Button variant="secondary">Bottom</Button>
        </Tooltip>
        <Tooltip content="Visible open state for review" open side="right">
          <Button variant="ghost">Always open</Button>
        </Tooltip>
      </Example>
      <A11y>
        <li>Opens on hover after a delay and immediately on focus; Escape closes it.</li>
        <li>The tooltip text becomes the trigger&apos;s accessible description.</li>
      </A11y>
    </DocSection>
  );
}

export function ToastDocs() {
  return (
    <DocSection
      id="toast"
      title="Toast"
      description="Transient feedback (Radix Toast). Mount <Toaster /> once, then call toast() from event handlers."
    >
      <Example
        code={`toast({ title: 'Settings saved', description: 'Theme set to dark.' });
toast.success('Copied to clipboard');
toast.error('Upload failed', { description: 'This is a preview: nothing was uploaded.' });
toast({ title: 'Object deleted', action: { label: 'Undo', altText: 'Undo delete', onClick: undo } });`}
      >
        <Button
          variant="secondary"
          onClick={() => toast({ title: 'Settings saved', description: 'Theme set to dark.' })}
        >
          Default
        </Button>
        <Button variant="secondary" onClick={() => toast.success('Copied to clipboard')}>
          Success
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.warning('Disk 85% full', { description: 'Sample warning.' })}
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error('Upload failed', {
              description: 'This is a preview: nothing was uploaded.',
            })
          }
        >
          Error
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: 'Object deleted',
              description: 'photos/cat.jpg (sample)',
              action: {
                label: 'Undo',
                altText: 'Undo the delete',
                onClick: () => toast.success('Restored'),
              },
            })
          }
        >
          With action
        </Button>
      </Example>
      <PropsTable
        label="toast()"
        rows={[
          { name: 'title', type: 'ReactNode', default: 'required', description: 'Main line.' },
          { name: 'description', type: 'ReactNode', description: 'Secondary line.' },
          {
            name: 'variant',
            type: "'default' | 'success' | 'info' | 'warning' | 'danger'",
            default: "'default'",
            description: 'Icon and urgency (danger is assertive).',
          },
          {
            name: 'action',
            type: '{ label, altText, onClick }',
            description: 'One optional action.',
          },
          {
            name: 'duration / id',
            type: 'number / string',
            description: 'Auto-dismiss ms; reuse id to replace.',
          },
        ]}
      />
      <A11y>
        <li>Announced politely (danger assertively); F8 focuses the notifications region.</li>
        <li>Pauses while hovered or focused; swipe right or the × button dismisses.</li>
        <li>Actions need altText describing how to do it without the toast.</li>
      </A11y>
    </DocSection>
  );
}
