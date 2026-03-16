import { Leaf } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;
  return (
    <footer className="border-t border-border bg-white mt-auto py-8">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-foreground/70">
          <Leaf className="w-4 h-4 text-primary" />
          <span className="font-display font-semibold text-foreground">
            Kirana Mart
          </span>
          <span className="text-sm">— Fresh groceries delivered</span>
        </div>
        <p className="text-sm text-foreground/50">
          &copy; {year}. Built with ♥ using{" "}
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
