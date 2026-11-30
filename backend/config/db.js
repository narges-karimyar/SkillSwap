import mongoose from "mongoose";
import { Resolver } from "node:dns";

const DNS_LOOKUP_TIMEOUT_MS = 1500;

function resolveWithTimeout(resolver, method, name) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      resolver.cancel();
      reject(new Error("System DNS lookup timed out"));
    }, DNS_LOOKUP_TIMEOUT_MS);

    resolver[method](name, (error, records) => {
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(records);
    });
  });
}

async function systemDnsWorks(hostname) {
  const resolver = new Resolver();
  try {
    await resolveWithTimeout(resolver, "resolveSrv", `_mongodb._tcp.${hostname}`);
    await resolveWithTimeout(resolver, "resolveTxt", hostname);
    return true;
  } catch {
    resolver.cancel();
    return false;
  }
}

async function queryDnsOverHttps(hostname, type) {
  const url = new URL("https://cloudflare-dns.com/dns-query");
  url.searchParams.set("name", hostname);
  url.searchParams.set("type", type);

  const response = await fetch(url, {
    headers: { accept: "application/dns-json" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`HTTPS DNS lookup failed (${response.status})`);

  const result = await response.json();
  if (result.Status !== 0 || !result.Answer?.length) {
    throw new Error(`No ${type} DNS records found for ${hostname}`);
  }
  return result.Answer;
}

async function resolveAtlasUri(connectionString) {
  if (!connectionString.startsWith("mongodb+srv://")) return connectionString;

  const parsed = new URL(connectionString);
  if (await systemDnsWorks(parsed.hostname)) return connectionString;

  const [srvAnswers, txtAnswers] = await Promise.all([
    queryDnsOverHttps(`_mongodb._tcp.${parsed.hostname}`, "SRV"),
    queryDnsOverHttps(parsed.hostname, "TXT"),
  ]);

  const hosts = srvAnswers
    .filter((answer) => answer.type === 33)
    .map((answer) => {
      const match = answer.data.match(/^(\d+)\s+(\d+)\s+(\d+)\s+(.+?)\.?$/);
      if (!match) throw new Error("Atlas returned an invalid SRV record");
      return { priority: Number(match[1]), host: `${match[4].replace(/\.$/, "")}:${match[3]}` };
    })
    .sort((a, b) => a.priority - b.priority)
    .map((record) => record.host);

  if (!hosts.length) throw new Error("Atlas returned no MongoDB SRV hosts");

  const options = new URLSearchParams();
  for (const answer of txtAnswers.filter((record) => record.type === 16)) {
    const text = answer.data.replace(/^\"|\"$/g, "");
    for (const [key, value] of new URLSearchParams(text)) options.set(key, value);
  }
  for (const [key, value] of parsed.searchParams) options.set(key, value);
  if (!options.has("tls") && !options.has("ssl")) options.set("tls", "true");

  const credentials = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ""}@`
    : "";
  const query = options.toString();
  return `mongodb://${credentials}${hosts.join(",")}${parsed.pathname}${query ? `?${query}` : ""}`;
}

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to backend/.env.");
  }

  try {
    const connectionString = await resolveAtlasUri(process.env.MONGO_URI);
    await mongoose.connect(connectionString);
    console.log("MongoDB Connected");
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`, { cause: error });
  }
};

export default connectDB;
