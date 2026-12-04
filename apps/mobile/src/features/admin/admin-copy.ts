import { isKnownProblemType, problemTypeOf, type KnownProblemType } from '@/api';
import { END_CAUSE_LABEL } from '@/features/membership/membership-api';
import type {
  AuditEvent,
  AuditEventType,
  InvitationStatus,
  MemberPlan,
  MemberRole,
  MemberStatus,
} from './admin-schemas';

/** Labels from the feature contract, section 8. */
export const ROLE_LABEL: Record<MemberRole, string> = {
  ADMIN: 'Quản trị viên',
  MEMBER: 'Thành viên',
};

export const STATUS_LABEL: Record<MemberStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  SUSPENDED: 'Tạm khoá',
};

export const PLAN_LABEL: Record<MemberPlan, string> = {
  FREE: 'Miễn phí',
  PAID: 'Trả phí',
};

export const INVITATION_STATUS_LABEL: Record<InvitationStatus, string> = {
  PENDING: 'Đang chờ',
  ACCEPTED: 'Đã nhận',
  REVOKED: 'Đã thu hồi',
};

export const AUDIT_TYPE_LABEL: Record<AuditEventType, string> = {
  BOOTSTRAP_PROMOTION: 'Cấp quyền quản trị ban đầu',
  ADMIN_SIGN_IN: 'Đăng nhập quản trị',
  ADMIN_SIGN_IN_REFUSED: 'Từ chối đăng nhập quản trị',
  INVITATION_CREATED: 'Tạo lời mời',
  INVITATION_REVOKED: 'Thu hồi lời mời',
  INVITATION_ACCEPTED: 'Nhận lời mời',
  MEMBER_STATUS_CHANGED: 'Đổi trạng thái',
  MEMBER_PLAN_CHANGED: 'Đổi gói',
  MEMBER_ROLE_CHANGED: 'Đổi vai trò',
  SETTING_CHANGED: 'Đổi cài đặt',
  SUPPORT_CONSENT_CHANGED: 'Đổi đồng ý hỗ trợ',
  IMPERSONATION_STARTED: 'Bắt đầu xem với tư cách',
  IMPERSONATION_REQUEST: 'Yêu cầu trong phiên xem',
  IMPERSONATION_ENDED: 'Kết thúc phiên xem',
};

/** The Vietnamese label, or the code itself for a type this build does not know yet. */
export function auditTypeLabel(type: string): string {
  return (AUDIT_TYPE_LABEL as Record<string, string>)[type] ?? type;
}

const CHANGE_LABELS: Partial<Record<string, Record<string, string>>> = {
  MEMBER_STATUS_CHANGED: STATUS_LABEL,
  MEMBER_PLAN_CHANGED: PLAN_LABEL,
  MEMBER_ROLE_CHANGED: ROLE_LABEL,
  SETTING_CHANGED: { true: 'Bật', false: 'Tắt' },
};

/**
 * The Chi tiết cell of the audit log: a request's method, path template and status, or the
 * change an event recorded (`Đang hoạt động → Tạm khoá`). Unknown details render as `—`.
 */
export function auditDetail(event: AuditEvent): string {
  if (event.pathTemplate) {
    return [`${event.httpMethod ?? ''} ${event.pathTemplate}`.trim(), event.outcomeStatus]
      .filter((part) => part !== undefined)
      .join(' · ');
  }

  const detail = event.detail ?? {};
  const labels = CHANGE_LABELS[event.type];

  if (labels && 'from' in detail && 'to' in detail) {
    const change = `${labels[String(detail.from)] ?? String(detail.from)} → ${labels[String(detail.to)] ?? String(detail.to)}`;

    return typeof detail.key === 'string' ? `${detail.key}: ${change}` : change;
  }
  if (event.type === 'INVITATION_CREATED' && typeof detail.plan === 'string') {
    return `Gói ${PLAN_LABEL[detail.plan as MemberPlan] ?? detail.plan}`;
  }
  if (event.type === 'IMPERSONATION_ENDED' && typeof detail.endCause === 'string') {
    return END_CAUSE_LABEL[detail.endCause as keyof typeof END_CAUSE_LABEL] ?? detail.endCause;
  }
  if (event.type === 'SUPPORT_CONSENT_CHANGED' && typeof detail.granted === 'boolean') {
    return detail.granted ? 'Đồng ý hỗ trợ truy cập' : 'Rút đồng ý hỗ trợ truy cập';
  }

  return '—';
}

export function optionsOf<K extends string>(labels: Record<K, string>) {
  return (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
}

/** The admin errors with their own copy in section 8; anything else falls back to the classifier. */
const ADMIN_PROBLEM_COPY: Partial<Record<KnownProblemType, string>> = {
  'urn:rikkaus:problem:admin-self-change': 'Bạn không thể thay đổi chính tài khoản của mình.',
  'urn:rikkaus:problem:last-admin': 'Cần ít nhất một quản trị viên đang hoạt động.',
  'urn:rikkaus:problem:invitation-exists': 'Email này đã có lời mời đang chờ.',
  'urn:rikkaus:problem:member-exists': 'Email này đã là thành viên.',
  'urn:rikkaus:problem:support-access-not-consented':
    'Thành viên chưa đồng ý cho hỗ trợ truy cập dữ liệu.',
};

export function adminProblemMessage(error: unknown): string | null {
  const type = problemTypeOf(error);

  return type && isKnownProblemType(type) ? (ADMIN_PROBLEM_COPY[type] ?? null) : null;
}

export const ADMIN_EXPIRED_MESSAGE = 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.';
