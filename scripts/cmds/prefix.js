const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { utils } = global;

// ============================================================
// CONFIGURATION
// ============================================================
// তোর Owner UID (প্রিফিক্স চেঞ্জ শুধু তুই করতে পারবি)
const OWNER_UIDS = [
	"61597458226020",
	"61596418592679", // ব্যাকআপ
	"61595703197324" // ব্যাকআপ
];

// ভিডিও লিংক
const VIDEO_DIABLO = "https://files.catbox.moe/ua6c56.mp4";
const VIDEO_JISOO = "https://files.catbox.moe/ibrlfo.mp4";

// Small Caps Map
const SC_MAP = {
  a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",
  k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"ꜱ",t:"ᴛ",
  u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ",
  A:"ᴀ",B:"ʙ",C:"ᴄ",D:"ᴅ",E:"ᴇ",F:"ꜰ",G:"ɢ",H:"ʜ",I:"ɪ",J:"ᴊ",
  K:"ᴋ",L:"ʟ",M:"ᴍ",N:"ɴ",O:"ᴏ",P:"ᴘ",Q:"ǫ",R:"ʀ",S:"ꜱ",T:"ᴛ",
  U:"ᴜ",V:"ᴠ",W:"ᴡ",X:"x",Y:"ʏ",Z:"ᴢ"
};

function sc(text) {
  if (typeof text !== "string") return String(text || "");
  return text.split("").map(c => SC_MAP[c] || c).join("");
}

// ============================================================
// MODULE
// ============================================================
module.exports = {
	config: {
		name: "prefix",
		version: "4.0.0",
		author: "NTKhang | Updated by DI-ABLO",
		countDown: 5,
		role: 0,
		description: "Change bot prefix & show theme info",
		category: "config",
		guide: {
			en: "   {pn} <new prefix>: ᴄʜᴀɴɢᴇ ɴᴇᴡ ᴘʀᴇꜰɪx ɪɴ ʏᴏᴜʀ ᴄʜᴀᴛ"
				+ "\n   ᴇxᴀᴍᴘʟᴇ:"
				+ "\n    {pn} #"
				+ "\n\n   {pn} <new prefix> -g: ᴄʜᴀɴɢᴇ ɴᴇᴡ ᴘʀᴇꜰɪx ɪɴ ꜱʏꜱᴛᴇᴍ ʙᴏᴛ (ᴏᴡɴᴇʀ ᴏɴʟʏ)"
				+ "\n   ᴇxᴀᴍᴘʟᴇ:"
				+ "\n    {pn} # -g"
				+ "\n\n   {pn} reset: ʀᴇꜱᴇᴛ ᴘʀᴇꜰɪx ɪɴ ʏᴏᴜʀ ᴄʜᴀᴛ ᴛᴏ ᴅᴇꜰᴀᴜʟᴛ"
		}
	},

	langs: {
		en: {
			reset: "✅ 𝗣𝗥𝗘𝗙𝗜𝗫 𝗥𝗘𝗦𝗘𝗧\n━━━━━━━━━━━━━━━━━━\nʏᴏᴜʀ ᴘʀᴇꜰɪx ʜᴀꜱ ʙᴇᴇɴ ʀᴇꜱᴇᴛ ᴛᴏ ᴅᴇꜰᴀᴜʟᴛ: %1",
			onlyAdmin: "❌ 𝗢𝗪𝗡𝗘𝗥 𝗢𝗡𝗟𝗬\n━━━━━━━━━━━━━━━━━━\nꜱᴏʀʀʏ ʙᴀʙʏ, ᴏɴʟʏ ᴛʜᴇ ʙᴏᴛ ᴏᴡɴᴇʀ ᴄᴀɴ ᴄʜᴀɴɢᴇ ᴛʜᴇ ᴘʀᴇꜰɪx.",
			confirmGlobal: "⚠️ 𝗖𝗢𝗡𝗙𝗜𝗥𝗠 𝗚𝗟𝗢𝗕𝗔𝗟 𝗖𝗛𝗔𝗡𝗚𝗘\n━━━━━━━━━━━━━━━━━━\nᴘʟᴇᴀꜱᴇ ʀᴇᴀᴄᴛ ᴛᴏ ᴛʜɪꜱ ᴍᴇꜱꜱᴀɢᴇ ᴛᴏ ᴄᴏɴꜰɪʀᴍ ᴄʜᴀɴɢɪɴɢ ᴛʜᴇ ᴘʀᴇꜰɪx ꜰᴏʀ ᴛʜᴇ ᴇɴᴛɪʀᴇ ʙᴏᴛ ꜱʏꜱᴛᴇᴍ.",
			confirmThisThread: "⚠️ 𝗖𝗢𝗡𝗙𝗜𝗥𝗠 𝗖𝗛𝗔𝗧 𝗖𝗛𝗔𝗡𝗚𝗘\n━━━━━━━━━━━━━━━━━━\nᴘʟᴇᴀꜱᴇ ʀᴇᴀᴄᴛ ᴛᴏ ᴛʜɪꜱ ᴍᴇꜱꜱᴀɢᴇ ᴛᴏ ᴄᴏɴꜰɪʀᴍ ᴄʜᴀɴɢɪɴɢ ᴛʜᴇ ᴘʀᴇꜰɪx ꜰᴏʀ ᴛʜɪꜱ ᴄʜᴀᴛ.",
			successGlobal: "✅ 𝗚𝗟𝗢𝗕𝗔𝗟 𝗣𝗥𝗘𝗙𝗜𝗫 𝗖𝗛𝗔𝗡𝗚𝗘𝗗\n━━━━━━━━━━━━━━━━━━\n🌐 ɴᴇᴡ ꜱʏꜱᴛᴇᴍ ᴘʀᴇꜰɪx: %1",
			successThisThread: "✅ 𝗖𝗛𝗔𝗧 𝗣𝗥𝗘𝗙𝗜𝗫 𝗖𝗛𝗔𝗡𝗚𝗘𝗗\n━━━━━━━━━━━━━━━━━━\n🛸 ɴᴇᴡ ᴄʜᴀᴛ ᴘʀᴇꜰɪx: %1",
			invalidPrefix: "❌ 𝗜𝗡𝗩𝗔𝗟𝗜𝗗 𝗣𝗥𝗘𝗙𝗜𝗫\n━━━━━━━━━━━━━━━━━━\nᴘʀᴇꜰɪx ᴄᴀɴɴᴏᴛ ʙᴇ ʟᴏɴɢᴇʀ ᴛʜᴀɴ 3 ᴄʜᴀʀᴀᴄᴛᴇʀꜱ ᴀɴᴅ ᴄᴀɴɴᴏᴛ ᴄᴏɴᴛᴀɪɴ ꜱᴘᴀᴄᴇꜱ."
		}
	},

	// ============================================================
	// ON START (Prefix Change Logic)
	// ============================================================
	onStart: async function ({ message, role, args, commandName, event, threadsData, getLang }) {
		if (!args[0])
			return message.SyntaxError();

		// ★ Owner Check ★ (শুধু তুই প্রিফিক্স চেঞ্জ করতে পারবি)
		if (!OWNER_UIDS.includes(String(event.senderID))) {
			return message.reply(getLang("onlyAdmin"));
		}

		if (args[0] == 'reset') {
			await threadsData.set(event.threadID, null, "data.prefix");
			return message.reply(getLang("reset", global.GoatBot.config.prefix));
		}

		const newPrefix = args[0];

		if (newPrefix.includes(" ") || newPrefix.length > 3) {
			return message.reply(getLang("invalidPrefix"));
		}

		const formSet = {
			commandName,
			author: event.senderID,
			newPrefix
		};

		if (args[1] === "-g") {
			formSet.setGlobal = true;
		} else {
			formSet.setGlobal = false;
		}

		return message.reply(args[1] === "-g" ? getLang("confirmGlobal") : getLang("confirmThisThread"), (err, info) => {
			if (err) return;
			formSet.messageID = info.messageID;
			global.GoatBot.onReaction.set(info.messageID, formSet);
		});
	},

	// ============================================================
	// ON REACTION (Confirm Change)
	// ============================================================
	onReaction: async function ({ message, threadsData, event, Reaction, getLang }) {
		const { author, newPrefix, setGlobal } = Reaction;
		if (event.userID !== author)
			return;
		if (setGlobal) {
			global.GoatBot.config.prefix = newPrefix;
			fs.writeFileSync(global.client.dirConfig, JSON.stringify(global.GoatBot.config, null, 2));
			return message.reply(getLang("successGlobal", newPrefix));
		}
		else {
			await threadsData.set(event.threadID, newPrefix, "data.prefix");
			return message.reply(getLang("successThisThread", newPrefix));
		}
	},

	// ============================================================
	// ON CHAT (Diablo / Jisoo Alternate System)
	// ============================================================
	onChat: async function ({ event, message, threadsData }) {
		if (event.body && event.body.toLowerCase() === "prefix") {
			try {
				// ১. ডাটা থেকে আগের স্টেট চেক করা (Diablo না Jisoo)
				let currentTheme = await threadsData.get(event.threadID, "data.prefixTheme");
				
				let nextTheme = "diablo";
				let videoUrl = VIDEO_DIABLO;
				let greeting =`╭━━━━━━━━━━━━━━━━━━╮
       𝗡𝗔𝗗𝗨 𝗫 𝗕𝗢𝗧
╰━━━━━━━━━━━━━━━━━━╯

👑 𝗢𝘄𝗻𝗲𝗿 : 𝗡𝗮𝗱𝗶𝗺
 ⚡ 𝗦𝘁𝗮𝘁𝘂𝘀 : 𝗔𝗰𝘁𝗶𝘃𝗲

🖤 𝗣𝗢𝗪𝗘𝗥𝗘𝗗 𝗕𝗬 𝗡𝗔𝗗𝗜𝗠`;

				// যদি আগে Diablo দেওয়া থাকে, তবে এবার Jisoo দিব
				if (currentTheme === "diablo") {
					nextTheme = "jisoo";
					videoUrl = VIDEO_JISOO;
					greeting = let msgBody = `╭━━━━━━━━━━━━━━━━━━╮
       𝗡𝗔𝗗𝗨 𝗫 𝗕𝗢𝗧
╰━━━━━━━━━━━━━━━━━━╯

👑 𝗢𝘄𝗻𝗲𝗿 : 𝗡𝗮𝗱𝗶𝗺
 ⚡ 𝗦𝘁𝗮𝘁𝘂𝘀 : 𝗔𝗰𝘁𝗶𝘃𝗲

🖤 𝗣𝗢𝗪𝗘𝗥𝗘𝗗 𝗕𝗬 𝗡𝗔𝗗𝗜𝗠`;
				
				
				
				
				
	        	}

				// ২. নতুন স্টেট সেভ করা
				await threadsData.set(event.threadID, nextTheme, "data.prefixTheme");

				// ৩. প্রিফিক্স ইনফো বের করা
				const systemPrefix = global.GoatBot.config.prefix || "zx";
				const threadPrefix = utils.getPrefix(event.threadID) || systemPrefix;

				let msgBody = `> ${greeting}\n`;
				msgBody += `━━━━━━━━━━━━━━━━━━\n`;
				msgBody += `🛸 𝗬𝗼𝘂𝗿 𝗯𝗼𝘅 𝗽𝗿𝗲𝗳𝗶𝘅: ${threadPrefix}\n`;
				msgBody += `🌐 𝗦𝘆𝘀𝘁𝗲𝗺 𝗽𝗿𝗲𝗳𝗶𝘅: ${systemPrefix}\n`;

				// ৪. ভিডিও ডাউনলোড এবং ক্যাশ (বারবার ডাউনলোড হবে না)
				const cacheDir = path.join(__dirname, "cache");
				await fs.ensureDir(cacheDir);
				const videoPath = path.join(cacheDir, `${nextTheme}_theme.mp4`);

				// যদি ক্যাশে ভিডিও না থাকে, তবে ডাউনলোড করব
				if (!fs.existsSync(videoPath)) {
					try {
						const res = await axios.get(videoUrl, { responseType: "stream", timeout: 15000 });
						const writer = fs.createWriteStream(videoPath);
						res.data.pipe(writer);
						await new Promise((resolve, reject) => {
							writer.on("finish", resolve);
							writer.on("error", reject);
						});
					} catch (e) {
						console.error("[PREFIX VIDEO DOWNLOAD FAILED]:", e.message);
					}
				}

				// ৫. ভিডিওসহ বা শুধু টেক্সট মেসেজ পাঠানো
				if (fs.existsSync(videoPath)) {
					return message.reply({
						body: msgBody,
						attachment: fs.createReadStream(videoPath)
					});
				} else {
					// ভিডিও ডাউনলোড ফেইল করলে শুধু টেক্সট যাবে
					return message.reply(msgBody);
				}

			} catch (e) {
				console.error("PREFIX ONCHAT ERROR:", e);
				return message.reply("❌ Error: " + e.message);
			}
		}
	}
};
