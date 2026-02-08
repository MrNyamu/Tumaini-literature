import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section className="relative py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Book Characters */}
          <div className="flex justify-center gap-6 mb-8">
            <div className="text-6xl opacity-20">📚</div>
            <div className="text-5xl opacity-30">📖</div>
            <div className="text-7xl opacity-25">📜</div>
            <div className="text-5xl opacity-30">📓</div>
          </div>

          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 text-foreground">
            Tumaini Literature
          </h1>

          {/* Tagline */}
          <p className="text-2xl md:text-3xl text-muted-foreground mb-4 font-semibold">
            Stories That Transform Lives
          </p>


          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button size="lg" className="text-lg px-8 py-3 font-semibold">
              📚 Browse Book Selection
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-3 font-semibold"
            >
              📋 How It Works
            </Button>
          </div>

          {/* Feature Badges */}
          <div className="flex flex-wrap justify-center gap-3">
            <Badge variant="default" className="text-sm px-3 py-1">
              📅 Weekly Delivery
            </Badge>
            <Badge variant="secondary" className="text-sm px-3 py-1">
              🏠 Community-Focused
            </Badge>
            <Badge variant="outline" className="text-sm px-3 py-1">
              💰 Affordable Prices
            </Badge>
            <Badge variant="secondary" className="text-sm px-3 py-1">
              📖 Curated Selection
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
}