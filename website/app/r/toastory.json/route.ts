import { toastoryVersion } from '@/lib/release';

const component = `'use client';

import { Toaster, type ToasterProps } from 'toastory/react';
import 'toastory/themes/ios-glass.css';

export function ToastoryHost(props: ToasterProps) {
  return <Toaster {...props} />;
}
`;

export const dynamic = 'force-static';

export function GET() {
  return Response.json({
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: 'toastory',
    type: 'registry:component',
    title: 'Toastory host',
    description: 'Installs Toastory and adds a React client component for in-app notifications.',
    dependencies: [`toastory@${toastoryVersion}`],
    files: [{ path: 'components/toastory-host.tsx', type: 'registry:component', content: component }],
  });
}
