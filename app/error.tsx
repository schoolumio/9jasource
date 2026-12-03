"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap sec"><div className="empty"><h1>Something went wrong</h1><p>Please try again. If the problem continues, contact support.</p><button className="btn" onClick={reset}>Try again</button></div></div>;
}
