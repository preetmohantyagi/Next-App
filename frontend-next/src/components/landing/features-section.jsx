import {
  MessageCircle,
  Search,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const features = [
  {
    icon: Search,
    title: "AI-powered product discovery",
    description:
      "Describe what you need in your own words and make product discovery feel more focused.",
  },
  {
    icon: MessageCircle,
    title: "Conversational shopping",
    description:
      "Shape your shortlist through a natural shopping conversation.",
  },
  {
    icon: ShoppingCart,
    title: "Budget-aware cart optimization",
    description:
      "Explore a more balanced cart with your spending range and priorities in view.",
  },
  {
    icon: Sparkles,
    title: "Product recommendations",
    description:
      "Bring your preferences together to make relevant options easier to review.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="bg-white py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary">
            A BETTER WAY TO CHOOSE
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
          >
            Less browsing. More clarity.
          </h2>
          <p className="mt-4 text-base leading-7 text-text-secondary">
            ShopPilot brings discovery, conversation, and comparison into a
            calmer shopping journey.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <Card
              key={title}
              className="h-full transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-primary">
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-base font-semibold text-text-primary">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
