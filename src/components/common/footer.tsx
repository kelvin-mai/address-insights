export const Footer: React.FC = () => (
  <footer className='text-muted-foreground mx-auto w-full max-w-6xl px-5 py-4 text-center text-xs sm:px-6'>
    Data from{' '}
    <a
      href='https://www.openstreetmap.org/copyright'
      target='_blank'
      rel='noreferrer'
      className='hover:text-foreground underline underline-offset-2'
    >
      OpenStreetMap
    </a>{' '}
    contributors, via Nominatim &amp; Overpass.
  </footer>
);
