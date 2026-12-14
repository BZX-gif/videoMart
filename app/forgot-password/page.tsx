import Link from 'next/link';
import { RequestPasswordReset } from '@/components/password-recovery';

export const metadata = { title: 'Reset your password' };

export default function ForgotPassword() {
  return <section className="form-layout">
    <div className="kicker">Account recovery</div>
    <h1>Reset your password.</h1>
    <p>Enter the email address on your account. The reset link will return to VYDEORA.</p>
    <RequestPasswordReset />
    <p><Link className="form-link" href="/login">Back to sign in</Link></p>
  </section>;
}
