import * as UI from '~/components/core';
import * as Inv from '~/components/features/invitation';
import * as Rsvp from '~/components/features/rsvp';
import * as Wishes from '~/components/features/wishes';
import type { TemplateView, ThemeTokens } from '../constant';

export const FLORAL_CLASSIC_THEME: Partial<ThemeTokens> = {
  bg: '#f4ede6',
  surface: '#fffcfa',
  surfaceMuted: '#f9f3ee',
  ink: '#2d2120',
  muted: '#6e5c59',
  accent: '#8c5a4f',
  accentSoft: '#f2e3dc',
  onAccent: '#fffcfa',
  border: '#e7d9cf',
  radius: '18px',
  fontDisplay: "'Georgia', 'Times New Roman', serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

export const FloralClassic: TemplateView = ({ invitation, guestName, wishes }) => {
  const { data } = invitation;
  const coupleNames = `${data.couple.bride.nickname} & ${data.couple.groom.nickname}`;
  const firstEvent = data.events[0];
  const targetDateTime = firstEvent
    ? `${firstEvent.date}T${firstEvent.startTime || '08:00'}:00`
    : '';

  return UI.InvitationShell({
    ...FLORAL_CLASSIC_THEME,
    ...invitation.theme,
  }).body(
    Inv.Cover(data.cover)
      .guest(guestName)
      .couple(coupleNames)
      .variant('envelope'),
    Inv.Hero(data.couple)
      .date(firstEvent?.date)
      .tagline(data.cover.tagline)
      .quote(data.copy?.quote)
      .image(data.cover.image)
      .variant('classic'),
    Inv.Couple(data.couple)
      .opening(data.copy?.opening)
      .variant('stacked'),
    Inv.Countdown(targetDateTime)
      .label('Menuju Hari Bahagia')
      .can('countdown'),
    Inv.Event(data.events).variant('cards'),
    Inv.Gallery(data.gallery),
    Inv.LoveStory(data.loveStory ?? []),
    Inv.Gift(data.gifts ?? [])
      .qris(data.qris)
      .address(data.giftAddress)
      .can('gift'),
    Rsvp.Form(invitation.slug).guest(guestName).can('rsvp'),
    Wishes.Board(invitation.slug).initial(wishes).guest(guestName).can('wishes'),
    Inv.Footer(data.copy, data.couple),
    Inv.MusicPlayer(data.music),
  );
};
