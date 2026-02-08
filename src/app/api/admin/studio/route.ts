import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

let studioProcess: any = null;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (studioProcess) {
      return NextResponse.json({ 
        message: "Prisma Studio already running", 
        url: "http://localhost:5555" 
      });
    }

    // Start Prisma Studio
    studioProcess = spawn("npx", ["prisma", "studio"], {
      stdio: "pipe",
      cwd: process.cwd()
    });

    studioProcess.on("error", (error: Error) => {
      console.error("Failed to start Prisma Studio:", error);
      studioProcess = null;
    });

    studioProcess.on("exit", () => {
      studioProcess = null;
    });

    // Wait a moment for studio to start
    await new Promise(resolve => setTimeout(resolve, 3000));

    return NextResponse.json({ 
      message: "Prisma Studio started successfully",
      url: "http://localhost:5555"
    });

  } catch (error) {
    console.error("Error starting Prisma Studio:", error);
    return NextResponse.json(
      { error: "Failed to start Prisma Studio" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (studioProcess) {
      studioProcess.kill();
      studioProcess = null;
      return NextResponse.json({ message: "Prisma Studio stopped" });
    }

    return NextResponse.json({ message: "Prisma Studio is not running" });

  } catch (error) {
    console.error("Error stopping Prisma Studio:", error);
    return NextResponse.json(
      { error: "Failed to stop Prisma Studio" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ 
    running: !!studioProcess,
    url: studioProcess ? "http://localhost:5555" : null
  });
}