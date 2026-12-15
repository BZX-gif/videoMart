import type { Metadata } from 'next';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './globals.css';
import './studio.css';
import './interior.css';
import './design-system.css';
import './frame.css';
import './vision.css';
import './vydeora.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { SiteFrame } from '@/components/site-frame';
import { brandName } from '@/lib/brand';

export const metadata: Metadata = { title: { default: `${brandName} — Creator content, ready to license`, template: `%s | ${brandName}` }, description: 'Discover original gaming content and license it for your next creator project.', metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://klyvora-marketplace.vercel.app'), openGraph: { type: 'website', siteName: brandName, title: `${brandName} — Creator marketplace`, description: 'Discover original creator-made gaming videos and clear licensing.', images: [{ url: '/images/vydeora-social.png', width: 1200, height: 630, alt: 'VYDEORA creator marketplace' }] }, twitter: { card: 'summary_large_image', title: `${brandName} — Creator marketplace`, description: 'Discover original creator-made gaming videos and clear licensing.', images: ['/images/vydeora-social.png'] } };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body><Header/><SiteFrame>{children}</SiteFrame><Footer/></body></html>; }
