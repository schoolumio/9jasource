import Link from "next/link";
export default function NotFound() { return <div className="wrap sec"><div className="empty"><h1>Page not found</h1><p>The page you are looking for does not exist or was removed.</p><Link className="btn" href="/">Back to home</Link></div></div>; }
