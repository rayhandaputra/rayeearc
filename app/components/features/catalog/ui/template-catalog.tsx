import { ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { toInvitationThemeStyle } from '~/builder/theme';
import type { InvitationThemeTokens } from '~/builder/types';

export type CatalogCardItem = {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tags: string[];
  theme: Partial<InvitationThemeTokens>;
};

export function TemplateCatalogFilterBar({
  tags,
  selectedTag,
}: {
  tags: string[];
  selectedTag: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        to="/templates"
        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
          !selectedTag
            ? 'border-ink bg-ink text-on-ink'
            : 'border-hairline bg-card text-muted hover:text-foreground'
        }`}
      >
        Semua
      </Link>
      {tags.map((tag) => {
        const active = selectedTag === tag;
        return (
          <Link
            key={tag}
            to={`/templates?tag=${encodeURIComponent(tag)}`}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              active
                ? 'border-ink bg-ink text-on-ink'
                : 'border-hairline bg-card text-muted hover:text-foreground'
            }`}
          >
            {tag}
          </Link>
        );
      })}
    </div>
  );
}

export function TemplateCatalogGrid({ templates }: { templates: CatalogCardItem[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {templates.map((tpl) => {
        const themeStyle = toInvitationThemeStyle(tpl.theme);
        return (
          <article
            key={tpl.id}
            style={themeStyle}
            className="overflow-hidden rounded-[var(--radius-base)] border border-hairline bg-card shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--inv-bg)]">
              <img
                src={tpl.thumbnail}
                alt={tpl.name}
                width={640}
                height={400}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[var(--inv-accent)] px-2.5 py-1 text-[11px] font-medium text-[var(--inv-on-accent)]">
                <Sparkles className="h-3 w-3" />
                {tpl.id}
              </span>
            </div>

            <div className="space-y-3 p-5">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{tpl.name}</h2>
                <p className="mt-1 text-sm text-muted">{tpl.description}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {tpl.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[var(--inv-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--inv-accent)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Link
                  to={`/u/anisa-fajar?template=${encodeURIComponent(tpl.id)}&to=Tamu%20VIP`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--inv-accent)] px-4 py-2 text-xs font-semibold text-[var(--inv-on-accent)] transition-opacity hover:opacity-90"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Pratinjau Undangan
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
