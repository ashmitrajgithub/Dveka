import { SiteHeader } from './site-header';

export const metadata = {
  title: 'Page not found | DVEKA',
  description: 'Return to DVEKA Home Care or browse the cleaning product range.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap missing-page">
        <p className="eyebrow">Error 404</p>
        <h1>Page not found</h1>
        <p>The page may have moved. You can return home or browse the DVEKA range.</p>
        <div className="action-row">
          <a className="button button-dark" href="/">Back to homepage</a>
          <a className="button button-outline" href="/#products">Browse products</a>
        </div>
      </main>
    </>
  );
}
