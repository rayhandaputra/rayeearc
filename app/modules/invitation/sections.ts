import type { MetaFunction } from 'react-router';
import type { Block } from '~/builder/node';
import type { InvitationPageData } from './constant';
import { getTemplateEntry } from './templates/registry';

export const renderTemplate = (pageData: InvitationPageData): Block => {
  const entry = getTemplateEntry(pageData.invitation.templateId);
  return entry.view(pageData);
};

export const meta: MetaFunction = ({ data }) => {
  const pageData = data as InvitationPageData | undefined;
  if (!pageData) {
    return [
      { title: 'Undangan Tidak Tersedia' },
      { name: 'description', content: 'Halaman undangan pernikahan digital tidak ditemukan.' },
    ];
  }

  const { invitation, guestName } = pageData;
  const couple = `${invitation.data.couple.bride.nickname} & ${invitation.data.couple.groom.nickname}`;
  const title = `Undangan Pernikahan ${couple}`;
  const description = `Kepada Yth. ${guestName} — ${invitation.data.cover.tagline}`;
  const image = invitation.data.cover.image || `/u/${invitation.slug}/og`;

  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:url', content: `/u/${invitation.slug}` },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ];
};
