'use client';
import Chat from '@/components/Chat';
import { Guard } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';

function Inner() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (user.role === 'owner') return null;
  return (
    <div className="h-full flex flex-col">
      <div className="shrink-0 px-4 py-2.5 bg-soft border-b border-ink/10 text-sm font-bold text-ink">💬 {t('chat_with_owner')}</div>
      <div className="flex-1 min-h-0">
        <Chat />
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Guard roles={['user']}>
      <Inner />
    </Guard>
  );
}
