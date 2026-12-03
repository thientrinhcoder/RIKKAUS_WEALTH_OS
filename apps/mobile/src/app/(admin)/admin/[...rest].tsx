import { Redirect } from 'expo-router';

/**
 * Any other `/admin/...` URL. The group layout has already sent members to `/` and visitors to
 * the gate before this renders, so an unknown admin path never shows a not-found page that would
 * confirm the portal exists; a live Admin lands on the member list.
 */
export default function AdminUnknownRoute() {
  return <Redirect href={'/admin/members' as never} />;
}
