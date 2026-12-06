import { cn } from "@/lib/utils";
import Image from "next/image";

type Props = {
  className?: string;
  black?: boolean;
  text?: boolean;
  size?: "sm" | "md" | "lg";
};

const Logo = ({ className, size = "md", black, text }: Props) => {
  return (
    <Image
      src={
        text
          ? black
            ? "/logo-full-black.png"
            : "/logo-full.png"
          : black
            ? "/logo-mark.png"
            : "/logo.png"
      }
      alt="lematric-logo"
      width={200}
      height={200}
      className={cn(
        text
          ? size == "md"
            ? "w-32"
            : size == "lg"
              ? "w-40"
              : "w-24"
          : "w-10",
        className,
      )}
      priority
      loading="eager"
    />
  );
};
export default Logo;
