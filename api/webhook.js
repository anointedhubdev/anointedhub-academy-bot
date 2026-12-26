const TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = 6477524671;
const API = `https://api.telegram.org/bot${TOKEN}`;

const FORCE = [
  ["ANOINTEDHUB BOTS", "@anointedhubbots", "https://t.me/anointedhubbots"],
  ["ANOINTEDHUB ACADEMY", "@anointedhubacademy", "https://t.me/anointedhubacademy"],
  ["PremiumNestNG", "@PremiumNestNG", "https://t.me/PremiumNestNG"],
  ["HOME OF SOCIAL BACKUP", "@homeofsocialbackup", "https://t.me/homeofsocialbackup"]
];

const CLASSES = {
  website: ["Website Development Masterclass", "₦40,000 per month", "https://t.me/+GH2WXRMqga42NzY0"],
  aivideo: ["AI Video Creation Masterclass", "₦35,000 per month", "https://t.me/+tVFnrd5KqZpkNmM8"],
  graphic: ["Graphic Design Masterclass", "₦25,000 per month", "https://t.me/+4mqph78PbHcwZWRk"],
  editing: ["Video Editing and Clipping Masterclass", "₦25,000 per month", "https://t.me/+NRFy0tyyi7BkNmY0"],
  bot: ["Telegram Bot Development Masterclass", "₦40,000 per month", "https://t.me/+hguubvH9k1U1MzZk"],
  bundle: ["ALL 5 CLASSES BUNDLE", "₦80,000 per month", "ALL"]
};
const GROUP = "https://t.me/+9O_JMT3PQCdjMjRk";
const pending = {}; // userId -> classKey, note: resets on redeploy, proof message carries class in caption

async function tg(method, body) {
  const r = await fetch(`${API}/${method}`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  return r.json();
}
const send = (chat_id,text,keyboard) => tg("sendMessage",{chat_id,text,parse_mode:"HTML",reply_markup:keyboard?{inline_keyboard:keyboard}:undefined});
const edit = (chat_id,message_id,text,keyboard) => tg("editMessageText",{chat_id,message_id,text,parse_mode:"HTML",reply_markup:keyboard?{inline_keyboard:keyboard}:undefined});

async function joinedAll(userId){
  for (const [,username] of FORCE){
    const r = await tg("getChatMember",{chat_id:username,user_id:userId});
    const s = r.result?.status;
    if (!["member","administrator","creator"].includes(s)) return false;
  }
  return true;
}
function forceKeyboard(){
  const rows = FORCE.map(([name,,url])=>[{text:"Join "+name,url}]);
  rows.push([{text:"I Have Joined ✅",callback_data:"check_join"}]);
  return rows;
}
function mainKeyboard(){
  return [
    [{text:"📚 View Classes",callback_data:"classes"},{text:"💰 Prices Per Month",callback_data:"classes"}],
    [{text:"🔥 Join All 5 Bundle",callback_data:"buy_bundle"}],
    [{text:"👥 Student Group Info",callback_data:"group_info"},{text:"🎧 Support",url:"https://t.me/anointedhubbot"}]
  ];
}
function classesKeyboard(){
  return [
    [{text:"Website - ₦40,000/month",callback_data:"buy_website"}],
    [{text:"AI Video - ₦35,000/month",callback_data:"buy_aivideo"}],
    [{text:"Graphic Design - ₦25,000/month",callback_data:"buy_graphic"}],
    [{text:"Video Editing - ₦25,000/month",callback_data:"buy_editing"}],
    [{text:"Telegram Bot - ₦40,000/month",callback_data:"buy_bot"}],
    [{text:"🔥 ALL 5 BUNDLE - ₦80,000/month",callback_data:"buy_bundle"}],
    [{text:"⬅️ Back",callback_data:"home"}]
  ];
}
const WELCOME = `🎓 <b>𝗔𝗡𝗢𝗜𝗡𝗧𝗘𝗗𝗛𝗨𝗕 𝗔𝗖𝗔𝗗𝗘𝗠𝗬</b>\n\nLearn Skills. Build Products. Get Clients.\n\nChoose a masterclass, pay per month, get private channel + student group access after approval.`;
const CLASSES_TEXT = `📚 <b>CLASSES - PAYMENT PER MONTH</b>\n\n1. Website Development - ₦40,000 per month\n2. AI Video Creation - ₦35,000 per month\n3. Graphic Design - ₦25,000 per month\n4. Video Editing and Clipping - ₦25,000 per month\n5. Telegram Bot Development - ₦40,000 per month\n\n🔥 ALL 5 BUNDLE - ₦80,000 per month\nInstead of ₦165,000 per month\n\nTap class below to join 👇`;

module.exports = async (req,res) => {
  if (req.method !== "POST") return res.status(200).send("ANOINTEDHUB ACADEMY BOT is alive");
  const u = req.body || {};
  try {
    if (u.callback_query){
      const q = u.callback_query, chatId = q.message.chat.id, msgId = q.message.message_id, userId = q.from.id, data = q.data;
      await tg("answerCallbackQuery",{callback_query_id:q.id});

      if (data === "check_join" || data === "home"){
        if (!(await joinedAll(userId))) return edit(chatId,msgId,"⚠️ You have not joined all channels yet.\n\nJoin all 4 channels below, then tap I Have Joined ✅",forceKeyboard()), res.end();
        return edit(chatId,msgId,WELCOME,mainKeyboard()), res.end();
      }
      if (data === "classes") return edit(chatId,msgId,CLASSES_TEXT,classesKeyboard()), res.end();
      if (data === "group_info") return edit(chatId,msgId,"👥 Student group access is given after payment approval, together with your private class channel link.",[[{text:"📚 View Classes",callback_data:"classes"}],[{text:"⬅️ Back",callback_data:"home"}]]), res.end();

      if (data.startsWith("buy_")){
        const key = data.replace("buy_",""); pending[userId]=key;
        const [name,price] = CLASSES[key];
        return edit(chatId,msgId,`✅ <b>${name}</b>\n💰 ${price}\n\nPay to:\nBank: <b>OPay</b>\nAccount Number: <code>6495685019</code>\nAccount Name: <b>ANOINTED IFECHIDERE ACHILEFU</b>\n\nAfter payment, send payment screenshot here in this bot.\nWrite class name under screenshot.\n\nAdmin will approve and bot will send your private access link.`,[[{text:"⬅️ Back to Classes",callback_data:"classes"}]]), res.end();
      }
      if (data.startsWith("approve_") || data.startsWith("reject_")){
        if (userId !== ADMIN_ID) return res.end();
        const [,targetId,key] = data.split("_");
        if (data.startsWith("reject_")){
          await send(targetId,"❌ Payment not approved. Please check payment and send clear screenshot again, or contact support @anointedhubbot");
          await edit(chatId,msgId,"❌ Rejected and user notified.");
          return res.end();
        }
        let links;
        if (key === "bundle"){
          links = Object.values(CLASSES).filter(c=>c[2]!=="ALL").map(c=>`${c[0]}\n${c[2]}`).join("\n\n");
        } else links = `${CLASSES[key][0]}\n${CLASSES[key][2]}`;
        await send(targetId,`🎉 <b>Payment Approved!</b>\n\nWelcome to ANOINTEDHUB ACADEMY.\nAccess valid for 1 month. Renew per month to stay inside.\n\n${links}\n\n👥 Student Group\n${GROUP}\n\nIntroduce yourself in student group: Name + Class you joined.`);
        await edit(chatId,msgId,`✅ Approved. Access sent to user ${targetId} for ${key}.`);
        return res.end();
      }
    }

    const m = u.message;
    if (!m) return res.end();
    const chatId = m.chat.id, userId = m.from.id, text = m.text || "";

    if (text === "/start" || text === "/classes" || text === "/join"){
      if (!(await joinedAll(userId))) await send(chatId,"👋 Welcome to 𝗔𝗡𝗢𝗜𝗡𝗧𝗘𝗗𝗛𝗨𝗕 𝗔𝗖𝗔𝗗𝗘𝗠𝗬\n\nFirst join our 4 channels below to use this bot 👇",forceKeyboard());
      else await send(chatId, text==="/start"?WELCOME:CLASSES_TEXT, text==="/start"?mainKeyboard():classesKeyboard());
      return res.end();
    }
    if (text === "/admin" && userId === ADMIN_ID){
      await send(chatId,"🔐 Admin Panel\n\nPayment proofs will come here with Approve / Reject buttons.\nClasses: Website ₦40k, AI Video ₦35k, Graphic ₦25k, Editing ₦25k, Bot ₦40k, Bundle ₦80k per month.");
      return res.end();
    }
    if (text === "/support"){ await send(chatId,"🎧 Support: @anointedhubbot"); return res.end(); }

    // Payment proof: photo or text after selecting class
    if (m.photo || text){
      const caption = m.caption || text || "";
      const key = pending[userId] || (caption.toLowerCase().includes("bundle")?"bundle":caption.toLowerCase().includes("website")?"website":caption.toLowerCase().includes("video")&&caption.toLowerCase().includes("ai")?"aivideo":caption.toLowerCase().includes("graphic")?"graphic":caption.toLowerCase().includes("edit")?"editing":caption.toLowerCase().includes("bot")?"bot":"bundle");
      const name = m.from.first_name || "";
      const username = m.from.username ? "@"+m.from.username : "no username";
      const info = `💰 <b>NEW PAYMENT PROOF</b>\nUser: ${name} ${username}\nID: <code>${userId}</code>\nClass: <b>${CLASSES[key][0]}</b>\nPrice: ${CLASSES[key][1]}\nNote: ${caption}`;
      const kb = [[{text:"✅ Approve",callback_data:`approve_${userId}_${key}`},{text:"❌ Reject",callback_data:`reject_${userId}_${key}`}]];
      if (m.photo) await tg("sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:info,parse_mode:"HTML",reply_markup:{inline_keyboard:kb}});
      else await send(ADMIN_ID,info,kb);
      await send(chatId,"✅ Payment proof received.\nAdmin will verify and approve. Your private class link will be sent here after approval. Please wait.");
      return res.end();
    }
  } catch(e){ console.error(e); }
  res.end();
};
