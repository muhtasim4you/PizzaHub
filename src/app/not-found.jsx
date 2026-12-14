import Link from "next/link";

export default function NotFound() {
  return <div className="error-page"><p className="eyebrow">404 · Lost slice</p><h1>This route left the menu.</h1><p>The page you requested does not exist or has moved.</p><Link href="/" className="button dark-button">Back to home</Link></div>;
}
