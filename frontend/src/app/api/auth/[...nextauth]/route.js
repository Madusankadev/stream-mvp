import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // You can add FacebookProvider here later
  ],
  // Optional: Customize pages if you don't want the default NextAuth styling
  theme: {
    colorScheme: "dark", 
  },
  callbacks: {
    async session({ session, token }) {
      // Send properties to the client, like an access_token from a provider.
      session.user.id = token.sub; // Add user ID to session
      return session;
    },
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };