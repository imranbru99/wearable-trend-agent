import Link from "next/link";

export default function PublicNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That public page is not on the rail.</h1>
      <p className="mt-3">
        <Link className="text-cyan" href="/">
          Return home
        </Link>
      </p>
    </div>
  );
}
