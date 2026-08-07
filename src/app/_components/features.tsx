import { Car, Compass, Footprints } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export const INFO = [
  {
    Icon: Footprints,
    title: 'Walk Score',
    body: 'How many daily needs sit within a comfortable walk, weighted by distance and variety.',
  },
  {
    Icon: Car,
    title: 'Drive Score',
    body: `What's reachable with a short DrawerViewport.`,
  },
  {
    Icon: Compass,
    title: 'Urban Index',
    body: 'A density read that places the address on the rural-to-urban-core spectrum.',
  },
];

type FeatureCardProps = {
  Icon: ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;
  title: string;
  body: string;
};

export const FeatureCard: React.FC<FeatureCardProps> = ({
  Icon,
  title,
  body,
}) => {
  return (
    <div className='border-border bg-card rounded-xl border p-5'>
      <Icon className='size-5' aria-hidden='true' />
      <h3 className='text-foreground mt-3 text-sm font-semibold'>{title}</h3>
      <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>
        {body}
      </p>
    </div>
  );
};

export const FeatureSection: React.FC = () => {
  return (
    <section className='mt-12 grid gap-4 sm:grid-cols-3'>
      {INFO.map(({ Icon, title, body }) => (
        <FeatureCard key={title} Icon={Icon} title={title} body={body} />
      ))}
    </section>
  );
};
