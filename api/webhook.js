const TOKEN = process.env.BOT_TOKEN;
const API = "https://api.telegram.org/bot" + TOKEN;
const ADMIN_ID = 6477524671;
const DB_CHANNEL_ID = process.env.DB_CHANNEL_ID || "-1005842632395";
const POCKETFI_SECRET = (process.env.POCKETFI_SECRET_KEY || "").trim();
const POCKETFI_BUSINESS_ID = (process.env.POCKETFI_BUSINESS_ID || "").trim();
export const maxDuration = 60;

const FORCE = [
  { name: "ᴊᴏɪɴ 𝟣", username: "@anointedhubbots", url: "https://t.me/anointedhubbots" },
  { name: "ᴊᴏɪɴ 𝟤", username: "@anointedhubacademy", url: "https://t.me/anointedhubacademy" },
  { name: "ᴊᴏɪɴ 𝟥", username: "@PremiumNestNG", url: "https://t.me/PremiumNestNG" },
  { name: "ᴊᴏɪɴ 𝟦", username: "@homeofsocialbackup", url: "https://t.me/homeofsocialbackup" }
];

const CLASSES = {
  website: { name: "ᴡᴇʙsɪᴛᴇ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", price: "₦25,000", amount: "25000", channel: process.env.WEBSITE_CHANNEL_ID || "", about: "Learn how to build websites with your phone, put them online, create demo websites for businesses, find clients and sell websites for money." },
  video: { name: "ᴀɪ ᴠɪᴅᴇᴏ ᴄʀᴇᴀᴛɪᴏɴ", price: "₦10,000", amount: "10000", channel: process.env.VIDEO_CHANNEL_ID || "", about: "Learn how to create story videos that people watch, share and follow, with story ideas, scenes, characters, voice and captions." },
  graphics: { name: "ɢʀᴀᴘʜɪᴄ ᴅᴇsɪɢɴ", price: "₦10,000", amount: "10000", channel: process.env.GRAPHICS_CHANNEL_ID || "", about: "Learn how to design clean flyers, logos, banners and social media designs that businesses will pay for." },
  editing: { name: "ᴠɪᴅᴇᴏ ᴇᴅɪᴛɪɴɢ ᴀɴᴅ ᴄʟɪᴘᴘɪɴɢ", price: "₦10,000", amount: "10000", channel: process.env.EDITING_CHANNEL_ID || "", about: "Learn how to edit videos and cut short clips that keep people watching, with captions, cuts, sound and hooks." },
  bot: { name: "ᴛᴇʟᴇɢʀᴀᴍ ʙᴏᴛ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ", price: "₦25,000", amount: "25000", channel: process.env.BOT_CHANNEL_ID || "", about: "Learn how to build Telegram bots that businesses and channel owners will pay for, with menus, buttons and payment flow." },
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

const userState = new Map();
const userOrder = new Map();
const userDetails = new Map();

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

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function show(chatId, msgId, text, buttons) {
  text = text + "\n\n━━━━━━━━━━━━━━━━━━━━";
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
    const jsonText = pin.text.substring(11).trim();
    return { msgId: pin.message_id, data: JSON.parse(jsonText) };
  } catch (e) { return null; }
}

async function saveOrder(order) {
  const db = await readDB();
  if (!db) return false;
  db.data.orders = db.data.orders || {};
  db.data.orders[order.account] = order;
  const r = await tg("editMessageText", {
    chat_id: DB_CHANNEL_ID,
    message_id: db.msgId,
    text: "ACADEMY_DB\n" + JSON.stringify(db.data)
  });
  return r.ok;
}

async function forceJoin(chatId, msgId, name) {
  return show(chatId, msgId,
    "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n<blockquote>Join all channels below first, then press Verify.</blockquote>",
    { inline_keyboard: [
      [BU(FORCE[0].name, FORCE[0].url, "primary", "channel"), BU(FORCE[1].name, FORCE[1].url, "primary", "channel")],
      [BU(FORCE[2].name, FORCE[2].url, "primary", "channel"), BU(FORCE[3].name, FORCE[3].url, "primary", "channel")],
      [B("ᴠᴇʀɪꜰʏ", "verify", "success", "verify"), B("sᴜᴘᴘᴏʀᴛ", "support", "danger", "support")]
    ]});
}

const HOME = { inline_keyboard: [
  [B("ᴄʟᴀssᴇs", "classes", "success", "classes"), B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")],
  [B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
]};

function homeText(name) {
  return "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n<blockquote>Learn Skills. Build Products. Get Clients.\n\nPay monthly. Private class after payment.</blockquote>\n\nChoose:";
}

async function classesMenu(chatId, msgId) {
  return show(chatId, msgId, "ᴄʟᴀssᴇs\n\n<blockquote>Choose a class to see what you will learn and price.</blockquote>",
    { inline_keyboard: [
      [B("ᴡᴇʙsɪᴛᴇ", "class:website", "success", "classes"), B("ᴀɪ ᴠɪᴅᴇᴏ", "class:video", "primary", "classes")],
      [B("ɢʀᴀᴘʜɪᴄs", "class:graphics", "primary", "classes"), B("ᴇᴅɪᴛɪɴɢ", "class:editing", "primary", "classes")],
      [B("ʙᴏᴛ ᴅᴇᴠ", "class:bot", "success", "classes"), B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")]
    ]});
}

async function pricesMenu(chatId, msgId) {
  return show(chatId, msgId, "ᴘʀɪᴄᴇs\n\n<blockquote>Website: ₦25,000 / month\nAI Video: ₦10,000 / month\nGraphic Design: ₦10,000 / month\nVideo Editing: ₦10,000 / month\nTelegram Bot: ₦25,000 / month\n\nBundle all 5: ₦50,000 / month</blockquote>",
    { inline_keyboard: [
      [B("ᴄʟᴀssᴇs", "classes", "success", "classes"), B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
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

async function guideMenu(chatId, msgId, key) {
  const c = CLASSES[key];
  return show(chatId, msgId,
    "ʜᴏᴡ ᴛᴏ ᴘᴀʏ\n\n<blockquote>Class: " + c.name + "\nAmount: " + c.price + "\n\nStep 1: Send your full name, email and phone\nStep 2: Bot creates your personal virtual account\nStep 3: Transfer exact amount to that account\nStep 4: Bot confirms payment automatically\nStep 5: Bot sends your private class link here\n\nNo need to send proof.</blockquote>",
    { inline_keyboard: [
      [B("ᴄᴏɴᴛɪɴᴜᴇ", "details:" + key, "success", "verify"), B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home")],
      [B("ᴄʟᴀssᴇs", "classes", "primary", "classes"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
    ]});
}

async function detailsMenu(chatId, msgId, key) {
  userOrder.set(chatId, key);
  userState.set(chatId, "details");
  return show(chatId, msgId,
    "sᴛᴇᴘ 𝟣: ʏᴏᴜʀ ᴅᴇᴛᴀɪʟs\n\n<blockquote>Send in one message like this:\n\nFull Name | email@gmail.com | 08012345678\n\nUse your real full name.\nUse email you can open.\nUse phone number that is active.\nCheck spelling before sending.</blockquote>",
    { inline_keyboard: [
      [B("ʙᴀᴄᴋ", "pay:" + key, "primary", "another"), B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home")],
      [B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support"), B("ᴄʟᴀssᴇs", "classes", "success", "classes")]
    ]});
}

async function confirmMenu(chatId, msgId) {
  const key = userOrder.get(chatId) || "bundle";
  const d = userDetails.get(chatId);
  if (!d) return detailsMenu(chatId, msgId, key);
  return show(chatId, msgId,
    "ᴄᴏɴꜰɪʀᴍ ᴅᴇᴛᴀɪʟs\n\n<blockquote>Name: " + esc(d.name) + "\nEmail: " + esc(d.email) + "\nPhone: " + esc(d.phone) + "\n\nClass: " + CLASSES[key].name + "\nAmount: " + CLASSES[key].price + "\n\nCheck everything well before you continue.</blockquote>",
    { inline_keyboard: [
      [B("ᴄʀᴇᴀᴛᴇ ᴀᴄᴄᴏᴜɴᴛ", "create", "success", "verify"), B("ᴇᴅɪᴛ", "details:" + key, "primary", "another")],
      [B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
    ]});
}

async function createVirtualAccount(chatId, key, d) {
  const parts = d.name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts.slice(1).join(" ") || "Student";

  const payload = {
    first_name: first,
    last_name: last,
    phone: d.phone,
    email: d.email,
    amount: CLASSES[key].amount,
    type: "dynamic",
    businessId: POCKETFI_BUSINESS_ID,
    business_id: POCKETFI_BUSINESS_ID,
    bank: "kuda"
  };

  const authTries = [
    { "Authorization": "Bearer " + POCKETFI_SECRET },
    { "Authorization": POCKETFI_SECRET },
    { "x-api-key": POCKETFI_SECRET },
    { "api-key": POCKETFI_SECRET },
    { "secret-key": POCKETFI_SECRET }
  ];

  let data = {};
  let bank = null;

  for (const auth of authTries) {
    const r = await fetch("https://api.pocketfi.ng/api/v1/virtual-accounts/create", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, auth),
      body: JSON.stringify(payload)
    });
    data = await r.json().catch(function () { return {}; });
    bank = data.banks && data.banks[0] ? data.banks[0] : null;
    if (bank && bank.accountNumber) break;
    const msg = String(data.message || data.error || "");
    if (!msg.toLowerCase().includes("unauthorized")) break;
  }

  if (!bank || !bank.accountNumber) {
    await tg("sendMessage", {
      chat_id: ADMIN_ID,
      text: "PocketFi VA error\n" + JSON.stringify(data).slice(0, 1000)
    });
    return null;
  }

  const order = {
    chatId: chatId, key: key, amount: CLASSES[key].amount,
    account: String(bank.accountNumber), name: d.name,
    email: d.email, phone: d.phone, time: Date.now()
  };

  const saved = await saveOrder(order);
  if (!saved) {
    await tg("sendMessage", {
      chat_id: ADMIN_ID,
      text: "ACADEMY DB not found. Send /dbsetup to bot."
    });
    return null;
  }

  return bank;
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
        const sent = await tg("sendMessage", {
          chat_id: DB_CHANNEL_ID,
          text: "ACADEMY_DB\n" + JSON.stringify({ orders: {} })
        });
        if (sent.ok) {
          await tg("pinChatMessage", { chat_id: DB_CHANNEL_ID, message_id: sent.result.message_id, disable_notification: true });
          await tg("sendMessage", { chat_id: chatId, text: "DB ready. Do not unpin or delete ACADEMY_DB message." });
        } else {
          await tg("sendMessage", { chat_id: chatId, text: "DB setup failed: " + sent.description });
        }
      } else if (raw === "/check" && userId === ADMIN_ID) {
        let out = "Channel ID check:\n";
        for (const k of ["website", "video", "graphics", "editing", "bot"]) {
          const id = CLASSES[k].channel;
          out += k + ": " + (id ? "added ..." + String(id).slice(-4) : "EMPTY") + "\n";
          if (id) {
            const t = await tg("createChatInviteLink", { chat_id: id, member_limit: 1, expire_date: Math.floor(Date.now() / 1000) + 3600 });
            out += "  invite: " + (t.ok ? "WORKING" : t.description) + "\n";
          }
        }
        const db = await readDB();
        out += "db: " + (db ? "WORKING" : "NOT SETUP, send /dbsetup") + "\n";
        out += "pocketfi secret: " + (POCKETFI_SECRET ? "added ..." + POCKETFI_SECRET.slice(-4) : "EMPTY") + "\n";
        out += "pocketfi business: " + (POCKETFI_BUSINESS_ID || "EMPTY");
        await tg("sendMessage", { chat_id: chatId, text: out });
      } else if (m.forward_from_chat && userId === ADMIN_ID) {
        await tg("sendMessage", { chat_id: chatId, text: "Channel: " + (m.forward_from_chat.title || "") + "\nChannel ID:\n" + m.forward_from_chat.id });
      } else if (premium.length) {
        await tg("sendMessage", { chat_id: chatId, text: "Premium Icon ID:\n" + premium.map(function (e) { return e.custom_emoji_id; }).join("\n") });
      } else if (userState.get(chatId) === "details") {
        const p = raw.split("|").map(function (s) { return s.trim(); });
        if (p.length < 3 || !p[1].includes("@") || p[2].replace(/\D/g, "").length < 10) {
          await show(chatId, null,
            "<blockquote>Details not correct. Send like this:\n\nFull Name | email@gmail.com | 08012345678</blockquote>",
            { inline_keyboard: [[B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]] });
        } else {
          userState.set(chatId, "");
          userDetails.set(chatId, { name: p[0], email: p[1], phone: p[2] });
          await confirmMenu(chatId, null);
        }
      } else if (!(await isJoined(userId))) {
        await forceJoin(chatId, null, name);
      } else {
        userState.set(chatId, "");
        await show(chatId, null, homeText(name), HOME);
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
        await show(chatId, msgId, "<blockquote>Contact support below. Tell support the class you want or payment you made.</blockquote>",
          { inline_keyboard: [[BU("ᴏᴘᴇɴ sᴜᴘᴘᴏʀᴛ", "https://t.me/anointedhubbot?start=_tgr_af17IfAxOTk0", "success", "support"), B("ʜᴏᴍᴇ", "home", "danger", "home")]] });
      } else if (data === "verify") {
        if (await isJoined(userId)) await show(chatId, msgId, homeText(name), HOME);
        else {
          await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Join all channels first.", show_alert: true });
          await forceJoin(chatId, msgId, name);
        }
      } else if (!(await isJoined(userId))) {
        await forceJoin(chatId, msgId, name);
      } else if (data === "home") {
        userState.set(chatId, "");
        await show(chatId, msgId, homeText(name), HOME);
      } else if (data === "classes") {
        await classesMenu(chatId, msgId);
      } else if (data === "prices") {
        await pricesMenu(chatId, msgId);
      } else if (data.startsWith("class:")) {
        await classMenu(chatId, msgId, data.split(":")[1]);
      } else if (data.startsWith("pay:")) {
        const key = data.split(":")[1];
        userOrder.set(chatId, key);
        await guideMenu(chatId, msgId, key);
      } else if (data.startsWith("details:")) {
        await detailsMenu(chatId, msgId, data.split(":")[1]);
      } else if (data === "create") {
        const key = userOrder.get(chatId) || "bundle";
        const d = userDetails.get(chatId);
        if (!d) {
          await detailsMenu(chatId, msgId, key);
        } else {
          await show(chatId, msgId,
            "sᴛᴇᴘ 𝟤: ᴄʀᴇᴀᴛɪɴɢ ᴀᴄᴄᴏᴜɴᴛ\n\n<blockquote>Creating your virtual account, please wait...</blockquote>",
            { inline_keyboard: [[B("ᴘʟᴇᴀsᴇ ᴡᴀɪᴛ", "home", "primary", "another"), B("sᴜᴘᴘᴏʀᴛ", "support", "danger", "support")]] });
          const bank = await createVirtualAccount(chatId, key, d);
          if (!bank) {
            await show(chatId, null,
              "<blockquote>Could not create account now. Check your details and try again, or contact support.</blockquote>",
              { inline_keyboard: [
                [B("ᴛʀʏ ᴀɢᴀɪɴ", "details:" + key, "success", "verify"), B("sᴜᴘᴘᴏʀᴛ", "support", "danger", "support")],
                [B("ʜᴏᴍᴇ", "home", "primary", "home"), B("ᴄʟᴀssᴇs", "classes", "primary", "classes")]
              ]});
          } else {
            await show(chatId, null,
              "sᴛᴇᴘ 𝟥: ᴛʀᴀɴsꜰᴇʀ\n\n<blockquote>Class: " + CLASSES[key].name + "\nAmount: " + CLASSES[key].price + "\n\nBank: " + esc(bank.bankName || "Kuda") + "\nAccount Name: " + esc(bank.accountName || d.name) + "\n\nTap account number to copy:</blockquote>\n<code>" + bank.accountNumber + "</code>\n\n<blockquote>Transfer exact amount only.\nDo not transfer twice.\nAfter payment, wait here. Your private class link will come automatically.\nNo need to send proof.</blockquote>",
              { inline_keyboard: [
                [BC("ᴄᴏᴘʏ", String(bank.accountNumber), "primary", "another"), B("ᴄʟᴀssᴇs", "classes", "success", "classes")],
                [B("ʜᴏᴍᴇ", "home", "danger", "home"), B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
              ]});
          }
        }
      }
    }
  } catch (e) { console.error(e); }
  return res.status(200).json({ ok: true });
}
