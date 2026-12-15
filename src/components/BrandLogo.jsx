import Image from "next/image";
import Link from "next/link";

export default function BrandLogo() {
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      {/*
        logo-light.png is logo.png with the white "ICT" letters recolored for
        light surfaces. The original logo.png is untouched for dark headers.
      */}
      <Image
        src="/images/logo-light.png"
        alt="CPI ICT Hub"
        width={727}
        height={229}
        loading="eager"
        sizes="127px"
        className="h-10 w-auto"
      />
    </Link>
  );
}
