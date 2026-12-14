export type Crumb = {
  label: string;
  to: string;
};

export type Column = {
  key: string;
  label: string;
};

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'number';
  required?: boolean;
};
