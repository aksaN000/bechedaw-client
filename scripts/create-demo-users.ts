import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth";

const password = process.env.DEMO_PASSWORD ?? "";

const ACCOUNTS = [
  { email: process.env.ADMIN_EMAIL ?? "", password: process.env.ADMIN_PASSWORD ?? "", name: "Bechedaw Admin", accountType: "buy", set: { role: "admin", sellerStatus: null } },
  { email: "buyer@bechedaw.demo", password, name: "Rafiq Ahmed", accountType: "buy", set: { role: "user", sellerStatus: null, phone: "01711223344", address: "House 14, Road 9, Dhanmondi, Dhaka" } },
  { email: "seller@bechedaw.demo", password, name: "Sadia Karim", accountType: "sell", set: { role: "seller", sellerStatus: "approved", phone: "01819556677", address: "Block C, Mirpur 10, Dhaka" } },
  { email: "pending@bechedaw.demo", password, name: "Habib Ullah", accountType: "sell", set: { role: "seller", sellerStatus: "pending", phone: "01913448899", address: "Nasirabad, Chattogram" } },
];

async function main() {
  const client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();
  const users = client.db(process.env.DB_NAME ?? "bechedaw").collection("users");

  for (const account of ACCOUNTS) {
    if (!account.email || !account.password) {
      console.log(`skipped ${account.email || "admin"}: set the email and password in .env.local`);
      continue;
    }
    if (!(await users.findOne({ email: account.email }))) {
      await auth.api.signUpEmail({ body: { name: account.name, email: account.email, password: account.password, accountType: account.accountType } });
      console.log(`created ${account.email}`);
    } else console.log(`kept ${account.email}`);
    await users.updateOne({ email: account.email }, { $set: { ...account.set, isBanned: false, sellerSuspended: false } });
  }
  await client.close();
  process.exit(0);
}

main();
