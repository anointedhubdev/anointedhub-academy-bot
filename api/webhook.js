const TOKEN = process.env.BOT_TOKEN;
const API = "https://api.telegram.org/bot" + TOKEN;
const ADMIN_ID = 6477524671;
const ACCOUNT_NUMBER = "6495685019";
const BANK_NAME = "O" + "Pay";
const DB_CHANNEL_ID = process.env.DB_CHANNEL_ID || process.env.DATABASE_CHANNEL_ID || "";
export const maxDuration = 60;

const FORCE = [
  { name: "ᴊᴏɪɴ 𝟣", username: "@anointedhubbots", url: "https://t.me/anointedhubbots" },
  { name: "ᴊᴏɪɴ 𝟤", username: "@anointedhubacademy", url: "https://t.me/anointedhubacademy" },
  { name: "ᴊᴏɪɴ 𝟥", username: "@PremiumNestNG", url: "https://t.me/PremiumNestNG" },
  { name: "ᴊᴏɪɴ 𝟦", username: "@homeofsocialbackup", url: "https://t.me/homeofsocialbackup" }
];

const CLASSES = {
  website: {
    name: "ᴡᴇʙsɪᴛᴇ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ",
    price: "₦25,000",
    channel: process.env.WEBSITE_CHANNEL_ID || process.env.WEBSITE_ID || process.env.CHANNEL_WEBSITE || "",
    about: "Learn how to build websites with your phone, put them online, create demo websites for businesses, find clients and sell websites for money. You will learn how to talk to business owners, present your work and close deals."
  },
  video: {
    name: "ᴀɪ ᴠɪᴅᴇᴏ ᴄʀᴇᴀᴛɪᴏɴ",
    price: "₦10,000",
    channel: process.env.VIDEO_CHANNEL_ID || process.env.AI_VIDEO_CHANNEL_ID || process.env.VIDEO_ID || "",
    about: "Learn how to create story videos that people watch, share and follow. You will learn story ideas, scenes, characters, voice, captions and how to post videos that can grow your page and bring clients."
  },
  graphics: {
    name: "ɢʀᴀᴘʜɪᴄ ᴅᴇsɪɢɴ",
    price: "₦10,000",
    channel: process.env.GRAPHICS_CHANNEL_ID || process.env.GRAPHIC_CHANNEL_ID || process.env.GRAPHICS_ID || "",
    about: "Learn how to design clean flyers, logos, banners and social media designs that businesses will pay for. You will learn colours, fonts, layout and how to make designs that look professional."
  },
  editing: {
    name: "ᴠɪᴅᴇᴏ ᴇᴅɪᴛɪɴɢ ᴀɴᴅ ᴄʟɪᴘᴘɪɴɢ",
    price: "₦10,000",
    channel: process.env.EDITING_CHANNEL_ID || process.env.CLIPPING_CHANNEL_ID || process.env.EDITING_ID || "",
    about: "Learn how to edit videos and cut short clips that keep people watching. You will learn captions, cuts, sound, hooks and how to turn long videos into clips for social media."
  },
  bot: {
    name: "ᴛᴇʟᴇɢʀᴀᴍ ʙᴏᴛ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ",
    price: "₦25,000",
    channel: process.env.BOT_CHANNEL_ID || process.env.TELEGRAM_BOT_CHANNEL_ID || process.env.BOT_ID || "",
    about: "Learn how to build Telegram bots that businesses and channel owners will pay for. You will learn menus, buttons, payment flow, support bots, store bots and how to sell your bot service."
  },
  bundle: {
    name: "ʙᴜɴᴅʟᴇ, ᴀʟʟ 𝟧 ᴄʟᴀssᴇs",
    price: "₦50,000",
    channel: "",
    about: "Get all 5 classes in one bundle: Website Development, AI Video Creation, Graphic Design, Video Editing and Clipping, and Telegram Bot Development. Best value if you want to learn everything and offer many services."
  }
};

const ICONS = {
  classes: "6267129592998270736",
  prices: "6267225207560214192",
  bundle: "6285289874366928559",
  support: "6282730730988508620",
  verify: "6267225207560214192",
  home: "6264777724741556322",
  channel: "6267129592998270736",
  another: "6267229004311303657",
  reject: "6285289874366928559"
};

function B(text, data, style, icon) {
  const b = { text: text, callback_data: data, style: style };
  if (ICONS[icon]) b.icon_custom_emoji_id = ICONS[icon];
  return b;
}
function BU(text, url, style, icon) {
  const b = { text: text, url: url, style: style };
  if (ICONS[icon]) b.icon_custom_emoji_id = ICONS[icon];
  return b;
}
function BCOPY(text, copyText, style, icon) {
  const b = { text: text, copy_text: { text: copyText }, style: style };
  if (ICONS[icon]) b.icon_custom_emoji_id = ICONS[icon];
  return b;
}

const userState = new Map();
const userOrder = new Map();

async function tg(method, body) {
  try {
    const r = await fetch(API + "/" + method, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await r.json();
  } catch (e) {
    return { ok: false, description: e.message };
  }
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

async function forceJoin(chatId, msgId, name) {
  return show(chatId, msgId,
    "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n" +
    "<blockquote>Join all the channels below first, then press Verify to continue.</blockquote>",
    { inline_keyboard: [
      [BU(FORCE[0].name, FORCE[0].url, "primary", "channel"),
       BU(FORCE[1].name, FORCE[1].url, "primary", "channel")],
      [BU(FORCE[2].name, FORCE[2].url, "primary", "channel"),
       BU(FORCE[3].name, FORCE[3].url, "primary", "channel")],
      [B("ᴠᴇʀɪꜰʏ", "verify", "success", "verify"),
       B("sᴜᴘᴘᴏʀᴛ", "support", "danger", "support")]
    ]});
}

const HOME = {
  inline_keyboard: [
    [B("ᴄʟᴀssᴇs", "classes", "success", "classes"),
     B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")],
    [B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle"),
     B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
  ]
};

function homeText(name) {
  return "ᴀɴᴏɪɴᴛᴇᴅʜᴜʙ ᴀᴄᴀᴅᴇᴍʏ\n\nHello <b>" + esc(name) + "</b>, welcome.\n\n" +
    "<blockquote>Learn Skills. Build Products. Get Clients.\n\nPay monthly. Private class and student group after approval.</blockquote>\n\n" +
    "Choose what you want to do:";
}

async function classesMenu(chatId, msgId) {
  return show(chatId, msgId,
    "ᴄʟᴀssᴇs\n\n<blockquote>Choose a class below to see what you will learn and the price before you pay.</blockquote>",
    { inline_keyboard: [
      [B("ᴡᴇʙsɪᴛᴇ", "class:website", "success", "classes"),
       B("ᴀɪ ᴠɪᴅᴇᴏ", "class:video", "primary", "classes")],
      [B("ɢʀᴀᴘʜɪᴄs", "class:graphics", "primary", "classes"),
       B("ᴇᴅɪᴛɪɴɢ", "class:editing", "primary", "classes")],
      [B("ʙᴏᴛ ᴅᴇᴠ", "class:bot", "success", "classes"),
       B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"),
       B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")]
    ]});
}

async function pricesMenu(chatId, msgId) {
  return show(chatId, msgId,
    "ᴘʀɪᴄᴇs\n\n<blockquote>Website Development: ₦25,000 / month\nAI Video Creation: ₦10,000 / month\nGraphic Design: ₦10,000 / month\nVideo Editing and Clipping: ₦10,000 / month\nTelegram Bot Development: ₦25,000 / month\n\nBundle, all 5 classes: ₦50,000 / month</blockquote>",
    { inline_keyboard: [
      [B("ᴄʟᴀssᴇs", "classes", "success", "classes"),
       B("ʙᴜɴᴅʟᴇ", "class:bundle", "danger", "bundle")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"),
       B("sᴜᴘᴘᴏʀᴛ", "support", "primary", "support")]
    ]});
}

async function classMenu(chatId, msgId, key) {
  const c = CLASSES[key];
  return show(chatId, msgId,
    c.name + "\n\n<blockquote>" + c.about + "\n\nPrivate class and student group included.\nPay monthly. Access is given after approval.\n\nPrice: " + c.price + " / month</blockquote>",
    { inline_keyboard: [
      [B("ᴘᴀʏ ɴᴏᴡ", "pay:" + key, "success", "verify"),
       B("ᴄʟᴀssᴇs", "classes", "primary", "classes")],
      [B("ʜᴏᴍᴇ", "home", "danger", "home"),
       B("ᴘʀɪᴄᴇs", "prices", "primary", "prices")]
    ]});
}

async function payMenu(chatId, msgId, key) {
  const c = CLASSES[key];
  userOrder.set(chatId, key);
  return show(chatId, msgId,
    "ᴘᴀʏᴍᴇɴᴛ\n\n<blockquote>Class: " + c.name + "\nAmount: " + c.price + " / month</blockquote>\n\n" +
    "<blockquote>Bank: " + BANK_NAME + "\nAccount Name: ANOINTED IFECHIDERE ACHILEFU\n\nTap account number to copy:</blockquote>\n" +
    "<code>" + ACCOUNT_NUMBER + "</code>\n\n" +
    "<blockquote>After payment, press I Have Paid and send your proof.</blockquote>",
    { inline_keyboard: [
      [BCOPY("ᴄᴏᴘʏ", ACCOUNT_NUMBER, "primary", "another"),
       B("ɪ ʜᴀᴠᴇ ᴘᴀɪᴅ", "paid", "success", "verify")],
      [B("ʙᴀᴄᴋ", "class:" + key, "primary", "another"),
       B("ʜᴏᴍᴇ", "home", "danger", "home")]
    ]});
}

async function makeInvite(channelId) {
  if (!channelId) return "";
  const r = await tg("createChatInviteLink", {
    chat_id: channelId,
    member_limit: 1,
    expire_date: Math.floor(Date.now() / 1000) + 86400
  });
  if (!r.ok) console.error("Invite error", channelId, r.description);
  return r.ok && r.result ? r.result.invite_link : "";
}

async function approveStudent(chatId, key) {
  const rows = [];
  if (key === "bundle") {
    for (const k of ["website", "video", "graphics", "editing", "bot"]) {
      const link = await makeInvite(CLASSES[k].channel);
      if (link) rows.push([BU(CLASSES[k].name, link, "success", "channel")]);
    }
  } else {
    const link = await makeInvite(CLASSES[key].channel);
    if (link) rows.push([BU("ᴊᴏɪɴ ᴄʟᴀss", link, "success", "channel")]);
  }
  if (!rows.length) {
    rows.push([BU("sᴜᴘᴘᴏʀᴛ", "https://t.me/anointedhubbot?start=_tgr_af17IfAxOTk0", "success", "support")]);
  }
  rows.push([B("ʜᴏᴍᴇ", "home", "danger", "home"),
             B("ᴄʟᴀssᴇs", "classes", "primary", "classes")]);

  await show(chatId, null,
    "sᴜᴄᴄᴇssꜰᴜʟ ✅\n\n<blockquote>Payment confirmed. Welcome to ANOINTEDHUB ACADEMY.\n\nClass: " + CLASSES[key].name + "\n\nPress the button below to join. This link works for one person only and expires after you enter.</blockquote>",
    { inline_keyboard: rows });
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
      const username = m.from.username ? "@" + m.from.username : "no username";
      const raw = (m.text || "").trim();
      const premium = (m.entities || []).filter(function (e) { return e.type === "custom_emoji"; });

      if (raw === "/check" && userId === ADMIN_ID) {
        let out = "Channel ID check:\n";
        for (const k of ["website", "video", "graphics", "editing", "bot"]) {
          const id = CLASSES[k].channel;
          out += k + ": " + (id ? "added ..." + String(id).slice(-4) : "EMPTY") + "\n";
          if (id) {
            const test = await tg("createChatInviteLink", {
              chat_id: id, member_limit: 1,
              expire_date: Math.floor(Date.now() / 1000) + 3600
            });
            out += "  invite: " + (test.ok ? "WORKING" : test.description) + "\n";
          }
        }
        await tg("sendMessage", { chat_id: chatId, text: out });
      } else if (m.forward_from_chat && userId === ADMIN_ID) {
        await tg("sendMessage", { chat_id: chatId,
          text: "Channel: " + (m.forward_from_chat.title || "") +
            "\nChannel ID:\n" + m.forward_from_chat.id });
      } else if (premium.length) {
        await tg("sendMessage", { chat_id: chatId,
          text: "Premium Icon ID:\n" + premium.map(function (e) { return e.custom_emoji_id; }).join("\n") });
      } else if (userState.get(chatId) === "proof") {
        userState.set(chatId, "");
        const key = userOrder.get(chatId) || "bundle";
        const c = CLASSES[key];
        const caption =
          "New Academy payment proof\nStudent: " + name + " " + username +
          "\nID: " + userId + "\nClass: " + c.name + "\nAmount: " + c.price;
        const buttons = { inline_keyboard: [[
          B("ᴀᴘᴘʀᴏᴠᴇ", "approve:" + chatId + ":" + key, "success", "verify"),
          B("ʀᴇᴊᴇᴄᴛ", "reject:" + chatId, "danger", "reject")
        ]]};

        if (m.photo) {
          await tg("sendPhoto", { chat_id: ADMIN_ID,
            photo: m.photo[m.photo.length - 1].file_id,
            caption: caption, reply_markup: buttons });
        } else {
          await tg("sendMessage", { chat_id: ADMIN_ID,
            text: caption + "\nProof: " + raw, reply_markup: buttons });
        }
        if (DB_CHANNEL_ID) {
          await tg("sendMessage", { chat_id: DB_CHANNEL_ID, text: caption + "\nStatus: pending" });
        }
        await show(chatId, null,
          "<blockquote>Proof received. Please wait for approval. You will get your private class link here after approval.</blockquote>",
          HOME);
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
        await show(chatId, msgId,
          "<blockquote>Contact support below. Tell support the class you want or the payment you made.</blockquote>",
          { inline_keyboard: [
            [BU("ᴏᴘᴇɴ sᴜᴘᴘᴏʀᴛ", "https://t.me/anointedhubbot?start=_tgr_af17IfAxOTk0", "success", "support"),
             B("ʜᴏᴍᴇ", "home", "danger", "home")]
          ]});
      } else if (data.startsWith("approve:") && userId === ADMIN_ID) {
        const parts = data.split(":");
        const target = Number(parts[1]);
        const key = parts[2];
        if (DB_CHANNEL_ID) {
          await tg("sendMessage", { chat_id: DB_CHANNEL_ID,
            text: "Approved\nStudent ID: " + target + "\nClass: " + CLASSES[key].name +
              "\nDate: " + new Date().toISOString() });
        }
        await approveStudent(target, key);
        await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Approved", show_alert: true });
      } else if (data.startsWith("reject:") && userId === ADMIN_ID) {
        const target = Number(data.split(":")[1]);
        await show(target, null,
          "<blockquote>We could not confirm your payment. Please contact support.</blockquote>", HOME);
        await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Rejected", show_alert: true });
      } else if (data === "verify") {
        if (await isJoined(userId)) {
          await show(chatId, msgId, homeText(name), HOME);
        } else {
          await tg("answerCallbackQuery", { callback_query_id: q.id,
            text: "Join all channels first.", show_alert: true });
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
        await payMenu(chatId, msgId, data.split(":")[1]);
      } else if (data === "paid") {
        userState.set(chatId, "proof");
        await show(chatId, msgId,
          "<blockquote>Send your payment proof now. Send screenshot or transaction details.</blockquote>",
          { inline_keyboard: [
            [B("ᴄᴀɴᴄᴇʟ", "home", "danger", "home"),
             B("ᴄʟᴀssᴇs", "classes", "primary", "classes")]
          ]});
      }
    }
  } catch (e) {
    console.error(e);
  }
  return res.status(200).json({ ok: true });
}
