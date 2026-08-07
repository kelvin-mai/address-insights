import { Geist, Geist_Mono, Ubuntu, Ubuntu_Mono } from 'next/font/google';

import { cn } from './utils';

export const ubuntu = Ubuntu({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-ubuntu',
});

export const ubuntuMono = Ubuntu_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-ubuntu',
});

export const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const fontVariables = cn(
  geistMono.variable,
  geistSans.variable,
  ubuntu.variable,
  ubuntuMono.variable,
);
