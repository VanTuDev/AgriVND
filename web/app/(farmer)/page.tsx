import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FarmerHomePage() {
  return (
    <div className="flex flex-col items-center gap-8 px-6 pt-16 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-primary">AgriViet AI</h1>
        <p className="text-muted-foreground">
          Kỹ sư nông nghiệp bỏ túi — chụp ảnh, biết bệnh, trị đúng.
        </p>
      </div>

      <Link
        href="/scan"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-20 w-full max-w-xs rounded-2xl text-2xl font-bold shadow-lg"
        )}
      >
        QUÉT NGAY
      </Link>

      <Link
        href="/soil"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-16 w-full max-w-xs rounded-2xl text-xl font-semibold border-accent text-accent-foreground"
        )}
      >
        Kiểm tra đất
      </Link>
    </div>
  );
}
