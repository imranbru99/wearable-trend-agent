import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That row is not on your rail.</h1>
      <p className="mt-3">
        <Link className="text-cyan" href="/desk">
          Back to the desk
        </Link>
      </p>
    </div>
  );
}
