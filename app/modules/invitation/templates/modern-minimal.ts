import * as UI from '~/components/core';
import * as Inv from '~/components/features/invitation';
import * as Rsvp from '~/components/features/rsvp';
import * as Wishes from '~/components/features/wishes';
import type { TemplateView, ThemeTokens } from '../constant';

export const MODERN_MINIMAL_THEME: Partial<ThemeTokens> = {
  bg: '#eef0f3',
  surface: '#ffffff',
  surfaceMuted: '#f6f7f9',
  ink: '#14171a',
  muted: '#5d6570',
  accent: '#1f2937',
  accentSoft: '#e5e7eb',
  onAccent: '#ffffff',
  border: '#e2e6eb',
  radius: '10px',
  fontDisplay: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

export const ModernMinimal: TemplateView = ({ invitation, guestName, wishes }) => {
  const { data } = invitation;
  const coupleNames = `${data.couple.bride.nickname} & ${data.couple.groom.nickname}`;
  const firstEvent = data.events[0];
  const targetDateTime = firstEvent
    ? `${firstEvent.date}T${firstEvent.startTime || '08:00'}:00`
    : '';

  return UI.InvitationShell({
    ...MODERN_MINIMAL_THEME,
    ...invitation.theme,
  }).body(
    Inv.Cover(data.cover)
      .guest(guestName)
      .couple(coupleNames)
      .variant('editorial'),
    Inv.Hero(data.couple)
      .date(firstEvent?.date)
      .tagline(data.cover.tagline)
      .quote(data.copy?.quote)
      .image(data.cover.image)
      .variant('minimal'),
    Inv.Countdown(targetDateTime)
      .label('Hitung Mundur Acara')
      .can('countdown'),
    Inv.Couple(data.couple)
      .opening(data.copy?.opening)
      .variant('split'),
    Inv.Event(data.events).variant('timeline'),
    Inv.Gallery(data.gallery),
    Rsvp.Form(invitation.slug).guest(guestName).can('rsvp'),
    Wishes.Board(invitation.slug).initial(wishes).guest(guestName).can('wishes'),
    Inv.Gift(data.gifts ?? [])
      .qris(data.qris)
      .address(data.giftAddress)
      .can('gift'),
    Inv.Footer(data.copy, data.couple),
    Inv.MusicPlayer(data.music),
  );
};
