'use client';
import { Guard } from '@/components/ui';

export default function AdminLayout({ children }) {
  return <Guard roles={['admin']}>{children}</Guard>;
}
