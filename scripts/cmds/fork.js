const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "fork",
    version: "2.0.0",
    author: "NADIM",
    countDown: 5,
    role: 0,
    description: "NADU X BOT Fork",
    category: "info"
  },

  onStart: async function ({ message }) {

    const forkLink =
      "https://github.com/maisaakter12341234-hub/Bot-dirim";

    const videoUrl = "https://files.catbox.moe/eagyso.mp4";

    const cacheDir = path.join(__dirname, "cache");
    const videoPath = path.join(cacheDir, "fork_video.mp4");

    const msg = `╭━━「 𝗡𝗔𝗗𝗨 𝗫 𝗕𝗢𝗧 」━━╮

       ✦ 𝗚𝗜𝗧𝗛𝗨𝗕 𝗙𝗢𝗥𝗞 ✦

👑 𝗕𝗢𝗧 : 𝗡𝗔𝗗𝗨 𝗫 𝗕𝗢𝗧
💻 𝗣𝗟𝗔𝗧𝗙𝗢𝗥𝗠 : 𝗚𝗜𝗧𝗛𝗨𝗕

🔗 𝗙𝗢𝗥𝗞 𝗟𝗜𝗡𝗞:
${forkLink}

╰━━━━━━━━━━━━━━━━━━╯
       🖤 𝗣𝗢𝗪𝗘𝗥𝗘𝗗 𝗕𝗬 𝗡𝗔𝗗𝗜𝗠`;

    try {
      await fs.ensureDir(cacheDir);

      if (!fs.existsSync(videoPath)) {
        const response = await axios.get(videoUrl, {
          responseType: "stream",
          timeout: 30000
        });

        await new Promise((resolve, reject) => {
          const writer = fs.createWriteStream(videoPath);
          response.data.pipe(writer);
          writer.on("finish", resolve);
          writer.on("error", reject);
          response.data.on("error", reject);
        });
      }

      return message.reply({
        body: msg,
        attachment: fs.createReadStream(videoPath)
      });

    } catch (error) {
      console.error("FORK VIDEO ERROR:", error.message);
      return message.reply(msg);
    }
  }
};
