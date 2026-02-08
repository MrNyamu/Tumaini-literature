import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function HowItWorks() {
  const steps = [
    {
      step: "1",
      title: "Browse & Select",
      subtitle: "Monday-Thursday",
      description: "Explore our weekly selection of quality literature.",
      icon: "📋",
    },
    {
      step: "2", 
      title: "We Organize Orders",
      subtitle: "Friday",
      description: "We collect all weekly orders and prepares them for delivery.",
      icon: "📦",
    },
    {
      step: "3",
      title: "Community Delivery", 
      subtitle: "Saturday-Sunday",
      description: "Your books arrive at your doorstep or pick-up at the Tumaini AA Home. Delivery costs are exceptioned",
      icon: "🚚",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            📋 Simple Weekly Orders
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Getting your favorite books has never been easier. Our streamlined process ensures you get quality literature delivered to your door every week.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <StepCard key={step.step} step={step} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, index }: { step: any; index: number }) {
  return (
    <div className="relative">
      <Card className="h-full hover:shadow-lg transition-shadow duration-300">
        <CardContent className="text-center p-8">
          {/* Step Number */}
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-foreground">{step.step}</span>
          </div>

          {/* Icon */}
          <div className="text-6xl mb-4">
            {step.icon}
          </div>

          {/* Content */}
          <h3 className="text-xl font-bold text-foreground mb-2">{step.title}</h3>
          
          <Badge variant="secondary" className="mb-4">
            {step.subtitle}
          </Badge>

          <p className="text-muted-foreground leading-relaxed">
            {step.description}
          </p>
        </CardContent>
      </Card>

      {/* Connector Arrow (for desktop) */}
      {index < 2 && (
        <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
          <div className="text-3xl text-primary">
            →
          </div>
        </div>
      )}
    </div>
  );
}

function PricingCard({ title, price, description, features }: {
  title: string;
  price: string;
  description: string;
  features: string[];
}) {
  return (
    <div>
      <Card className="h-full">
        <CardContent className="p-8 text-center">
          <h4 className="text-2xl font-bold text-foreground mb-2">{title}</h4>
          
          <div className="mb-4">
            <span className="text-4xl font-bold text-primary">KES {price}</span>
            <span className="text-muted-foreground block text-sm">per book</span>
          </div>

          <p className="text-muted-foreground mb-6">{description}</p>

          <div className="space-y-2">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center justify-center gap-2">
                <span className="text-green-400">✓</span>
                <span className="text-sm text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}