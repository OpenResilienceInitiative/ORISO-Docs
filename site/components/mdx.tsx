import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Callout } from 'fumadocs-ui/components/callout';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { Mermaid } from '@/components/mermaid';
import { basePath } from '@/lib/shared';
import type { ComponentProps } from 'react';

/** An iframe whose root-relative src follows the site's basePath, like Next links do. */
function SiteFrame({ src, ...props }: ComponentProps<'iframe'>) {
  const prefixed = typeof src === 'string' && src.startsWith('/') && !src.startsWith('//') ? `${basePath}${src}` : src;
  return <iframe src={prefixed} {...props} />;
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // ```mermaid fences are turned into <Mermaid/> by scripts/sync-content.mjs — the sources keep
    // the fence so that GitHub renders the same diagram natively.
    Mermaid,
    SiteFrame,
    // Entsprechungen der Mintlify-Komponenten aus der Alt-Doku (siehe scripts/sync-content.mjs)
    Callout,
    Card,
    Cards,
    Step,
    Steps,
    Accordion,
    Accordions,
    Tab,
    Tabs,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
