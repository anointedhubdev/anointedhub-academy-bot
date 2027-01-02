const TOKEN = process.env.BOT_TOKEN;
const API = "https://api.telegram.org/bot" + TOKEN;
const ADMIN_ID = 6477524671;
const DB_CHANNEL_ID = process.env.DB_CHANNEL_ID || "-1005842632395";
const POCKETFI_PUBLIC = (process.env.POCKETFI_PUBLIC_KEY || "").trim();
const POCKETFI_BUSINESS_ID = (process.env.POCKETFI_BUSINESS_ID || "").trim();
export const maxDuration = 60;

const FORCE = [
  { name: "ᴊᴏɪɴ 𝟣", username: "@anointedhubbots", url: "https://t.me/anointedhubbots" },
  { name: "ᴊᴏɪɴ 𝟤", username: "@anointedhubacademy", url: "https://t.me/anointedhubacademy" },
  { name: "ᴊᴏɪɴ 𝟥", username: "@PremiumNestNG", url: "https://t.me/PremiumNestNG" },
  { name: "ᴊᴏɪɴ 𝟦", username: "@homeofsocialbackup", url: "https://t.me/homeofsocialbackup" }
];

const CLASSES = {
  website: { name: "ᴡᴇʙsɪᴛᴇ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", price: "₦25,000", amount: "25000", channel: process.env.WEBSITE_CHANNEL_ID || "-1006095478093", about: "Learn how to build websites with your phone, put them online, create demo websites for businesses, find clients and sell websites for money." },
  video: { name: "ᴀɪ ᴠɪᴅᴇᴏ ᴄʀᴇᴀᴛɪᴏɴ", price: "₦10,000", amount: "10000", channel: process.env.VIDEO_CHANNEL_ID || "-1005739568340", about: "Learn how to create story videos that people watch, share and follow, with story ideas, scenes, characters, voice and captions." },
  graphics: { name: "ɢʀᴀᴘʜɪᴄ ᴅᴇsɪɢɴ", price: "₦10,000", amount: "10000", channel: process.env.GRAPHICS_CHANNEL_ID || "-1005974418806", about: "Learn how to design clean flyers, logos, banners and social media designs that businesses will pay for." },
  editing: { name: "ᴠɪᴅᴇᴏ ᴇᴅɪᴛɪɴɢ ᴀɴᴅ ᴄʟɪᴘᴘɪɴɢ", price: "₦10,000", amount: "10000", channel: process.env.EDITING_CHANNEL_ID || "-1005951440594", about: "Learn how to edit videos and cut short clips that keep people watching, with captions, cuts, sound and hooks." },
  bot: { name: "ᴛᴇʟᴇɢʀᴀᴍ ʙᴏᴛ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", price: "₦25,000", amount: "25000", channel: process.env.BOT_CHANNEL_ID || "-1005692277896", about: "Learn how to build Telegram bots that businesses and channel owners will pay for, with menus, buttons and payment flow." },
  bundle: { name: "ʙᴜɴᴅʟᴇ, ᴀʟʟ 𝟧 ᴄʟᴀssᴇs", price: "₦50,000", amount: "50000", channel: "", about: "Get all 5 classes: Website, AI Video, Graphic Design, Video Editing and Clipping, and Telegram Bot Development." }
};

const ICONS = {
  classes: "6267129592998270736", prices: "6267225207560214192",
  bundle: "6285289874366928559", support: "6282730730988508620",
  verify: "6267225207560214192", home: "6264777724741556322",
  channel: "6267129592998270736", another: "6267229004311303657"
};

function B(t, d, s, i) { const b = { text: t, callback_data: d, style: s }; if (ICONS[i]) b.icon_custom_emoji_id = ICONS[i]; return b; }
function BU(t, u, s, i) { const b = { text: t, url: u, style: s }; if (ICONS[i]) b.icon_custom_emoji_id = ICONS[i]; return b; }
function BC(t, c, s, i) { const b = { text: t, copy_text: { text: c }, style: s }; if (ICONS[i]) b.icon_custom_emoji_id = ICONS[i]; return b; }

async function tg(method, body) {
  try {
    const r = await fetch(API + "/" + method, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await r.json();
  } catch (e) { return { ok: false, description: e.message }; }
}

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function money(n) { return "₦" + Number(n).toLocaleString("en-NG"); }

async function show(chatId, msgId, text, buttons) {
  text = text + "\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";
  const body = { chat_id: chatId, text: text, parse_mode: "HTML", reply_markup: buttons };
  if (msgId) {
    body.message_id = msgId;
    const r = await tg("editMessageText", body);
    if (r.ok) return r;
  }
  return tg("sendMessage", body);
}

async function isJoined(userId) {
  for (const ch of FORCE) {
    const r = await tg("getChatMember", { chat_id: ch.username, user_id: userId });
    if (!r.ok) return false;
    const s = r.result && r.result.status;
    if (s === "left" || s === "kicked") return false;
  }
  return true;
}

async function readDB() {
  const r = await tg("getChat", { chat_id: DB_CHANNEL_ID });
  const pin = r.ok && r.result ? r.result.pinned_message : null;
  if (!pin || !pin.text || !pin.text.startsWith("ACADEMY_DB")) return null;
  try {
    const data = JSON.parse(pin.text.substring(11).trim());
    data.orders = data.orders || {}; data.users = data.users || {}; data.temp = data.temp || {};
    return { msgId: pin.message_id, data: data };
  } catch (e) { return null; }
}

async function writeDB(db) {
  const r = await tg("editMessageText", { chat_id: DB_CHANNEL_ID, message_id: db.msgId, text: "ACADEMY_DB\n" + JSON.stringify(db.data) });
  return r.ok;
}

async function getUser(chatId) {
  const db = await readDB();
  return db ? db.data.users[String(chatId)] || null : null;
}

const HOME = { inline_keyboard: [
  [B("ᴄʟᴀssᴇs", "classes", "success", "classes"), B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")],
  [B("ᴀᴄᴄᴏᴜɴᴛ", "myaccount", "primary", "verify"), B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
  [B("❤️ sᴜᴘᴘᴏʀᴛ", "supportacademy", "success", "support"), B("ʜᴇʟᴘ", "support", "danger", "support")]
]};

function homeText(name) {
  return "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n<blockquote>Learn Skills. Build Products. Get Clients.\n\nCreate your account once. Use it for every payment.</blockquote>\n\nChoose:";
}

async function forceJoin(chatId, msgId, name) {
  return show(chatId, msgId, "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n<blockquote>Join all channels below first, then press Verify.</blockquote>",
    { inline_keyboard: [
      [BU(FORCE[0].name, FORCE[0].url, "primary", "channel"), BU(FORCE[1].name, FORCE[1].url, "primary", "channel")],
      [BU(FORCE[2].name, FORCE[2].url, "primary", "channel"), BU(FORCE[3].name, FORCE[3].url, "primary", "channel")],
      [B("ᴠᴇʀɪꜰʏ", "verify", "success", "verify"), B("ʜᴇʟᴘ", "support", "danger", "support")]
    ]});
}

async function classesMenu(chatId, msgId) {
  return show(chatId, msgId, "ᴄʟᴀssᴇs\n\n<blockquote>Choose a class to see what you will learn and the price.</blockquote>",
    { inline_keyboard: [
      [B("ᴡᴇʙsɪᴛᴇ", "class:website", "success", "classes"), B("ᴀɪ ᴠɪᴅᴇᴏ", "class:video", "primary", "classes")],
      [B("ɢʀᴀᴘʜɪᴄs", "class:graphics", "primary", "classes"), B("ᴇᴅɪᴛɪɴɢ", "class:editing", "primary", "classes")],
      [B("ʙᴏᴛ ᴅᴇᴠ", "class:bot", "success", "classes"), B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")]
    ]});
}

async function pricesMenu(chatId, msgId) {
  return show(chatId, msgId, "ᴘʀɪᴄᴇs\n\n<blockquote>Website: ₦25,000 / month\nAI Video: ₦10,000 / month\nGraphic Design: ₦10,000 / month\nVideo Editing: ₦10,000 / month\nTelegram Bot: ₦25,000 / month\n\nBundle, all 5 classes: ₦50,000 / month</blockquote>",
    { inline_keyboard: [
      [B("ᴄʟᴀssᴇs", "classes", "success", "classes"), B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]
    ]});
}

async function classMenu(chatId, msgId, key) {
  const c = CLASSES[key];
  return show(chatId, msgId, c.name + "\n\n<blockquote>" + c.about + "\n\nPrivate class included.\nPrice: " + c.price + " / month</blockquote>",
    { inline_keyboard: [
      [B("ᴘᴀʏ ɴᴏᴡ", "pay:" + key, "success", "verify"), B("ᴄʟᴀssᴇs", "classes", "primary", "classes")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")]
    ]});
}

async function startCreate(chatId, msgId, intent) {
  const db = await readDB();
  if (!db) return show(chatId, msgId, "<blockquote>Account system is not ready. Please contact support.</blockquote>", HOME);
  db.data.temp[String(chatId)] = { step: "name", intent: intent, msgId: msgId };
  await writeDB(db);
  return show(chatId, msgId,
    "ᴄʀᴇᴀᴛᴇ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>This is the account you will use for every payment in the Academy. You will not need to create it again.\n\nStep 1 of 3\nSend your full name:</blockquote>",
    { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
}

async function askNext(chatId, temp) {
  if (temp.step === "email") {
    return show(chatId, temp.msgId, "ᴄʀᴇᴀᴛᴇ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>Name: " + esc(temp.name) + "\n\nStep 2 of 3\nSend your email address:</blockquote>",
      { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
  }
  if (temp.step === "phone") {
    return show(chatId, temp.msgId, "ᴄʀᴇᴀᴛᴇ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>Name: " + esc(temp.name) + "\nEmail: " + esc(temp.email) + "\n\nStep 3 of 3\nSend your phone number:</blockquote>",
      { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
  }
  if (temp.step === "confirm") {
    return show(chatId, temp.msgId, "ᴄᴏɴꜰɪʀᴍ ᴅᴇᴛᴀɪʟs\n\n<blockquote>Name: " + esc(temp.name) + "\nEmail: " + esc(temp.email) + "\nPhone: " + esc(temp.phone) + "\n\nPlease check your details carefully. Your account will be created with these details.</blockquote>",
      { inline_keyboard: [
        [B("ᴄʀᴇᴀᴛᴇ", "create", "success", "verify"), B("ʀᴇsᴛᴀʀᴛ", "restartcreate", "primary", "another")],
        [B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]
      ]});
  }
}

async function createAccount(chatId, temp) {
  const parts = temp.name.trim().split(/\s+/);
  const r = await fetch("https://api.pocketfi.ng/api/v1/virtual-accounts/create", {
    method: "POST",
    headers: { "Authorization": "Bearer " + POCKETFI_PUBLIC, "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ first_name: parts[0], last_name: parts.slice(1).join(" ") || "Student", phone: temp.phone, email: temp.email, businessId: POCKETFI_BUSINESS_ID, bank: "kuda" })
  });
  const data = await r.json().catch(function () { return {}; });
  const bank = data.banks && data.banks[0] ? data.banks[0] : null;
  if (!bank || !bank.accountNumber) {
    await tg("sendMessage", { chat_id: ADMIN_ID, text: "PocketFi VA error\n" + JSON.stringify(data).slice(0, 1000) });
    return null;
  }
  const user = { chatId: chatId, name: temp.name, email: temp.email, phone: temp.phone, account: String(bank.accountNumber), bankName: bank.bankName || "Kuda", accountName: bank.accountName || temp.name };
  const db = await readDB();
  if (!db) return null;
  db.data.users[String(chatId)] = user;
  delete db.data.temp[String(chatId)];
  await writeDB(db);
  return user;
}

async function showTransfer(chatId, msgId, user, key, amount) {
  const db = await readDB();
  if (!db) return show(chatId, msgId, "<blockquote>Payment system is not ready. Please contact support.</blockquote>", HOME);
  db.data.orders[user.account] = { chatId: chatId, key: key, amount: String(amount), account: user.account, name: user.name, email: user.email, phone: user.phone, time: Date.now() };
  await writeDB(db);
  const title = key === "support" ? "sᴜᴘᴘᴏʀᴛ ᴀᴄᴀᴅᴇᴍʏ" : CLASSES[key].name;
  return show(chatId, msgId,
    "ᴛʀᴀɴsꜰᴇʀ\n\n<blockquote>" + title + "\nAmount: " + money(amount) + "\n\nBank: " + esc(user.bankName) + "\nAccount Name: " + esc(user.accountName) + "\n\nTap the account number to copy:</blockquote>\n<code>" + user.account + "</code>\n\n<blockquote>Transfer the exact amount to your account above.\nThis is your permanent Academy account.\nAfter payment, please wait here. Your confirmation will come automatically.\nYou do not need to send proof.</blockquote>",
    { inline_keyboard: [
      [BC("ᴄᴏᴘʏ", user.account, "primary", "another"), B("ᴀᴄᴄᴏᴜɴᴛ", "myaccount", "success", "verify")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]
    ]});
}

async function payClass(chatId, msgId, key) {
  const user = await getUser(chatId);
  if (!user) {
    return show(chatId, msgId,
      "ʜᴏᴡ ᴛᴏ ᴘᴀʏ\n\n<blockquote>Class: " + CLASSES[key].name + "\nAmount: " + CLASSES[key].price + "\n\nFirst, create your Academy account once.\nYou will use that account to pay for this class and every other payment.\n\nAfter creating it, transfer the exact amount. The bot will confirm your payment and send your private class link.</blockquote>",
      { inline_keyboard: [
        [B("ᴄʀᴇᴀᴛᴇ", "startcreate:" + key, "success", "verify"), B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home")],
        [B("ᴄʟᴀssᴇs", "classes", "primary", "classes"), B("ʜᴇʟᴘ", "support", "primary", "support")]
      ]});
  }
  return showTransfer(chatId, msgId, user, key, CLASSES[key].amount);
}

async function supportAcademy(chatId, msgId) {
  const user = await getUser(chatId);
  if (!user) {
    return show(chatId, msgId,
      "sᴜᴘᴘᴏʀᴛ ᴀᴄᴀᴅᴇᴍʏ\n\n<blockquote>This is not a class payment.\nIt is support to help the Academy grow.\n\nFirst, create your Academy account once, then enter any amount you would like to support with.</blockquote>",
      { inline_keyboard: [
        [B("ᴄʀᴇᴀᴛᴇ", "startcreate:support", "success", "verify"), B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home")],
        [B("ʜᴏᴍᴇ", "home", "primary", "home"), B("ᴄʟᴀssᴇs", "classes", "primary", "classes")]
      ]});
  }
  const db = await readDB();
  db.data.temp[String(chatId)] = { step: "supportamount", intent: "support", msgId: msgId };
  await writeDB(db);
  return show(chatId, msgId,
    "sᴜᴘᴘᴏʀᴛ ᴀᴄᴀᴅᴇᴍʏ\n\n<blockquote>This is not a class payment.\nIt is support to help the Academy grow.\n\nSend the amount you would like to support with, for example: 5000</blockquote>",
    { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴏᴍᴇ", "home", "primary", "home")]] });
}

async function myAccount(chatId, msgId) {
  const user = await getUser(chatId);
  if (!user) {
    return show(chatId, msgId, "ᴍʏ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>You have not created an account yet.\nCreate it once and use it for every payment.</blockquote>",
      { inline_keyboard: [
        [B("ᴄʀᴇᴀᴛᴇ", "startcreate:home", "success", "verify"), B("ʜᴏᴍᴇ", "home", "danger", "home")],
        [B("ᴄʟᴀssᴇs", "classes", "primary", "classes"), B("ʜᴇʟᴘ", "support", "primary", "support")]
      ]});
  }
  return show(chatId, msgId,
    "ᴍʏ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>Name: " + esc(user.name) + "\nEmail: " + esc(user.email) + "\nPhone: " + esc(user.phone) + "\n\nBank: " + esc(user.bankName) + "\nAccount Name: " + esc(user.accountName) + "\n\nTap the account number to copy:</blockquote>\n<code>" + user.account + "</code>\n\n<blockquote>This is the account you will use for class payments and Support Academy.</blockquote>",
    { inline_keyboard: [
      [BC("ᴄᴏᴘʏ", user.account, "primary", "another"), B("ᴄʟᴀssᴇs", "classes", "success", "classes")],
      [B("❤️ sᴜᴘᴘᴏʀᴛ", "supportacademy", "success", "support"), B("ʜᴏᴍᴇ", "home", "danger", "home")]
    ]});
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(200).send("Academy Bot running");
  const u = req.body || {};
  try {
    if (u.message) {
      const m = u.message;
      const chatId = m.chat.id;
      const userId = m.from.id;
      const name = (m.from && m.from.first_name) || "friend";
      const raw = (m.text || "").trim();
      const premium = (m.entities || []).filter(function (e) { return e.type === "custom_emoji"; });

      if (raw === "/dbsetup" && userId === ADMIN_ID) {
        const sent = await tg("sendMessage", { chat_id: DB_CHANNEL_ID, text: "ACADEMY_DB\n" + JSON.stringify({ orders: {}, users: {}, temp: {} }) });
        if (sent.ok) {
          await tg("pinChatMessage", { chat_id: DB_CHANNEL_ID, message_id: sent.result.message_id, disable_notification: true });
          await tg("sendMessage", { chat_id: chatId, text: "DB ready. Do not unpin or delete ACADEMY_DB message." });
        } else await tg("sendMessage", { chat_id: chatId, text: "DB setup failed: " + sent.description });
      } else if (raw === "/check" && userId === ADMIN_ID) {
        let out = "Check:\n";
        for (const k of ["website", "video", "graphics", "editing", "bot"]) {
          const t = await tg("createChatInviteLink", { chat_id: CLASSES[k].channel, member_limit: 1, expire_date: Math.floor(Date.now() / 1000) + 3600 });
          out += k + ": " + (t.ok ? "WORKING" : t.description) + "\n";
        }
        const db = await readDB();
        out += "db: " + (db ? "WORKING" : "NOT SETUP") + "\n";
        out += "pocketfi public: " + (POCKETFI_PUBLIC ? "added ..." + POCKETFI_PUBLIC.slice(-4) : "EMPTY") + "\n";
        out += "pocketfi business: " + (POCKETFI_BUSINESS_ID || "EMPTY");
        await tg("sendMessage", { chat_id: chatId, text: out });
      } else if (m.forward_from_chat && userId === ADMIN_ID) {
        await tg("sendMessage", { chat_id: chatId, text: "Channel ID:\n" + m.forward_from_chat.id });
      } else if (premium.length) {
        await tg("sendMessage", { chat_id: chatId, text: "Premium Icon ID:\n" + premium.map(function (e) { return e.custom_emoji_id; }).join("\n") });
      } else {
        const db = await readDB();
        const temp = db ? db.data.temp[String(chatId)] : null;
        if (temp && temp.step && raw && !raw.startsWith("/")) {
          await tg("deleteMessage", { chat_id: chatId, message_id: m.message_id });
          if (temp.step === "name") {
            if (raw.split(/\s+/).length < 2) {
              await show(chatId, temp.msgId, "<blockquote>Please send your full name, first name and last name:</blockquote>",
                { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
            } else {
              temp.name = raw; temp.step = "email";
              db.data.temp[String(chatId)] = temp; await writeDB(db);
              await askNext(chatId, temp);
            }
          } else if (temp.step === "email") {
            if (!raw.includes("@") || !raw.includes(".")) {
              await show(chatId, temp.msgId, "<blockquote>That email is not correct. Please send your email again:</blockquote>",
                { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
            } else {
              temp.email = raw.toLowerCase(); temp.step = "phone";
              db.data.temp[String(chatId)] = temp; await writeDB(db);
              await askNext(chatId, temp);
            }
          } else if (temp.step === "phone") {
            if (raw.replace(/\D/g, "").length < 10) {
              await show(chatId, temp.msgId, "<blockquote>That phone number is not correct. Please send your phone number again:</blockquote>",
                { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴇʟᴘ", "support", "primary", "support")]] });
            } else {
              temp.phone = raw; temp.step = "confirm";
              db.data.temp[String(chatId)] = temp; await writeDB(db);
              await askNext(chatId, temp);
            }
          } else if (temp.step === "supportamount") {
            const amount = raw.replace(/[^0-9]/g, "");
            if (!amount || Number(amount) < 100) {
              await show(chatId, temp.msgId, "<blockquote>Please send a correct amount, minimum 100. Example: 5000</blockquote>",
                { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("ʜᴏᴍᴇ", "home", "primary", "home")]] });
            } else {
              const user = db.data.users[String(chatId)];
              delete db.data.temp[String(chatId)]; await writeDB(db);
              await showTransfer(chatId, temp.msgId, user, "support", amount);
            }
          }
        } else if (!(await isJoined(userId))) {
          await forceJoin(chatId, null, name);
        } else {
          await show(chatId, null, homeText(name), HOME);
        }
      }
    }

    if (u.callback_query) {
      const q = u.callback_query;
      const chatId = q.message.chat.id;
      const msgId = q.message.message_id;
      const userId = q.from.id;
      const name = (q.from && q.from.first_name) || "friend";
      const data = q.data;
      await tg("answerCallbackQuery", { callback_query_id: q.id });

      if (data === "support") {
        await show(chatId, msgId, "<blockquote>Contact support below.</blockquote>",
          { inline_keyboard: [[BU("sᴜᴘᴘᴏʀᴛ", "https://t.me/anointedhubbot?start=_tgr_af17IfAxOTk0", "success", "support"), B("ʜᴏᴍᴇ", "home", "danger", "home")]] });
      } else if (data === "verify") {
        if (await isJoined(userId)) await show(chatId, msgId, homeText(name), HOME);
        else await forceJoin(chatId, msgId, name);
      } else if (!(await isJoined(userId))) {
        await forceJoin(chatId, msgId, name);
      } else if (data === "home") {
        const db = await readDB();
        if (db) { delete db.data.temp[String(chatId)]; await writeDB(db); }
        await show(chatId, msgId, homeText(name), HOME);
      } else if (data === "classes") await classesMenu(chatId, msgId);
      else if (data === "prices") await pricesMenu(chatId, msgId);
      else if (data === "myaccount") await myAccount(chatId, msgId);
      else if (data === "supportacademy") await supportAcademy(chatId, msgId);
      else if (data.startsWith("class:")) await classMenu(chatId, msgId, data.split(":")[1]);
      else if (data.startsWith("pay:")) await payClass(chatId, msgId, data.split(":")[1]);
      else if (data.startsWith("startcreate:")) await startCreate(chatId, msgId, data.split(":")[1]);
      else if (data === "restartcreate") {
        const db = await readDB();
        const intent = db && db.data.temp[String(chatId)] ? db.data.temp[String(chatId)].intent : "home";
        await startCreate(chatId, msgId, intent);
      } else if (data === "create") {
        const db = await readDB();
        const temp = db ? db.data.temp[String(chatId)] : null;
        if (!temp || temp.step !== "confirm") {
          await startCreate(chatId, msgId, "home");
        } else {
          await show(chatId, msgId, "ᴄʀᴇᴀᴛɪɴɢ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>Creating your permanent Academy account, please wait...</blockquote>",
            { inline_keyboard: [[B("ᴡᴀɪᴛ", "home", "primary", "another"), B("ʜᴇʟᴘ", "support", "danger", "support")]] });
          const intent = temp.intent;
          const user = await createAccount(chatId, temp);
          if (!user) {
            await show(chatId, msgId, "<blockquote>We could not create your account now. Please try again or contact support.</blockquote>",
              { inline_keyboard: [
                [B("ʀᴇᴛʀʏ", "startcreate:" + intent, "success", "verify"), B("ʜᴇʟᴘ", "support", "danger", "support")],
                [B("ʜᴏᴍᴇ", "home", "primary", "home"), B("ᴄʟᴀssᴇs", "classes", "primary", "classes")]
              ]});
          } else if (intent === "support") {
            await supportAcademy(chatId, msgId);
          } else if (CLASSES[intent]) {
            await showTransfer(chatId, msgId, user, intent, CLASSES[intent].amount);
          } else {
            await myAccount(chatId, msgId);
          }
        }
      }
    }
  } catch (e) { console.error(e); }
  return res.status(200).json({ ok: true });
}
