import './globals.css';

export const metadata = {
  title: 'DVEKA Home Care | Dubey Enterprises',
  description: 'Discover the DVEKA collection of home cleaning essentials from Dubey Enterprises. Explore pack sizes and enquire about product availability and trade orders.',
  icons: { icon: '/assets/dveka-logo.jpg' },
};

export const viewport = { themeColor: '#fffcf4' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Manrope:wght@400;500;600;700;800&amp;display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
