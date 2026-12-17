import { SolutionArt } from "@/components/SolutionArt";

const SOLUTION_IMAGE_BY_SLUG: Record<string, string> = {
  brand: "/images/tamper-evident.webp",
  security: "/images/usb-smart-card-reader.webp",
  access: "/images/rfid-key-fobs.webp",
  transit: "/images/paper-tickets.webp",
  banking: "/images/smart-cards.webp",
  gov: "/images/contactless-cards.webp",
  edu: "/images/custom-printed.webp",
  health: "/images/rfid-wristbands.webp",
  retail: "/images/rfid-garment-labels.webp",
  auto: "/images/industrial-tags.webp",
  wallet: "/images/apple-vas-reader.webp",
  iot: "/images/oem-nfc-modules.webp",
};

const retiredImages = new Set([
  "/images/nfctec-brand-protection-authentication.webp",
  "/images/nfctec-access-control-transit.webp",
  "/images/nfctec-desfire-ev2-ev3-products.webp",
  "/images/nfctec-healthcare-nfc-identification.webp",
  "/images/nfctec-nfc-manufacturing-applications.webp",
  "/images/nfctec-cloud-services-security.webp",
]);

type SolutionVisualProps = {
  slug?: string;
  src?: string | null;
  alt: string;
  icon?: string;
  className?: string;
};

export function SolutionVisual({ slug, src, alt, className = "aspect-[16/9]" }: SolutionVisualProps) {
  const product = SOLUTION_IMAGE_BY_SLUG[slug ?? ""];
  const path = src?.replace(/^https?:\/\/(?:www\.)?nfctec\.com/i, "").split(/[?#]/)[0];
  const legacy = path === `/solutions/${slug}.webp` || retiredImages.has(path ?? "");
  const custom = src && /^(?:\/(?!\/)|https:\/\/)/.test(src) ? src : undefined;
  const imageSrc = product && (!custom || legacy) ? product : custom;
  if (imageSrc) {
    return (
      <div className={`relative w-full overflow-hidden border-b border-border bg-white ${className}`}>
        <img src={imageSrc} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-contain" />
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden border-b border-border bg-surface ${className}`}>
      <SolutionArt slug={slug} className="absolute inset-0 h-full w-full" />
      <span className="sr-only">{alt}</span>
    </div>
  );
}
