import * as UI from '~/components/core';
import * as Inv from '~/components/features/invitation';
import * as Rsvp from '~/components/features/rsvp';
import * as Wishes from '~/components/features/wishes';
import type { TemplateView, ThemeTokens } from '../constant';

export const ROYAL_CHAMPAGNE_THEME: Partial<ThemeTokens> = {
  bg: '#e1d7b6',
  surface: '#fbf7eb',
  surfaceMuted: '#f3ebd4',
  ink: '#2d2318',
  muted: '#665744',
  accent: '#b67d46',
  accentSoft: '#efe1c4',
  onAccent: '#fffdf7',
  border: '#d6c6a0',
  radius: '24px',
  fontDisplay: "'Playball', 'Georgia', cursive",
  fontBody: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
};

export const RoyalChampagne: TemplateView = ({ invitation, guestName, wishes }) => {
  const { data } = invitation;
  const coupleNames = `${data.couple.bride.nickname} & ${data.couple.groom.nickname}`;
  const firstEvent = data.events[0];
  const targetDateTime = firstEvent
    ? `${firstEvent.date}T${firstEvent.startTime || '08:00'}:00`
    : '';

  return UI.InvitationShell({
    ...ROYAL_CHAMPAGNE_THEME,
    ...invitation.theme,
  }).body(
    Inv.Cover(data.cover)
      .guest(guestName)
      .couple(coupleNames)
      .variant('royal'),
    Inv.RoyalBackdrop(),
    Inv.Hero(data.couple)
      .date(firstEvent?.date)
      .tagline(data.cover.tagline)
      .quote(data.copy?.quote)
      .image(data.cover.image)
      .variant('royal'),
    Inv.Couple(data.couple)
      .opening(data.copy?.opening)
      .variant('royal'),
    Inv.Countdown(targetDateTime)
      .label('Menuju Hari Bahagia')
      .can('countdown'),
    Inv.Event(data.events).variant('royal'),
    Inv.Gallery(data.gallery),
    Inv.LoveStory(data.loveStory ?? []),
    Inv.Gift(data.gifts ?? [])
      .qris(data.qris)
      .address(data.giftAddress)
      .variant('royal')
      .can('gift'),
    Rsvp.Form(invitation.slug).guest(guestName).can('rsvp'),
    Wishes.Board(invitation.slug).initial(wishes).guest(guestName).can('wishes'),
    Inv.Footer(data.copy, data.couple),
    Inv.BottomNav(),
    Inv.MusicPlayer(data.music),
  );
};
