export type LabelParts = {
  primary: string;
  secondary?: string;
};

export const joinLabel = ({ primary, secondary }: LabelParts) =>
  [primary, secondary].filter(Boolean).join(', ');

export const splitLabel = (label: string): Required<LabelParts> => {
  const [primary = label, ...rest] = label
    .split(',')
    .map((part) => part.trim());
  return { primary, secondary: rest.join(', ') };
};
