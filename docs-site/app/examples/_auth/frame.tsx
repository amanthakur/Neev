// The page every sign-in example shares: the form on one side, a real piece of the product on the other.
import type { CSSProperties, ReactNode } from "react";
import { NeevWordmark, ThemeToggle } from "@amanthakur/neev";
import "./auth.css";

export function AuthFrame({ product, mark, art, artLabel, side = "start", tint, note = true, children }: {
  product: string;
  /** Beside the product's name. Neev itself shows its wordmark. */
  mark?: ReactNode;
  /** What the product looks like. Hidden on small screens. */
  art: ReactNode;
  artLabel: string;
  /** Where the form sits. */
  side?: "start" | "end";
  /** The ground behind the product. */
  tint?: string;
  /** Says it is an example, and how to see the errors. */
  note?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="af" data-side={side}>
      <div className="af__form">
        <header className="af__top">
          <span className="af__brand">
            {product === "Neev" ? (
              <NeevWordmark size={17} />
            ) : (
              <>
                {mark}
                {product}
              </>
            )}
          </span>
          <ThemeToggle />
        </header>
        <main className="af__main">{children}</main>
        <footer className="af__foot">
          <nav aria-label="Legal">
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="../support/">Help</a>
          </nav>
          {note && <p>Example only. The password “wrong” and the code 000000 show the errors.</p>}
        </footer>
      </div>
      <section className="af__art" aria-label={artLabel} style={tint ? ({ "--art": tint } as CSSProperties) : undefined}>
        {art}
      </section>
    </div>
  );
}
