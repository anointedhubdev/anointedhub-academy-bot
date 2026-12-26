const TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = 6477524671;
const API = `https://api.telegram.org/bot${TOKEN}`;
const SUPPORT_URL = "https://t.me/anointedhubbot?start=_tgr_af17IfAxOTk0";
const GROUP_ID = -1005894770050;

const FORCE = [
  ["ANOINTEDHUB BOTS","@anointedhubbots","https://t.me/anointedhubbots"],
  ["ANOINTEDHUB ACADEMY","@anointedhubacademy","https://t.me/anointedhubacademy"],
  ["PremiumNestNG","@PremiumNestNG","https://t.me/PremiumNestNG"],
  ["HOME OF SOCIAL BACKUP","@homeofsocialbackup","https://t.me/homeofsocialbackup"]
];
const CLASSES = {
  website:["Website Development Masterclass","₦25,000 per month",-1006095478093],
  aivideo:["AI Video Creation Masterclass","₦20,000 per month",-1005739568340],
  graphic:["Graphic Design Masterclass","₦15,000 per month",-1005974418806],
  editing:["Video Editing and Clipping Masterclass","₦15,000 per month",-1005951440594],
  bot:["Telegram Bot Development Masterclass","₦25,000 per month",-1005692277896],
  bundle:["ALL 5 CLASSES BUNDLE","₦50,000 per month",null]
};
const pending = {};

async function tg(method,body){
  const r = await fetch(`${API}/${method}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  return r.json();
}
const send=(chat_id,text,keyboard)=>tg("sendMessage",{chat_id,text,parse_mode:"HTML",reply_markup:keyboard});
const edit=(chat_id,message_id,text,keyboard)=>tg("editMessageText",{chat_id,message_id,text,parse_mode:"HTML",reply_markup:{inline_keyboard:keyboard}});

async function oneTimeLink(chatId,name){
  const expire = Math.floor(Date.now()/1000) + 24*60*60; // 24 hours
  const r = await tg("createChatInviteLink",{
    chat_id:chatId,
    name:name.slice(0,32),
    expire_date:expire,
    member_limit:1
  });
  if(!r.ok) throw new Error(name+": "+(r.description||"failed"));
  return r.result.invite_link;
}

async function setCommands(){
  await tg("setMyCommands",{commands:[
    {command:"start",description:"Start academy bot"},
    {command:"menu",description:"Open menu"},
    {command:"classes",description:"View all classes"},
    {command:"join",description:"Join a masterclass"},
    {command:"myaccess",description:"Check my access"},
    {command:"support",description:"Contact support"},
    {command:"admin",description:"Admin panel"}
  ]});
  await tg("setChatMenuButton",{menu_button:{type:"commands"}});
}
async function joinedAll(userId){
  for(const [,username] of FORCE){
    const r = await tg("getChatMember",{chat_id:username,user_id:userId});
    if(!["member","administrator","creator"].includes(r.result?.status)) return false;
  }
  return true;
}
const forceKb=()=>[...FORCE.map(([n,,url])=>[{text:"Join "+n,url}]),[{text:"I Have Joined ✅",callback_data:"check_join"}]];
const mainKb=()=>[
  [{text:"📚 Classes",callback_data:"classes"},{text:"💰 Prices",callback_data:"classes"}],
  [{text:"🔥 Bundle ₦50k",callback_data:"buy_bundle"},{text:"🎧 Support",url:SUPPORT_URL}]
];
const classesKb=()=>[
  [{text:"Website ₦25k",callback_data:"buy_website"},{text:"AI Video ₦20k",callback_data:"buy_aivideo"}],
  [{text:"Graphic ₦15k",callback_data:"buy_graphic"},{text:"Editing ₦15k",callback_data:"buy_editing"}],
  [{text:"Bot ₦25k",callback_data:"buy_bot"},{text:"Bundle ₦50k",callback_data:"buy_bundle"}],
  [{text:"⬅️ Back",callback_data:"home"},{text:"🎧 Support",url:SUPPORT_URL}]
];
const WELCOME=`🎓 <b>𝗔𝗡𝗢𝗜𝗡𝗧𝗘𝗗𝗛𝗨𝗕 𝗔𝗖𝗔𝗗𝗘𝗠𝗬</b>\n\n<blockquote>Learn Skills. Build Products. Get Clients.\nPay <b>per month</b>. Private class + student group after approval.</blockquote>\n\n<b>Choose class below 👇</b>`;
const CLASSES_TEXT=`📚 <b>𝗖𝗟𝗔𝗦𝗦𝗘𝗦 𝗣𝗘𝗥 𝗠𝗢𝗡𝗧𝗛</b>\n\n<blockquote><b>Website</b> ₦25,000 per month\n<b>AI Video</b> ₦20,000 per month\n<b>Graphic Design</b> ₦15,000 per month\n<b>Video Editing</b> ₦15,000 per month\n<b>Telegram Bot</b> ₦25,000 per month\n\n🔥 <b>ALL 5 BUNDLE</b> ₦50,000 per month\nInstead of ₦100,000 per month</blockquote>\n\n<b>Tap class to join 👇</b>`;

module.exports=async(req,res)=>{
  if(req.method!=="POST") return res.status(200).send("ANOINTEDHUB ACADEMY BOT is alive");
  const u=req.body||{};
  try{
    if(u.callback_query){
      const q=u.callback_query,chatId=q.message.chat.id,msgId=q.message.message_id,userId=q.from.id,data=q.data;
      await tg("answerCallbackQuery",{callback_query_id:q.id});
      if(data==="check_join"||data==="home"){
        if(!(await joinedAll(userId))){await edit(chatId,msgId,`⚠️ <b>Join all channels first</b>\n\n<blockquote>Join the 4 channels below, then tap <b>I Have Joined ✅</b></blockquote>`,forceKb());return res.end();}
        await edit(chatId,msgId,WELCOME,mainKb());return res.end();
      }
      if(data==="classes"){await edit(chatId,msgId,CLASSES_TEXT,classesKb());return res.end();}
      if(data.startsWith("buy_")){
        const key=data.replace("buy_","");pending[userId]=key;
        const [name,price]=CLASSES[key];
        await edit(chatId,msgId,`✅ <b>${name}</b>\n\n<blockquote>💰 <b>${price}</b>\n\nBank: <b>OPay</b>\nAccount Number: <code>6495685019</code>\nAccount Name: <b>ANOINTED IFECHIDERE ACHILEFU</b></blockquote>\n\nAfter payment, <b>send screenshot here</b>.\nWrite class name under screenshot.\nAdmin will approve and send private link.`,[[{text:"⬅️ Classes",callback_data:"classes"},{text:"🎧 Support",url:SUPPORT_URL}]]);
        return res.end();
      }
      if(data.startsWith("approve_")||data.startsWith("reject_")){
        if(userId!==ADMIN_ID)return res.end();
        const [,targetId,key]=data.split("_");
        if(data.startsWith("reject_")){
          await send(targetId,`❌ <b>Payment not approved</b>\n\n<blockquote>Send clear screenshot again or contact support.</blockquote>`,{inline_keyboard:[[{text:"🎧 Support",url:SUPPORT_URL}]]});
          await edit(chatId,msgId,"❌ <b>Rejected</b> and user notified.");return res.end();
        }
        // Generate one-time links
        try{
          const buttons=[];
          if(key==="bundle"){
            for(const k of ["website","aivideo","graphic","editing","bot"]){
              const link=await oneTimeLink(CLASSES[k][2],CLASSES[k][0]);
              buttons.push([{text:"Join "+CLASSES[k][0].replace(" Masterclass",""),url:link}]);
            }
          }else{
            const link=await oneTimeLink(CLASSES[key][2],CLASSES[key][0]);
            buttons.push([{text:"🎓 Join Private Class",url:link}]);
          }
          const groupLink=await oneTimeLink(GROUP_ID,"Student Group");
          buttons.push([{text:"👥 Join Student Group",url:groupLink}]);

          await send(targetId,`🎉 <b>PAYMENT SUCCESSFUL ✅</b>\n\n<blockquote>Class: <b>${CLASSES[key][0]}</b>\nAmount: <b>${CLASSES[key][1]}</b>\nAccess: <b>1 month</b></blockquote>\n\n<b>Your one-time invite link below 👇</b>\nLink expires <b>after you enter</b> or after <b>24 hours</b>.\nDo not share, e no go work for another person.\n\nAfter joining, introduce yourself in student group: <b>Name + Class</b>`,{inline_keyboard:buttons});
          await edit(chatId,msgId,`✅ <b>SUCCESSFUL</b>\n\n<blockquote>Approved user <code>${targetId}</code>\nClass: <b>${CLASSES[key][0]}</b>\nOne-time link generated and sent.</blockquote>`);
        }catch(e){
          await send(ADMIN_ID,`⚠️ <b>Link generation failed</b>\n\n<blockquote>${e.message}\nCheck bot is admin with Invite Users permission in that channel/group.</blockquote>`);
          await edit(chatId,msgId,`⚠️ <b>Failed to generate link</b>\n${e.message}`);
        }
        return res.end();
      }
    }
    const m=u.message; if(!m)return res.end();
    const chatId=m.chat.id,userId=m.from.id,text=m.text||"";
    if(text==="/start"||text==="/menu"){
      await setCommands();
      await send(chatId,"⏳",{remove_keyboard:true});
      if(!(await joinedAll(userId))) await send(chatId,`👋 <b>𝗔𝗡𝗢𝗜𝗡𝗧𝗘𝗗𝗛𝗨𝗕 𝗔𝗖𝗔𝗗𝗘𝗠𝗬</b>\n\n<blockquote>First join our <b>4 channels</b> below to use this bot 👇</blockquote>`,{inline_keyboard:forceKb()});
      else await send(chatId,WELCOME,{inline_keyboard:mainKb()});
      return res.end();
    }
    if(text==="/classes"||text==="/join"){
      if(!(await joinedAll(userId))) await send(chatId,`⚠️ <b>Join all channels first</b>`,{inline_keyboard:forceKb()});
      else await send(chatId,CLASSES_TEXT,{inline_keyboard:classesKb()});
      return res.end();
    }
    if(text==="/myaccess"){
      await send(chatId,`👥 <b>My Access</b>\n\n<blockquote>Private class + student group access is sent <b>after payment approval</b> with one-time link.</blockquote>`,{inline_keyboard:classesKb()});
      return res.end();
    }
    if(text==="/support"){
      await send(chatId,`🎧 <b>Support</b>\n\n<blockquote>Tap button below to chat support 👇</blockquote>`,{inline_keyboard:[[{text:"🎧 Open Support",url:SUPPORT_URL}]]});
      return res.end();
    }
    if(text==="/admin"&&userId===ADMIN_ID){
      await send(chatId,`🔐 <b>Admin Panel</b>\n\n<blockquote>Payment proof go come here with <b>Approve / Reject</b> buttons.\nApprove = bot generate <b>one-time link</b> + send <b>SUCCESSFUL</b> to student.</blockquote>`);
      return res.end();
    }
    if(m.photo||text){
      const caption=m.caption||text||"",low=caption.toLowerCase();
      const key=pending[userId]||(low.includes("website")?"website":low.includes("graphic")?"graphic":low.includes("edit")?"editing":low.includes("bot")?"bot":low.includes("ai")?"aivideo":"bundle");
      const info=`💰 <b>NEW PAYMENT PROOF</b>\n\n<blockquote>User: <b>${m.from.first_name||""}</b> ${m.from.username?"@"+m.from.username:""}\nID: <code>${userId}</code>\nClass: <b>${CLASSES[key][0]}</b>\nPrice: <b>${CLASSES[key][1]}</b>\nNote: ${caption}</blockquote>`;
      const kb=[[{text:"✅ Approve",callback_data:`approve_${userId}_${key}`},{text:"❌ Reject",callback_data:`reject_${userId}_${key}`}]];
      if(m.photo) await tg("sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:info,parse_mode:"HTML",reply_markup:{inline_keyboard:kb}});
      else await send(ADMIN_ID,info,{inline_keyboard:kb});
      await send(chatId,`✅ <b>Payment proof received</b>\n\n<blockquote>Admin will verify and approve.\nOne-time private link will be sent here after approval.</blockquote>`);
      return res.end();
    }
  }catch(e){console.error(e);}
  res.end();
};
