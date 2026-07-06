import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

// Phase 1 TODO: replace the `authorize` stub with real SMS/Zalo OTP
// verification (Section 5.1 Readme: "NextAuth.js (Zalo/SĐT OTP)").
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Phone OTP",
      credentials: {
        phone: { label: "Số điện thoại", type: "text" },
        otp: { label: "Mã OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.otp) return null;

        const user = await prisma.user.upsert({
          where: { phone: credentials.phone },
          update: {},
          create: { phone: credentials.phone },
        });

        return { id: user.id, name: user.name ?? user.phone };
      },
    }),
  ],
  pages: {
    signIn: "/",
  },
};
