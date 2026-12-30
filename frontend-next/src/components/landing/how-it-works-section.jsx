import { Container } from "@/components/ui/container";

const steps = [
  {
    number: "01",
    title: "Share what you’re looking for",
    description:
      "Start with a product idea, a budget, or the details that matter most to you.",
  },
  {
    number: "02",
    title: "Refine your preferences",
    description:
      "Use a guided conversation to bring your needs and trade-offs into focus.",
  },
  {
    number: "03",
    title: "Review your options",
    description:
      "Compare a clear shortlist and decide what feels right for you.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="bg-background py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary">
            SIMPLE BY DESIGN
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
          >
            Three steps to a clearer choice.
          </h2>
          <p className="mt-4 text-base leading-7 text-text-secondary">
            A thoughtful shopping journey, from first thought to final
            comparison.
          </p>
        </div>

        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map(({ number, title, description }) => (
            <li key={number} className="relative">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-indigo-100 bg-white text-sm font-semibold text-primary shadow-sm">
                  {number}
                </span>
                <div className="pt-1">
                  <h3 className="text-base font-semibold text-text-primary">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">
                    {description}
                  </p>
                </div>
              </div>
              {number !== "03" && (
                <div
                  aria-hidden="true"
                  className="ml-6 mt-4 hidden h-px bg-gradient-to-r from-indigo-200 to-transparent md:block"
                />
              )}
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
