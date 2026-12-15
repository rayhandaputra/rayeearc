export type Crumb = {
  label: string;
  to: string;
};

export type Column = {
  key: string;
  label: string;
};

export type FieldOption = {
  label: string;
  value: string;
};

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'date' | 'url';
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
};

export type InvitationThemeTokens = {
  bg?: string;
  surface?: string;
  surfaceMuted?: string;
  ink?: string;
  muted?: string;
  accent?: string;
  accentSoft?: string;
  onAccent?: string;
  border?: string;
  radius?: string;
  fontDisplay?: string;
  fontBody?: string;
};
