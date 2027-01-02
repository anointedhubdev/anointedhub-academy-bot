import crypto from "crypto";

const TOKEN = process.env.BOT_TOKEN;
const API = "https://api.telegram.org/bot" + TOKEN;
const ADMIN_ID = 6477524671;
const DB_CHANNEL_ID = process.env.DB_CHANNEL_ID || "-1005842632395";
const SECRET = (process.env.POCKETFI_SECRET_KEY || "").trim();

export const config = { api: { bodyParser: false } };
export const maxDuration = 60;

const CHANNELS = {
  website: { name: "ᴡᴇʙsɪᴛᴇ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", id: process.env.WEBSITE_CHANNEL_ID || "" },
  video: { name: "ᴀɪ ᴠɪᴅᴇᴏ ᴄʀᴇᴀᴛɪᴏɴ", id: process.env.VIDEO_CHANNEL_ID || "" },
  graphics: { name: "ɢʀᴀᴘʜɪᴄ ᴅᴇsɪɢɴ", id: process.env.GRAPHICS_CHANNEL_ID || "" },
  editing: { name: "ᴠɪᴅᴇᴏ ᴇᴅɪᴛɪɴɢ ᴀɴᴅ ᴄʟɪᴘᴘɪɴɢ", id: process.env.EDITING_CHANNEL_ID || "" },
  bot: { name: "ᴛᴇʟᴇɢʀᴀᴍ ʙᴏᴛ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", id: process.env.BOT_CHANNEL_ID || "" },
  bundle: { name: "ʙᴜɴᴅʟᴇ, ᴀʟʟ 𝟧 ᴄʟᴀssᴇs", id: "" }
};

async function tg(method, body) {
  try {
    const r = await fetch(API + "/" + method, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await r.json();
  } catch (e) { return { ok: false, description: e.message }; }
}

async function readDB() {
  const r = await tg("getChat", { chat_id: DB_CHANNEL_ID });
  const pin = r.ok && r.result ? r.result.pinned_message : null;
  if (!pin || !pin.text || !pin.text.startsWith("ACADEMY_DB")) return null;
  try {
    const jsonText = pin.text.substring(11).trim();
    return { msgId: pin.message_id, data: JSON.parse(jsonText) };
  } catch (e) { return null; }
}

async function makeInvite(id) {
  if (!id) return "";
  const r = await tg("createChatInviteLink", {
    chat_id: id, member_limit: 1,
    expire_date: Math.floor(Date.now() / 1000) + 86400
  });
  return r.ok && r.result ? r.result.invite_link : "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(200).send("PocketFi webhook running");

  let raw = "";
  for await (const chunk of req) raw += chunk;

  const signature = req.headers["http_pocketfi_signature"] || "";
  const hash = crypto.createHmac("sha512", SECRET).update(raw).digest("hex");
  if (signature && signature !== hash) {
    return res.status(400).json({ message: "Invalid signature" });
  }

  let data = {};
  try { data = JSON.parse(raw); } catch (e) {}

  const account = String(data.account_number || "").replace(/\D/g, "");
  const amount = String((data.order && data.order.amount) || "").replace(/,/g, "");

  const db = await readDB();
  if (!db) return res.status(200).json({ message: "no db" });

  const orders = db.data.orders || {};
  let order = null;
  let foundKey = "";

  for (const acc in orders) {
    const matchAccount = acc.endsWith(account.slice(-4)) || account.endsWith(acc.slice(-4));
    const matchAmount = Number(amount) === Number(orders[acc].amount);
    if (matchAccount && matchAmount) {
      order = orders[acc];
      foundKey = acc;
      break;
    }
  }

  if (!order) {
    await tg("sendMessage", {
      chat_id: ADMIN_ID,
      text: "PocketFi payment received but order not matched\nAccount: " + account + "\nAmount: " + amount
    });
    return res.status(200).json({ message: "not matched" });
  }

  delete orders[foundKey];
  db.data.orders = orders;
  await tg("editMessageText", {
    chat_id: DB_CHANNEL_ID,
    message_id: db.msgId,
    text: "ACADEMY_DB\n" + JSON.stringify(db.data)
  });

  const rows = [];
  if (order.key === "bundle") {
    for (const k of ["website", "video", "graphics", "editing", "bot"]) {
      const link = await makeInvite(CHANNELS[k].id);
      if (link) rows.push([{ text: CHANNELS[k].name, url: link, style: "success", icon_custom_emoji_id: "6267129592998270736" }]);
    }
  } else {
    const link = await makeInvite(CHANNELS[order.key].id);
    if (link) rows.push([{ text: "ᴊᴏɪɴ ᴄʟᴀss", url: link, style: "success", icon_custom_emoji_id: "6267129592998270736" }]);
  }

  await tg("sendMessage", {
    chat_id: order.chatId,
    parse_mode: "HTML",
    text: "sᴜᴄᴄᴇssꜰᴜʟ ✅\n\n<blockquote>Payment confirmed. Welcome to ANOINTEDHUB ACADEMY.\n\nClass: " + CHANNELS[order.key].name + "\n\nPress button below to join. Link works for one person only.</blockquote>\n\n━━━━━━━━━━━━━━━━━━━━",
    reply_markup: { inline_keyboard: rows }
  });

  await tg("sendMessage", {
    chat_id: ADMIN_ID,
    text: "Academy payment successful\nStudent: " + order.name + "\nClass: " + order.key + "\nAmount: " + order.amount
  });

  return res.status(200).json({ message: "success" });
}
