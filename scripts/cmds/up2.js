const os = require("os");
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { bold } = require("fontstyles");

module.exports = {
  config: {
    name: "uptime2",
    aliases: ["upt2", "up2"],
    version: "4.0",
    author: "Nadim",
    countDown: 15,
    role: 0,
    shortDescription: "Display bot uptime with random video",
    longDescription: "Display bot uptime, system stats and send a random video",
    category: "system",
    guide: {
      en: "{pn}uptime2"
    }
  },

  onStart: async function ({
    message,
    event,
    usersData,
    threadsData,
    api
  }) {

    // ==========================================
    // 🎬 ADD YOUR VIDEO LINKS HERE
    // ==========================================

    const videoLinks = [
      "https://files.catbox.moe/n156pc.mp4",
      "https://files.catbox.moe/15fg06.mp4",
      "https://files.catbox.moe/bei56p.mp4",
      "https://files.catbox.moe/w93ovb.mp4",
      "https://files.catbox.moe/0q1dn1.mp4"
    ];

    // ==========================================
    // 🎲 RANDOM VIDEO SELECTOR
    // ==========================================

    const validVideos = videoLinks.filter(
      link =>
        link &&
        link.startsWith("http") &&
        !link.includes("PASTE_VIDEO_LINK")
    );

    let randomVideo = null;

    if (validVideos.length > 0) {
      randomVideo =
        validVideos[
          Math.floor(Math.random() * validVideos.length)
        ];
    }

    const startTime = Date.now();

    try {

      // ==========================================
      // 📊 SYSTEM DATA
      // =======================Faha=============

      const users = await usersData.getAll();
      const groups = await threadsData.getAll();

      const uptime = process.uptime();

      const days = Math.floor(
        uptime / 86400
      );

      const hours = Math.floor(
        (uptime % 86400) / 3600
      );

      const minutes = Math.floor(
        (uptime % 3600) / 60
      );

      const seconds = Math.floor(
        uptime % 60
      );

      // ==========================================
      // 💾 RAM
      // ==========================================

      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const usedMemory =
        totalMemory - freeMemory;

      const memPercentage =
        (
          (usedMemory / totalMemory) * 100
        ).toFixed(1);

      const barLength = 10;

      const filledBar = Math.min(
        barLength,
        Math.round(
          (memPercentage / 100) *
            barLength
        )
      );

      const ramBar =
        "█".repeat(filledBar) +
        "▒".repeat(
          barLength - filledBar
        );

      const usedMemoryGB =
        (
          usedMemory /
          1024 /
          1024 /
          1024
        ).toFixed(2);

      const totalMemoryGB =
        (
          totalMemory /
          1024 /
          1024 /
          1024
        ).toFixed(2);

      // ==========================================
      // 🖥️ CPU
      // ==========================================

      const cpuModel =
        os.cpus()[0]?.model ||
        "Unknown CPU";

      const nodeVersion =
        process.version;

      const botPing =
        Date.now() - startTime;

      // ==========================================
      // 🇧🇩 BANGLADESH TIME
      // ==========================================

      const bangladeshTime =
        new Date().toLocaleString(
          "en-US",
          {
            timeZone: "Asia/Dhaka",
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          }
        );

      // ==========================================
      // 🖼️ MEDIA BAN CHECK
      // ==========================================

      let mediaBan = false;

      try {

        mediaBan =
          (
            await threadsData.get(
              event.threadID,
              "mediaBan"
            )
          ) || false;

      } catch (e) {

        mediaBan = false;

      }

      const mediaStatus =
        mediaBan
          ? "🚫 Restricted"
          : "✅ Active";

      // ==========================================
      // 📋 FULL SYSTEM DASHBOARD
      // ==========================================

      const dashboard = `
╭─❒ ${bold("NADU X BOT UPTIME")}
│ 🕒 ${days}d ${hours}h ${minutes}m ${seconds}s
╰───────────────❒

╭─❒ ${bold("RESOURCE USAGE")}
│ 📟 RAM: [${ramBar}] ${memPercentage}%
│ 📥 ${usedMemoryGB}GB / ${totalMemoryGB}GB
│ 🛡️ CPU: ${cpuModel}
│ ⚡ Load: ${os.loadavg()[0].toFixed(2)}
╰───────────────❒

╭─❒ ${bold("BOT STATUS")}
│ 🚀 Ping: ${botPing}ms
│ 📦 Node: ${nodeVersion}
│ 👥 Users: ${users.length}
│ 🏘️ Groups: ${groups.length}
╰───────────────❒

╭─❒ ${bold("SECURITY & TIME")}
│ 🖼️ Media: ${mediaStatus}
│ 📅 ${bangladeshTime}
╰───────────────❒

✨ ${bold("Status:")} All systems are operational.
🎬 Random Video: ${randomVideo ? "Selected" : "Not Available"}

Created by: ${this.config.author}
`;

      // ==========================================
      // 🔄 LOADING STATUS
      // ==========================================

      const loadingFrames = [
        "『 ▒▒▒▒▒▒▒▒▒▒ 』 0%\n🔍 System Finding...",
        "『 ██▒▒▒▒▒▒▒▒ 』 25%\n🔎 System Checking...",
        "『 █████▒▒▒▒▒ 』 50%\n⚙️ System Processing...",
        "『 ███████▒▒▒ 』 75%\n📊 System Loading...",
        "『 ██████████ 』 100%\n✅ System Ready!"
      ];

      const sleep = ms =>
        new Promise(resolve =>
          setTimeout(resolve, ms)
        );

      // ==========================================
      // 🚀 SEND FIRST LOADING MESSAGE
      // ==========================================

      let loadingMessage =
        await message.reply(
          loadingFrames[0]
        );

      // ==========================================
      // 🔄 UPDATE LOADING STATUS
      // ==========================================

      for (
        let i = 1;
        i < loadingFrames.length;
        i++
      ) {

        await sleep(700);

        try {

          await api.editMessage(
            loadingFrames[i],
            loadingMessage.messageID
          );

        } catch (editError) {

          console.error(
            "Loading edit error:",
            editError
          );

        }
      }

      // ==========================================
      // ⏳ SMALL DELAY AFTER 100%
      // ==========================================

      await sleep(500);

      // ==========================================
      // 🗑️ DELETE LOADING MESSAGE
      // ==========================================

      try {

        await api.unsendMessage(
          loadingMessage.messageID
        );

      } catch (deleteError) {

        console.error(
          "Loading delete error:",
          deleteError
        );

      }

      // ==========================================
      // 🎬 SEND FULL SYSTEM + RANDOM VIDEO
      // ==========================================

      if (randomVideo) {

        try {

          // ==========================================
          // 📁 CREATE CACHE DIRECTORY
          // ==========================================

          const tempDir =
            path.join(
              __dirname,
              "cache"
            );

          await fs.ensureDir(
            tempDir
          );

          // ==========================================
          // 🎥 TEMP VIDEO PATH
          // ==========================================

          const videoPath =
            path.join(
              tempDir,
              `uptime_${Date.now()}.mp4`
            );

          // ==========================================
          // ⬇️ DOWNLOAD VIDEO
          // ==========================================

          const response =
            await axios({
              method: "GET",
              url: randomVideo,
              responseType: "stream",
              timeout: 30000
            });

          const writer =
            fs.createWriteStream(
              videoPath
            );

          response.data.pipe(
            writer
          );

          // ==========================================
          // ⏳ WAIT FOR DOWNLOAD
          // ==========================================

          await new Promise(
            (resolve, reject) => {

              writer.on(
                "finish",
                resolve
              );

              writer.on(
                "error",
                reject
              );

            }
          );

          // ==========================================
          // 📤 SEND DASHBOARD + VIDEO
          // ==========================================

          await message.reply({
            body: dashboard,
            attachment:
              fs.createReadStream(
                videoPath
              )
          });

          // ==========================================
          // 🗑️ DELETE TEMP VIDEO
          // ==========================================

          setTimeout(
            async () => {

              try {

                await fs.remove(
                  videoPath
                );

              } catch (e) {}

            },
            10000
          );

        } catch (videoError) {

          console.error(
            "Uptime2 video error:",
            videoError
          );

          // ==========================================
          // ⚠️ VIDEO FAILED
          // ==========================================

          await message.reply(
            dashboard +
            "\n\n⚠️ Video could not be loaded."
          );
        }

      } else {

        // ==========================================
        // ⚠️ NO VIDEO
        // ==========================================

        await message.reply(
          dashboard +
          "\n\n⚠️ No video link has been added yet."
        );

      }

    } catch (err) {

      console.error(
        "Uptime2 Error:",
        err
      );

      return message.reply(
        "❌ Error: System data fetch failed."
      );

    }
  }
};
