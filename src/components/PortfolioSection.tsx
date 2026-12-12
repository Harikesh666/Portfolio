import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

export function PortfolioSection({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
    const id = `${title.toLowerCase().replaceAll(" ", "-")}-heading`;
    return (
        <section aria-labelledby={id} className="mt-12 sm:mt-16">
            <div className="border-b border-divider pb-2">
                <SectionHeading id={id}>{title}</SectionHeading>
            </div>
            <div className="mt-5 space-y-4 leading-relaxed text-pretty text-foreground">{children}</div>
        </section>
    );
}
