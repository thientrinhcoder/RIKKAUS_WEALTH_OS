import { Redirect } from 'expo-router';

/** `/admin` opens the member list; the group layout sends anyone without a session to the gate. */
export default function AdminIndexRoute() {
  return <Redirect href={'/admin/members' as never} />;
}
