import { InlineCode } from '@jafari/design-system';
import { PageHeader } from '../docs/doc';
import {
  ButtonDocs,
  CopyButtonDocs,
  IconButtonDocs,
  SegmentedControlDocs,
  TextLinkDocs,
} from './components/actions';
import { CodeBlockDocs, InlineCodeDocs, WindowFrameDocs } from './components/code';
import {
  BadgeDocs,
  CalloutDocs,
  CardDocs,
  DividerDocs,
  FeatureCardDocs,
  FeedbackDocs,
  StatDocs,
  TableDocs,
} from './components/display';
import { CheckboxDocs, FieldDocs, SwitchDocs } from './components/forms';
import { LayoutDocs, ProseDocs, VisuallyHiddenDocs } from './components/layout';
import {
  DialogDocs,
  DropdownMenuDocs,
  TabsDocs,
  ToastDocs,
  TooltipDocs,
} from './components/overlays';

export function ComponentsPage() {
  return (
    <>
      <PageHeader page="components" eyebrow="Components" title="Components">
        Import everything from <InlineCode>@jafari/design-system</InlineCode>. Components are typed,
        SSR-safe, use only tokens and follow the current <InlineCode>data-accent</InlineCode>.
        Switch the theme and accent in the header to review them.
      </PageHeader>
      <ButtonDocs />
      <IconButtonDocs />
      <TextLinkDocs />
      <CopyButtonDocs />
      <SegmentedControlDocs />
      <FieldDocs />
      <CheckboxDocs />
      <SwitchDocs />
      <BadgeDocs />
      <CardDocs />
      <FeatureCardDocs />
      <StatDocs />
      <CalloutDocs />
      <TableDocs />
      <FeedbackDocs />
      <DividerDocs />
      <CodeBlockDocs />
      <InlineCodeDocs />
      <WindowFrameDocs />
      <TabsDocs />
      <DialogDocs />
      <DropdownMenuDocs />
      <TooltipDocs />
      <ToastDocs />
      <LayoutDocs />
      <ProseDocs />
      <VisuallyHiddenDocs />
    </>
  );
}
