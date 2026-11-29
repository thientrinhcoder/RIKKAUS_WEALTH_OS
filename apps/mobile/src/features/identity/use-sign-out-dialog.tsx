import { useRef, useState, type ReactNode } from 'react';

import { classifyApiError } from '@/api';
import { useSnackbar } from '@/components/feedback/snackbar-provider';
import { ConfirmDialog } from '@/components/overlay';
import { useSessionStore } from './session-provider';

export interface SignOutDialog {
  /** Opens the confirmation; the top app bar avatar calls this in one tap. */
  open: () => void;
  /** Rendered once by the caller, next to the shell. */
  dialog: ReactNode;
}

/**
 * One-tap sign-out (Product Owner decision, 2026-11-28): the avatar opens this confirmation
 * directly. Cancelling keeps the session. Confirming ends it, and the session gate then replaces
 * the shell with the sign-in screen. A failed sign-out leaves the session live on this device,
 * so it is reported with a retry rather than pretending the user is signed out.
 */
export function useSignOutDialog(): SignOutDialog {
  const store = useSessionStore();
  const snackbar = useSnackbar();
  const [visible, setVisible] = useState(false);
  /** One sign-out at a time: the avatar and a second confirm are ignored while one is in flight. */
  const pending = useRef(false);

  async function signOut() {
    setVisible(false);

    if (pending.current) return;
    pending.current = true;

    try {
      await store.signOut();
    } catch (error) {
      snackbar.show({
        message: `Chưa đăng xuất được. ${classifyApiError(error).title}. Phiên trên thiết bị này vẫn còn hiệu lực.`,
        actionLabel: 'Thử lại',
        onAction: () => void signOut(),
      });
    } finally {
      pending.current = false;
    }
  }

  return {
    open: () => {
      if (!pending.current) setVisible(true);
    },
    dialog: (
      <ConfirmDialog
        body="Quyền truy cập dữ liệu trên thiết bị này sẽ kết thúc. Việc đăng xuất không xóa Google Account."
        cancelLabel="Tiếp tục sử dụng"
        confirmLabel="Đăng xuất"
        confirmVariant="destructive"
        onCancel={() => setVisible(false)}
        onConfirm={() => void signOut()}
        testID="sign-out-dialog"
        title="Đăng xuất khỏi Rikkaus?"
        visible={visible}
      />
    ),
  };
}

/** `Rikkaus Tester` → `RT`; a single name gives its first two letters. */
export function initialsFor(displayName: string | undefined | null): string {
  const words = (displayName ?? '').trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toLocaleUpperCase('vi-VN');

  return (words[0][0] + words[words.length - 1][0]).toLocaleUpperCase('vi-VN');
}
