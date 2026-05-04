import Link from "next/link";
import Image from "next/image";

export const Logo = () => {
  return (
    <Link href="/">
      <div className="md:flex items-center gap-x-2">
        <div className="size-8 relative shrink-0">
          <Image
            src="/logo.svg"
            fill
            alt="NotoX"
            className="shrink-0 hover:opacity-75 transition dark:hidden"
          />
          <Image
            src="/logo-dark.svg"
            fill
            alt="NotoX"
            className="shrink-0 hover:opacity-75 transition hidden dark:block"
          />
        </div>
        <p className="font-semibold hidden md:block">
          NotoX
        </p>
      </div>
    </Link>
  );
};
