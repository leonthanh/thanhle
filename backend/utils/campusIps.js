const AppSetting = require("../models/AppSetting");
const { normalizeIp } = require("./liveLearners");

const CAMPUS_IPS_KEY = "campus-ips";
const MAX_ENTRIES = 50;

const DEFAULT_CAMPUS_IPS = Object.freeze([
  { name: "Cơ sở 1", ip: "113.182.69.139" },
  { name: "Cơ sở 3 - Lầu 1", ip: "113.182.69.154" },
  { name: "Cơ sở 3 - Lầu 4", ip: "115.72.36.71" },
  { name: "Cơ sở 4", ip: "14.173.70.214" },
]);

const sanitizeCampusIps = (raw) => {
  const seen = new Set();
  const entries = [];
  (Array.isArray(raw) ? raw : []).forEach((item) => {
    const name = String(item?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
    const ip = normalizeIp(item?.ip);
    if (!name || !ip || seen.has(ip)) return;
    seen.add(ip);
    entries.push({ name, ip });
  });
  return entries.slice(0, MAX_ENTRIES);
};

const loadCampusIpEntries = async () => {
  await AppSetting.sync();
  const record = await AppSetting.findOne({ where: { settingKey: CAMPUS_IPS_KEY } });
  if (!record) return { record: null, entries: DEFAULT_CAMPUS_IPS.map((entry) => ({ ...entry })) };

  try {
    return { record, entries: sanitizeCampusIps(JSON.parse(String(record.settingValue || "[]"))) };
  } catch {
    return { record, entries: [] };
  }
};

const loadCampusIpMap = async () => {
  const { entries } = await loadCampusIpEntries();
  return new Map(entries.map(({ ip, name }) => [ip, name]));
};

module.exports = {
  CAMPUS_IPS_KEY,
  sanitizeCampusIps,
  loadCampusIpEntries,
  loadCampusIpMap,
};
