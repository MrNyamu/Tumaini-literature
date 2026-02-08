import React from "react";

export function ShoppingCartLoader() {
  return (
    <div className="flex flex-col items-center justify-center space-y-12 py-8">
      {/* Cart Section */}
      <div className="relative">
        {/* Shopping Cart */}
        <div className="text-8xl opacity-80">
          🛒
        </div>
        
        {/* Items being added */}
        <div className="absolute -top-8 -right-8 flex flex-col space-y-2">
          <div className="text-3xl">📚</div>
          <div className="text-2xl">📖</div>
          <div className="text-2xl">📜</div>
        </div>

        {/* Scanner Beam */}
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
          <div className="w-20 h-1 bg-gradient-to-r from-transparent via-red-400 to-transparent opacity-70" />
        </div>
      </div>

      {/* Scanning Animation */}
      <div className="text-center space-y-4">
        <div className="text-4xl">🔍</div>
        
        <h3 className="text-xl font-semibold text-primary">
          Scanning Items...
        </h3>
        
        {/* Scanning dots */}
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full" />
          <div className="w-3 h-3 bg-primary rounded-full" />
          <div className="w-3 h-3 bg-primary rounded-full" />
        </div>
      </div>

      {/* Package Section */}
      <div className="text-center space-y-4">
        <div className="text-6xl">📦</div>
        
        <div className="text-lg font-medium text-secondary">
          Preparing Your Order...
        </div>

        {/* Progress Bar */}
        <div className="w-64 h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full w-1/3 bg-gradient-to-r from-primary to-secondary rounded-full" />
        </div>
      </div>

      {/* Static Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Money/Payment symbols */}
        {[...Array(8)].map((_, index) => (
          <div
            key={index}
            className="absolute text-2xl opacity-30"
            style={{
              left: `${10 + index * 10}%`,
              top: `${20 + (index % 3) * 20}%`,
            }}
          >
            {index % 4 === 0 ? "💳" : index % 4 === 1 ? "💰" : index % 4 === 2 ? "🪙" : "📱"}
          </div>
        ))}
      </div>

      {/* Loading Text */}
      <div className="text-center mt-8">
        <div className="text-sm text-muted-foreground space-y-2">
          <p>Processing your M-Pesa payment...</p>
          <p>Preparing your weekly book delivery...</p>
        </div>
      </div>
    </div>
  );
}