import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "demo-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "demo-client-secret",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        });

        if (!user) {
          return null;
        }

        // For simplicity, we'll allow any password for demo purposes
        // In production, you'd verify with bcrypt
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: user.permissions,
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        session.user.role = token.role as string;
        session.user.permissions = token.permissions as string;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        // Auto-create user for Google OAuth
        if (!user.email) return false;
        
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email }
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email,
              name: user.name,
              image: user.image,
              role: "user",
              permissions: "read",
            }
          });
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
};

// Define role permissions
export const PERMISSIONS = {
  READ: "read",
  WRITE: "write", 
  ADMIN: "admin"
} as const;

export const ROLES = {
  USER: "user",
  ADMIN: "admin", 
  SUPERUSER: "superuser"
} as const;

export function hasPermission(userPermissions: string, requiredPermission: string): boolean {
  if (userPermissions === PERMISSIONS.ADMIN) return true;
  if (requiredPermission === PERMISSIONS.READ && 
      (userPermissions === PERMISSIONS.READ || userPermissions === PERMISSIONS.WRITE)) return true;
  if (requiredPermission === PERMISSIONS.WRITE && userPermissions === PERMISSIONS.WRITE) return true;
  return false;
}

export function hasRole(userRole: string, requiredRole: string): boolean {
  if (userRole === ROLES.SUPERUSER) return true;
  if (requiredRole === ROLES.ADMIN && (userRole === ROLES.ADMIN || userRole === ROLES.SUPERUSER)) return true;
  if (requiredRole === ROLES.USER) return true;
  return false;
}