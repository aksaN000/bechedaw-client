import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

const cache = globalThis as typeof globalThis & { bechedawAuthMongo?: MongoClient };
const client = (cache.bechedawAuthMongo ??= new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { maxPoolSize: 5, maxIdleTimeMS: 30_000 }));
const db = client.db(process.env.DB_NAME ?? "bechedaw");
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const PASSWORD_RULE = "Use at least 6 characters with an uppercase and a lowercase letter";
const strongEnough = (password: string) => password.length >= 6 && /[A-Z]/.test(password) && /[a-z]/.test(password);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  socialProviders: process.env.GOOGLE_CLIENT_ID
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "", prompt: "select_account" } }
    : {},
  user: {
    modelName: "users",
    fields: { image: "profileImage" },
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      accountType: { type: "string", required: false, input: true },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = ctx.body as { password?: unknown; accountType?: unknown } | undefined;
      if (!strongEnough(String(body?.password ?? ""))) throw new APIError("BAD_REQUEST", { message: PASSWORD_RULE });
      if (body?.accountType !== "buy" && body?.accountType !== "sell") throw new APIError("BAD_REQUEST", { message: "Choose whether you want to buy or sell" });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const { accountType, ...rest } = user as typeof user & { accountType?: string };
          const sells = context?.path === "/sign-up/email" && accountType === "sell";
          return { data: { ...rest, role: sells ? "seller" : "user", sellerStatus: sells ? "pending" : null } };
        },
        after: async (user) => {
          if (!ObjectId.isValid(user.id)) return;
          await db
            .collection("users")
            .updateOne(
              { _id: new ObjectId(user.id) },
              { $unset: { accountType: "" }, $set: { profileImage: user.image ?? null, phone: null, address: null, businessName: null, businessDescription: null, isBanned: false, wishlist: [] } },
            );
        },
      },
      update: {
        before: async (user) => {
          const { accountType, role, sellerStatus, ...rest } = user as typeof user & { accountType?: string; role?: string; sellerStatus?: string };
          return { data: rest };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = ObjectId.isValid(session.userId) ? await db.collection("users").findOne({ _id: new ObjectId(session.userId) }, { projection: { isBanned: 1 } }) : null;
          if (user?.isBanned) throw new APIError("FORBIDDEN", { message: "This account is banned. Contact us if you think this is a mistake." });
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: siteUrl,
        audience: siteUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ name: user.name, email: user.email, role: (user as { role?: string }).role ?? "user" }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
