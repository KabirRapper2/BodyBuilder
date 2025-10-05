import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dumbbell, Timer, TrendingUp, Zap, Users, Trophy } from "lucide-react";
import heroImage from "@/assets/hero-bg.jpg";

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative min-h-[90vh] flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background"></div>
        <div className="container relative z-10 px-4 py-20 mx-auto text-center animate-fade-in">
          <h1 className="mb-6 text-5xl font-bold tracking-tight md:text-7xl bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-slide-up">
            Build Your Best Body
          </h1>
          <p className="mb-8 text-xl text-muted-foreground max-w-2xl mx-auto md:text-2xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Adaptive fasting, smart nutrition, and powerful workout tracking — all guided by AI to help you transform.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row justify-center animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <Button asChild size="lg" variant="hero">
              <Link to="/auth">Start Free Trial</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-hero">
        <div className="container px-4 mx-auto">
          <h2 className="mb-12 text-4xl font-bold text-center">
            Everything You Need to <span className="text-primary">Dominate</span>
          </h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Timer className="w-10 h-10" />}
              title="Smart Fasting Timer"
              description="AI-powered fasting windows that adapt to your workouts, recovery, and lifestyle."
            />
            <FeatureCard
              icon={<Dumbbell className="w-10 h-10" />}
              title="Workout Tracking"
              description="Log sets, reps, and PRs. Track your strength gains over time with precision."
            />
            <FeatureCard
              icon={<Zap className="w-10 h-10" />}
              title="Meal Planning"
              description="Bodybuilding-focused recipes and macros for cutting, bulking, or maintaining."
            />
            <FeatureCard
              icon={<TrendingUp className="w-10 h-10" />}
              title="Progress Analytics"
              description="Deep insights into your fasting, training, and body composition trends."
            />
            <FeatureCard
              icon={<Trophy className="w-10 h-10" />}
              title="Gamification"
              description="Streaks, achievements, and badges to keep you motivated every day."
            />
            <FeatureCard
              icon={<Users className="w-10 h-10" />}
              title="Community"
              description="Join challenges, share recipes, and compete on leaderboards."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-background">
        <div className="container px-4 mx-auto">
          <h2 className="mb-12 text-4xl font-bold text-center">
            Choose Your <span className="text-accent">Power Level</span>
          </h2>
          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
            <PricingCard
              title="Starter"
              price="Free"
              features={[
                "Fasting timer",
                "Last 7 days history",
                "Basic workout logging",
                "Weight tracking",
                "Progress charts"
              ]}
              buttonText="Start Free"
              buttonVariant="secondary"
            />
            <PricingCard
              title="Pro"
              price="$9.99/mo"
              subtitle="or $79.99/year"
              features={[
                "Everything in Starter",
                "AI-driven fasting windows",
                "Smart meal planner",
                "Full history & analytics",
                "Gamification & badges",
                "Community challenges",
                "Wearable sync"
              ]}
              buttonText="Start 7-Day Trial"
              buttonVariant="hero"
              highlighted
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary text-primary-foreground">
        <div className="container px-4 mx-auto text-center">
          <h2 className="mb-6 text-4xl font-bold md:text-5xl">
            Ready to Transform?
          </h2>
          <p className="mb-8 text-xl opacity-90 max-w-2xl mx-auto">
            Join thousands of athletes using BodyBuilder to achieve their fitness goals.
          </p>
          <Button asChild size="lg" variant="accent">
            <Link to="/auth">Get Started Now</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container px-4 mx-auto text-center text-muted-foreground">
          <p>&copy; 2025 BodyBuilder. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className="p-6 rounded-lg bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow-primary group">
      <div className="mb-4 text-primary group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="mb-2 text-xl font-semibold">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

interface PricingCardProps {
  title: string;
  price: string;
  subtitle?: string;
  features: string[];
  buttonText: string;
  buttonVariant: "hero" | "secondary";
  highlighted?: boolean;
}

const PricingCard = ({ title, price, subtitle, features, buttonText, buttonVariant, highlighted }: PricingCardProps) => {
  return (
    <div className={`p-8 rounded-lg border-2 transition-all duration-300 ${
      highlighted 
        ? "border-primary bg-card shadow-glow-primary" 
        : "border-border bg-card hover:border-primary/50"
    }`}>
      <h3 className="mb-2 text-2xl font-bold">{title}</h3>
      <div className="mb-4">
        <span className="text-4xl font-bold text-primary">{price}</span>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <ul className="mb-6 space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2">
            <Zap className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <span className="text-foreground">{feature}</span>
          </li>
        ))}
      </ul>
      <Button asChild variant={buttonVariant} className="w-full">
        <Link to="/auth">{buttonText}</Link>
      </Button>
    </div>
  );
};

export default Index;
