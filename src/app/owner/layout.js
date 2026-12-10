'use client';
import { Guard } from '@/components/ui';

export default function OwnerLayout({ children }) {
  return <Guard roles={['owner']}>{children}</Guard>;
}
