import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That office page is not on the rail.</h1>
      <p className="mt-3">
        <Link className="text-cyan" href="/admin">
          Back to the office
        </Link>
      </p>
    </div>
  );
}
