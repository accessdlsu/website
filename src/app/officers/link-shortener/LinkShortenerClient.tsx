"use client";

import { useEffect, useState } from 'react';
import { Plus, Rocket, Trash2, X } from 'lucide-react';
import { BlockBg, BTN_BASE, BTN_SIZE, BTN_VARIANT } from '@/components/ui/ButtonPlate';
import s from './LinkShortener.module.css';

type LinkItem = {
  id: number;
  slug: string;
  target_url: string;
  clicks: number;
  created_at: string;
  created_by?: string | null;
  expires_at?: string | null;
  archived?: number | null;
};

export default function LinkShortenerClient() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  async function fetchLinks() {
    try {
      const res = await fetch('/api/link-shortener');
      if (!res.ok) throw new Error('Failed to fetch links');
      const data = (await res.json()) as { links?: LinkItem[] };
      setLinks(data.links || []);
    } catch (err) {
      const e = err as Error | { message?: string } | undefined;
      setError(e?.message || 'Unknown error');
    }
  }

  useEffect(() => {
    void (async () => {
      await fetchLinks();
    })();
  }, []);

  async function handleCreate(e: React.FormEvent): Promise<boolean> {
    e.preventDefault();
    setError(null);
    if (!url) {
      setError('Please enter a URL');
      return false;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/link-shortener', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_url: url, slug: alias || undefined, expires_at: expiresAt || null }),
      });

      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body?.error || 'Failed to create link');

      setUrl('');
      setAlias('');
      setExpiresAt(null);
      await fetchLinks();
      return true;
    } catch (err) {
      const e = err as Error | { message?: string } | undefined;
      setError(e?.message || 'Unknown error');
      return false;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={s.wrapper}>
      <div className={s.actions}>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsModalOpen(true);
          }}
          className={`${BTN_BASE} ${BTN_VARIANT.primary} ${BTN_SIZE.default}`}
        >
          <BlockBg tone="primary" />
          <Plus aria-hidden />
          <span>New Short Link</span>
        </button>
      </div>

      {isModalOpen && (
        <div
          className={s.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-short-link-title"
        >
          <div className={s.backdrop} onClick={() => setIsModalOpen(false)} aria-hidden />
          <div className={s.dialog}>
            <div className={s.dialogHead}>
              <h3 id="new-short-link-title">New Short Link</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={s.closeBtn}
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                const ok = await handleCreate(e);
                if (ok) setIsModalOpen(false);
              }}
              className={s.form}
            >
              <div className={s.field} data-error={Boolean(error && !url)}>
                <label htmlFor="link-destination">Destination URL</label>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>URL</span>
                  <input
                    id="link-destination"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    type="url"
                    placeholder="https://example.com/very-long-url"
                  />
                </div>
              </div>
              <div className={s.field}>
                <label htmlFor="link-alias">Short Link</label>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>SLUG</span>
                  <input
                    id="link-alias"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    type="text"
                    placeholder="my-link"
                  />
                </div>
              </div>
              <div className={s.field}>
                <label htmlFor="link-expires">Expires at (optional)</label>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>EXP</span>
                  <input
                    id="link-expires"
                    value={expiresAt ?? ''}
                    onChange={(e) => setExpiresAt(e.target.value || null)}
                    type="datetime-local"
                  />
                </div>
              </div>
              {error && (
                <p className={s.alert} role="alert">
                  {error}
                </p>
              )}
              <div className={s.formActions}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`${BTN_BASE} ${BTN_VARIANT.outline} ${BTN_SIZE.sm}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`${BTN_BASE} ${BTN_VARIANT.primary} ${BTN_SIZE.sm}`}
                >
                  <BlockBg tone="primary" />
                  <Rocket aria-hidden />
                  <span>{loading ? 'Confirming…' : 'Confirm'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <section className={s.panel}>
        <div className={s.panelHead}>
          <h2>Recent Links</h2>
          <span className={s.count}>{links.length}</span>
        </div>

        {error && !isModalOpen && (
          <p className={s.alert} role="alert">
            {error}
          </p>
        )}

        {links.length === 0 ? (
          <div className={s.vault}>
            <h3>No links yet</h3>
            <p>Create a short link to route ACCESS resources and events through a clean slug.</p>
          </div>
        ) : (
          <div className={s.rows}>
            {links.map((l) => (
              <div key={l.id} className={s.row}>
                <div className={s.rowMeta}>
                  <p className={s.slug}>
                    {typeof window !== 'undefined' ? `${window.location.host}/${l.slug}` : l.slug}
                  </p>
                  <p className={s.target}>→ {l.target_url}</p>
                  {l.expires_at && (
                    <p className={s.expiry}>
                      Expires: {new Date(l.expires_at).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className={s.rowActions}>
                  <span className={s.clicks}>{l.clicks} clicks</span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm('Delete this link?')) return;
                      await fetch('/api/link-shortener', {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: l.id }),
                      });
                      fetchLinks();
                    }}
                    className={`${BTN_BASE} ${BTN_VARIANT.destructive} ${BTN_SIZE.sm}`}
                  >
                    <BlockBg tone="destructive" />
                    <Trash2 aria-hidden />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
