import type { Metadata, Viewport } from 'next';
import { Inter, Merriweather } from 'next/font/google';
import './globals.css';
import MotionShell from '@/components/MotionShell';
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const merriweather = Merriweather({ subsets: ['latin'], weight: ['400','700','900'], variable: '--font-merriweather', display: 'swap' });
export const metadata: Metadata = {
  title: 'CareerStarts | Skills should speak louder than resumes',
  description: 'A connected career journey built around capability and trust. Learn, practise, demonstrate skills and connect with opportunities.',
  applicationName: 'CareerStarts',
  openGraph: { title: 'CareerStarts | Skills should speak louder than resumes', description: 'A more connected journey from capability to opportunity.', type: 'website' },
  robots: { index: true, follow: true }
};
export const viewport: Viewport = { themeColor: '#092b20', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${inter.variable} ${merriweather.variable}`}><MotionShell>{children}</MotionShell></body></html>;
}
