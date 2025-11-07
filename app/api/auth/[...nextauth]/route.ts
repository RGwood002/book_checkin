import NextAuth from "next-auth";
import CredentialsProvider  from "next-auth/providers/credentials";

const handler = NextAuth({
    providers: [
      CredentialsProvider({
        name: "Admin",
        credentials: {
          password: { label: "Password", type:
  "password" }
        },
        async authorize(credentials) {
          if (credentials?.password ===
  process.env.ADMIN_SECRET) {
            return { id: "1", name: "Admin" };  // ✅ Success
          }
          return null;  // ❌ Invalid
        }
      })
    ],
    pages: {
      signIn: '/admin/login',
    },
    session: {
      strategy: "jwt",
    }
  });

  export { handler as GET, handler as POST };