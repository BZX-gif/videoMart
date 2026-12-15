'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { youtubeChannelUrl } from '@/lib/youtube-channel';

function errorMessage(cause: unknown) {
  if (cause && typeof cause === 'object' && 'message' in cause && typeof cause.message === 'string') {
    return cause.message;
  }
  return cause instanceof Error ? cause.message : 'Could not submit your application. Please try again.';
}

export function ApplicationForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  async function submit(form: FormData) {
    setError('');
    setSubmitted(false);
    setBusy(true);
    try {
      const youtubeInput = String(form.get('youtube') || '').trim();
      const youtubeUrl = youtubeChannelUrl(youtubeInput);
      if (youtubeInput && !youtubeUrl) {
        throw new Error('Enter a YouTube channel URL, @handle, or shorter channel name. Video links are not channel links, and the saved link must be 500 characters or fewer.');
      }

      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc('apply_to_sell', {
        p_full_name: String(form.get('name') || '').trim(),
        p_mobile: String(form.get('mobile') || '').trim(),
        p_instagram: String(form.get('instagram') || '').trim(),
        p_youtube: youtubeUrl || '',
        p_games: String(form.get('games') || '').trim(),
        p_description: String(form.get('description') || '').trim(),
        p_rights: form.get('rights') === 'on',
      });
      if (rpcError) throw rpcError;
      setSubmitted(true);
      window.dispatchEvent(new Event('seller-application-submitted'));
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return <form action={submit}>
    <label className="field"><span>Full name</span><input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
    <label className="field"><span>Mobile number</span><input name="mobile" type="tel" required minLength={7} maxLength={25} autoComplete="tel" /></label>
    <label className="field"><span>Instagram handle</span><input name="instagram" required pattern="@?[A-Za-z0-9._]{1,30}" placeholder="@yourhandle" /></label>
    <label className="field"><span>YouTube channel name, @handle, or link <small>(optional)</small></span><input name="youtube" type="text" maxLength={500} placeholder="@yourchannel or your channel name" autoCapitalize="none" /></label>
    <p className="field-hint">We’ll turn a channel name or handle into a YouTube link for you. Paste a YouTube channel URL if you already have one.</p>
    <label className="field"><span>Gaming titles</span><input name="games" required minLength={2} maxLength={500} placeholder="e.g. Free Fire" /></label>
    <label className="field"><span>Tell us about your content</span><textarea name="description" required minLength={10} maxLength={2000} /></label>
    <label className="rights-check"><input type="checkbox" name="rights" required /> <span>I own or have authority to license my content, including the gameplay footage, music, graphics and third-party material it contains.</span></label>
    {error && <p className="form-error" role="alert">Application not submitted: {error}</p>}
    {submitted && <p className="form-note" role="status">Application submitted successfully. Your seller application is now awaiting review.</p>}
    <div className="form-actions"><button className="button" disabled={busy}>{busy ? 'Submitting…' : 'Submit for review ↗'}</button></div>
  </form>;
}
