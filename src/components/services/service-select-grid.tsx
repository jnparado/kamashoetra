import Link from "next/link";
import { NeonJacket, NeonSneaker } from "@/components/ui/neon-sneaker";
import { formatZAR, SERVICE_BASE_CENTS } from "@/lib/pricing";

export type ServiceItem = {
  key: string;
  title: string;
  blurb: string;
  cardStyle: "pink" | "cyan" | "mixed";
  btnStyle: "cyan" | "pink";
  glow: "pink" | "cyan" | "mixed";
  visual: "sneaker" | "jacket";
  price: number;
};

const CARD_CLASS = {
  pink: "neon-service-card-pink",
  cyan: "neon-service-card-cyan",
  mixed: "neon-service-card-mixed",
} as const;

const BTN_CLASS = {
  cyan: "neon-btn-solid-cyan",
  pink: "neon-btn-solid-pink",
} as const;

const INNER_TEXT_CLASS = {
  pink: "neon-text-pink",
  cyan: "neon-text-cyan",
  mixed: "neon-text-gradient",
} as const;

export const SERVICE_ITEMS: ServiceItem[] = [
  {
    key: "SNEAKER_CLEANING",
    title: "Sneaker Cleaning",
    blurb:
      "Deep clean, midsole refresh, and careful finish for your everyday rotation.",
    cardStyle: "pink",
    btnStyle: "cyan",
    glow: "pink",
    visual: "sneaker",
    price: SERVICE_BASE_CENTS.SNEAKER_CLEANING,
  },
  {
    key: "SIGNATURE_GEAR_CLEANING",
    title: "Signature Gear",
    blurb:
      "Premium treatment for designer and technical pieces that need extra care.",
    cardStyle: "mixed",
    btnStyle: "pink",
    glow: "mixed",
    visual: "sneaker",
    price: SERVICE_BASE_CENTS.SIGNATURE_GEAR_CLEANING,
  },
  {
    key: "GEAR_LAUNDRY",
    title: "Gear Laundry",
    blurb: "Wash-and-fold style service for training gear and accessories.",
    cardStyle: "cyan",
    btnStyle: "cyan",
    glow: "cyan",
    visual: "jacket",
    price: SERVICE_BASE_CENTS.GEAR_LAUNDRY,
  },
];

function ServiceVisual({ item }: { item: ServiceItem }) {
  if (item.visual === "jacket") {
    return <NeonJacket className="h-28 w-28" />;
  }
  return (
    <NeonSneaker
      className="h-28 w-40"
      glow={item.glow === "mixed" ? "mixed" : item.glow === "pink" ? "pink" : "cyan"}
    />
  );
}

type ServiceSelectGridProps = {
  showPrice?: boolean;
  subscribeHref?: string;
};

export function ServiceSelectGrid({ showPrice = false }: ServiceSelectGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-16 sm:grid-cols-2 sm:gap-12 lg:grid-cols-3 lg:gap-14">
      {SERVICE_ITEMS.map((item) => (
        <li key={item.key} className="flex flex-col items-center text-center">
          {/* Title above card */}
          <h3 className="font-display mb-8 text-base font-bold uppercase tracking-[0.2em] text-white sm:text-lg">
            {item.title}
          </h3>

          {/* Neon illustration card */}
          <div className={`neon-service-card ${CARD_CLASS[item.cardStyle]}`}>
            <ServiceVisual item={item} />
            <p
              className={`font-display mt-10 text-lg font-black uppercase tracking-wider sm:text-xl ${INNER_TEXT_CLASS[item.glow]}`}
            >
              {item.title}
            </p>
          </div>

          {/* Description + CTA */}
          <div className="mt-12 flex w-full max-w-[18rem] flex-col items-center">
            <h4 className="font-display text-base font-bold uppercase tracking-[0.15em] text-white">
              {item.title}
            </h4>
            <p className="mt-6 text-sm leading-relaxed text-white/45">{item.blurb}</p>
            {showPrice && (
              <p className="neon-text-cyan mt-4 text-sm font-bold">
                From {formatZAR(item.price)}
              </p>
            )}
            <Link
              href={`/book?service=${item.key}&billing=ONE_TIME`}
              className={`neon-btn mt-10 w-full py-4 text-sm ${BTN_CLASS[item.btnStyle]}`}
            >
              Get Started
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SelectServiceHeader() {
  return (
    <>
      <h1 className="font-display neon-text-gradient text-center text-3xl font-black uppercase tracking-[0.25em] sm:text-4xl">
        Select Service
      </h1>
      <div className="neon-divider mx-auto mt-8 max-w-sm" />
    </>
  );
}
