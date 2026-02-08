import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function AnimatedLoader() {
  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      {/* Static Books */}
      <div className="flex space-x-6 mb-8">
        <div className="text-6xl opacity-60">📚</div>
        <div className="text-5xl opacity-70">📖</div>
        <div className="text-6xl opacity-50">📜</div>
      </div>

      {/* Simple Loader */}
      <div className="relative">
        <div className="w-20 h-20 border-4 border-muted border-t-primary rounded-full">
          <div className="w-2 h-2 bg-primary rounded-full absolute inset-0 m-auto" />
        </div>
      </div>

      {/* Loading Text */}
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-primary">
          Preparing your weekly selection...
        </h3>
        
        <div className="flex justify-center space-x-1">
          <div className="w-2 h-2 bg-secondary rounded-full" />
          <div className="w-2 h-2 bg-secondary rounded-full" />
          <div className="w-2 h-2 bg-secondary rounded-full" />
        </div>
      </div>

      {/* Static Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, index) => (
          <div
            key={index}
            className="absolute w-1 h-1 bg-primary/60 rounded-full"
            style={{
              left: `${20 + index * 10}%`,
              top: `${30 + index * 8}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}