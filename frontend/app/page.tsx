import Link from 'next/link';

/** Public home page — not in the middleware matcher, so anyone can open it. */
export default function HomePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">algonyx-mini</h1>
      <p>A tiny app with the same structure as Algonyx. Read README.md first, then sign in as each user and compare.</p>
      <table className="text-left text-sm">
        <thead>
          <tr>
            <th className="pr-6">Email</th>
            <th className="pr-6">Role</th>
            <th>Can</th>
          </tr>
        </thead>
        <tbody>
          <tr><td className="pr-6">admin@algonyx.test</td><td className="pr-6">admin</td><td>everything + Users page</td></tr>
          <tr><td className="pr-6">member@algonyx.test</td><td className="pr-6">member</td><td>add tasks, edit/delete own</td></tr>
          <tr><td className="pr-6">viewer@algonyx.test</td><td className="pr-6">viewer</td><td>read only</td></tr>
        </tbody>
      </table>
      <p className="text-sm text-slate-600">Password for all: Password123!</p>
      <Link href="/tasks" className="inline-block rounded bg-slate-900 px-4 py-2 text-white">Open tasks</Link>
    </div>
  );
}
