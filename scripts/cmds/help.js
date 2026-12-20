const fs = require("fs-extra");
const path = require("path");
const axios = require("axios"); // ★ https বাদ দিয়ে axios ব্যবহার করা হলো

// --- Fonts ---
const smallCapsMap = {
  a:'ᴀ', b:'ʙ', c:'ᴄ', d:'ᴅ', e:'ᴇ', f:'ꜰ',
  g:'ɢ', h:'ʜ', i:'ɪ', j:'ᴊ', k:'ᴋ', l:'ʟ',
  m:'ᴍ', n:'ɴ', o:'ᴏ', p:'ᴘ', q:'ǫ', r:'ʀ',
  s:'ꜱ', t:'ᴛ', u:'ᴜ', v:'ᴠ', w:'ᴡ', x:'x',
  y:'ʏ', z:'ᴢ'
};

const cmdFontMap = {
  ...smallCapsMap,
  '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴',
  '5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'
};

const toSmallCaps = t =>
  t.toLowerCase().split("").map(c => smallCapsMap[c] || c).join("");

const toCmdFont = t =>
  t.toLowerCase().split("").map(c => cmdFontMap[c] || c).join("");

module.exports = {
  config: {
    name: "help",
    aliases: ["menu", "cmdsmenu"],
    version: "6.2",
    author: "𝗡𝗔𝗗𝗨",
    shortDescription: "Show all commands or specific command info",
    longDescription: "Display the full command list with category menu or detailed guide for a specific command.",
    category: "system",
    guide: {
      en: "{pn} [command name]"
    }
  },

  onStart: async function ({ message, args, prefix }) {
    const allCommands = global.GoatBot.commands;
    const categories = {};

    const cleanCategoryName = (text) => {
      if (!text) return "OTHERS";
      return text
        .normalize("NFKD")
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toUpperCase();
    };

    // --- organize commands ---
    for (const [, cmd] of allCommands) {
      if (!cmd?.config || cmd.config.name === "help") continue;
      const cat = cleanCategoryName(cmd.config.category);
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(cmd.config.name);
    }

    // --- video list ---
    const videoURLs = [
      "https://files.catbox.moe/pqk9vw.mp4",
      "https://files.catbox.moe/rzskvk.mp4",
      "https://files.catbox.moe/ul4tea.mp4",
      "https://files.catbox.moe/tozvkt.mp4",
      "https://files.catbox.moe/erh7tz.mp4",
      "https://files.catbox.moe/rb3ko4.mp4",
      "https://files.catbox.moe/4kfh9e.mp4",
      "https://files.catbox.moe/l2lu5d.mp4",
      "https://files.catbox.moe/1225st.mp4",
      "https://files.catbox.moe/skinya.mp4"
    ];

    const cacheDir = path.join(__dirname, "cache");
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

    const indexFile = path.join(cacheDir, "help_video_index.json");
    let index = 0;

    if (fs.existsSync(indexFile)) {
      try {
        index = (JSON.parse(fs.readFileSync(indexFile)).index + 1) % videoURLs.length;
      } catch {}
    }

    fs.writeFileSync(indexFile, JSON.stringify({ index }));

    const videoPath = path.join(cacheDir, `help_video_${index}.mp4`);
    
    // ★ ফিক্স: ভিডিও ডাউনলোড এবং সাইজ ভ্যালিডেশন
    let attachment = null;
    
    // যদি আগের ফাইল ফাঁকা (0 byte) থাকে, তবে ডিলিট করে দেব
    if (fs.existsSync(videoPath)) {
      const stats = fs.statSync(videoPath);
      if (stats.size < 10000) { // ১০ কিলোবাইটের ছোট মানে ফাঁকা বা করাপ্টেড
        fs.unlinkSync(videoPath);
      }
    }

    if (!fs.existsSync(videoPath)) {
      try {
        await downloadFile(videoURLs[index], videoPath);
        attachment = fs.createReadStream(videoPath);
      } catch (err) {
        console.log("[HELP VIDEO ERROR]: Video download failed, sending text only.", err.message);
      }
    } else {
      attachment = fs.createReadStream(videoPath);
    }

    // --- single command ---
    if (args[0]) {
      const query = args[0].toLowerCase();

      const cmd =
        allCommands.get(query) ||
        [...allCommands.values()].find(c =>
          (c.config?.aliases || []).map(a => a.toLowerCase()).includes(query)
        );

      if (!cmd || !cmd.config) {
        return message.reply(`❌ Command "${query}" not found.`);
      }

      const {
        name, version, category, shortDescription, longDescription, aliases, guide, author
      } = cmd.config;

      const desc =
        typeof longDescription === "string"
          ? longDescription
          : longDescription?.en || shortDescription?.en || shortDescription || "No description";

      const usage =
        (typeof guide === "string" ? guide : guide?.en || `{pn}${name}`).replace(/{pn}/g, prefix);

      return message.reply({
        body:
          `🌜 COMMAND INFO 🌛\n\n` +
          `⧃ Name: ${name}\n\n` +
          `⧃ Category: ${category || "None"}\n\n` +
          `⧃ Description: ${desc}\n\n` +
          `⧃ Aliases: ${aliases?.length ? aliases.join(", ") : "None"}\n\n` +
          `⧃ Usage: ${usage}\n\n` +
          `⧃ Author: ${author || "Nadu"}\n\n` +
          `⧃ Version: ${version || "1.0"}`,
        attachment: attachment
      });
    }

    // --- full menu ---
    let msg = "┍━━━━━━━━━━━━━━━●\n┋ 𓊈◎ DI-ABLO JI-SOO BOT ◎𓊉\n┕━━━━━━━━━━━━━━━●\n\n\n";
    const sortedCategories = Object.keys(categories).sort();

    for (const cat of sortedCategories) {
      msg += `╭━━━𓊈 ☞«❮⧪❯»☜ ${toSmallCaps(cat)} 𓊉\n`;
      const commands = categories[cat].sort();

      for (let i = 0; i < commands.length; i += 2) {
        const a = toCmdFont(commands[i]);
        const b = commands[i + 1] ? toCmdFont(commands[i + 1]) : null;
        msg += b ? `┋✴» ${a}   ✴» ${b}\n` : `┋✴» ${a}\n`;
      }

      msg += `┕━━━━━━━━━━━━━━●\n\n`;
    }

    msg +=
      `┍━━━━━━━━━━━━━━━━━●\n` +
      ` 𓊈⧪𓊉 Total Commands: ${allCommands.size - 1}\n` +
      ` 𓊈✴𓊉 Prefix: ${prefix}\n` +
      ` 𓊈༺𓆩♛𓆪༻𓊉 Owner: 𝗡𝗔𝗗𝗨 \n` +
      `┕━━━━━━━━━━━━━━━━━●`;

    return message.reply({
      body: msg,
      attachment: attachment
    });
  }
};

// ★ নতুন axios downloader
async function downloadFile(url, dest) {
  const response = await axios({
    url,
    method: "GET",
    responseType: "stream",
    timeout: 20000 // ২০ সেকেন্ড টাইমআউট
  });

  const writer = fs.createWriteStream(dest);
  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
  }
