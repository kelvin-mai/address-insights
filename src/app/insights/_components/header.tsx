import { ShareButton } from '@/components/common/share-button';

type HeaderProps = {
  primary: string;
  secondary?: string;
  coordinate: string;
};

export const Header: React.FC<HeaderProps> = ({
  primary,
  secondary,
  coordinate,
}) => {
  return (
    <header className='mt-6 flex flex-wrap items-start justify-between gap-4'>
      <div>
        <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
          Address Insights
        </p>
        <h1 className='text-foreground mt-1 text-2xl font-semibold tracking-tight'>
          {primary}
        </h1>
        {secondary && (
          <p className='text-muted-foreground mt-1 text-sm'>{secondary}</p>
        )}
        <p className='text-muted-foreground mt-2 font-mono text-xs'>
          {coordinate}
        </p>
      </div>
      <ShareButton title={`${primary} · Address Insights`} />
    </header>
  );
};
