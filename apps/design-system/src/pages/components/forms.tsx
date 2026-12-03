import {
  Checkbox,
  CodeBlock,
  Field,
  Input,
  Select,
  Switch,
  Textarea,
  controlClasses,
} from '@jafari/design-system';
import { A11y, DocSection, Example, PropsTable, State } from '../../docs/doc';

export function FieldDocs() {
  return (
    <DocSection
      id="field"
      title="Field, Input, Textarea, Select"
      description="Field renders the label, hint and error and wires them to the control inside (id, aria-describedby, aria-invalid, required, disabled). Select is native for full keyboard and mobile support."
    >
      <Example
        stack
        previewClassName="max-w-xl"
        code={`<Field label="Endpoint" hint="Include the port, e.g. :9000" required>
  <Input placeholder="http://localhost:9000" />
</Field>
<Field label="Access key" error="Access key is required">
  <Input />
</Field>
<Field label="Region">
  <Select defaultValue="eu">
    <option value="eu">Europe</option>
    <option value="us">United States</option>
  </Select>
</Field>
<Field label="Notes" showOptional>
  <Textarea rows={3} />
</Field>`}
      >
        <Field label="Endpoint" hint="Include the port, e.g. :9000" required>
          <Input placeholder="http://localhost:9000" />
        </Field>
        <Field label="Access key" error="Access key is required">
          <Input defaultValue="" />
        </Field>
        <Field label="Region">
          <Select defaultValue="eu">
            <option value="eu">Europe</option>
            <option value="us">United States</option>
            <option value="ap">Asia Pacific</option>
          </Select>
        </Field>
        <Field label="Notes" showOptional>
          <Textarea rows={3} placeholder="Anything the operator should know" />
        </Field>
      </Example>

      <Example title="States" description="Hover and focus forced for review.">
        <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <State label="default">
            <Input aria-label="Default" placeholder="Placeholder" />
          </State>
          <State label="hover">
            <input
              aria-label="Hover"
              className={controlClasses('md', 'border-control-border')}
              placeholder="Placeholder"
            />
          </State>
          <State label="focus">
            <input
              aria-label="Focus"
              className={controlClasses('md', 'border-accent ring-3 ring-focus-ring')}
              defaultValue="storage.local"
            />
          </State>
          <State label="disabled">
            <Input aria-label="Disabled" disabled defaultValue="Read only for now" />
          </State>
          <State label="error">
            <Input aria-label="Error" invalid defaultValue="not-a-url" />
          </State>
          <State label="sizes">
            <div className="flex w-full flex-col gap-2">
              <Input aria-label="Small" size="sm" placeholder="sm · 32px" />
              <Input aria-label="Large" size="lg" placeholder="lg · 48px" />
            </div>
          </State>
        </div>
      </Example>

      <PropsTable
        label="Field"
        rows={[
          {
            name: 'label',
            type: 'ReactNode',
            default: 'required',
            description: 'Visible label (labelHidden keeps it for screen readers only).',
          },
          {
            name: 'hint',
            type: 'ReactNode',
            description: 'Help text, linked with aria-describedby.',
          },
          {
            name: 'error',
            type: 'ReactNode',
            description: 'Error text; marks the control aria-invalid.',
          },
          { name: 'required / disabled', type: 'boolean', description: 'Passed to the control.' },
          {
            name: 'layout',
            type: "'stack' | 'inline'",
            default: "'stack'",
            description: 'inline puts the control on the right (switches).',
          },
          {
            name: 'Input/Select size',
            type: "'sm' | 'md' | 'lg'",
            default: "'md'",
            description: '32 / 40 / 48px.',
          },
        ]}
      />
      <A11y>
        <li>The label is a real &lt;label for&gt;; clicking it focuses the control.</li>
        <li>
          Hint and error are read after the label (aria-describedby); errors are also marked
          aria-invalid.
        </li>
        <li>Required fields show * (aria-hidden) and set the native required attribute.</li>
        <li>
          Focus is shown by an accent border plus a 3px halo; text-field borders are decorative
          hairlines.
        </li>
      </A11y>
    </DocSection>
  );
}

export function CheckboxDocs() {
  return (
    <DocSection
      id="checkbox"
      title="Checkbox"
      description="Native checkbox, styled. With label the text becomes a <label>; description is linked as the accessible description."
    >
      <Example
        code={`<Checkbox label="Keep object versions" description="Old versions count towards storage." defaultChecked />
<Checkbox label="Select all" indeterminate />`}
      >
        <Checkbox
          label="Keep object versions"
          description="Old versions count towards storage."
          defaultChecked
        />
        <Checkbox label="Select all" indeterminate />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Invalid" invalid />
        <State label="focus">
          <span className="inline-flex rounded-xs outline-2 outline-offset-2 outline-accent">
            <Checkbox aria-label="Focused" />
          </span>
        </State>
      </Example>
      <A11y>
        <li>Native input: Space toggles, forms submit it, indeterminate is exposed as “mixed”.</li>
        <li>The box border uses control-border (≥ 3:1 against every surface).</li>
      </A11y>
    </DocSection>
  );
}

export function SwitchDocs() {
  return (
    <DocSection
      id="switch"
      title="Switch"
      description="Immediate on/off settings (Radix Switch). For choices submitted with a form, prefer Checkbox."
    >
      <Example stack previewClassName="max-w-xl">
        <Field label="Encryption at rest" hint="Applies to new objects." layout="inline">
          <Switch defaultChecked />
        </Field>
        <Field label="Anonymous telemetry" hint="Off by default." layout="inline">
          <Switch />
        </Field>
        <div className="flex items-center gap-4">
          <Switch aria-label="Small" size="sm" defaultChecked />
          <Switch aria-label="Disabled" disabled />
          <Switch aria-label="Disabled on" disabled defaultChecked />
        </div>
      </Example>
      <CodeBlock
        language="tsx"
        code={`<Field label="Encryption at rest" hint="Applies to new objects." layout="inline">
  <Switch checked={on} onCheckedChange={setOn} />
</Field>`}
      />
      <A11y>
        <li>role=&quot;switch&quot; with aria-checked; Space and Enter toggle.</li>
        <li>Name it with a Field label, aria-label or aria-labelledby.</li>
      </A11y>
    </DocSection>
  );
}
