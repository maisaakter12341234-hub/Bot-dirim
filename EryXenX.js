/**
 * @author NTKhang
 * Official source: https://github.com/ntkhang03/Goat-Bot-V2
 */

process.on('unhandledRejection', error => {
    const log = global.utils?.log;
    if (log) log.err("UNHANDLED", "Unhandled promise rejection", error);
    else console.error(error);
});

process.on('uncaughtException', error => {
    const log = global.utils?.log;
    if (log) log.err("UNCAUGHT", "Uncaught exception", error);
    else console.error(error);
});

const axios = require("axios");
const fs = require("fs-extra");
const nodemailer = require("nodemailer");
const { execSync } = require('child_process');
const log = require('./logger/log.js');
const path = require("path");

process.env.BLUEBIRD_W_FORGOTTEN_RETURN = 0;

function validJSON(pathDir) {
    try {
        if (!fs.existsSync(pathDir)) {
            throw new Error(`File "${pathDir}" not found`);
        }

        execSync(`npx jsonlint "${pathDir}"`, { stdio: 'pipe' });
        return true;
    }
    catch (err) {
        let msgError = err.message;
        msgError = msgError.split("\n").slice(1).join("\n");
        const indexPos = msgError.indexOf("    at");
        msgError = msgError.slice(
            0,
            indexPos !== -1 ? indexPos - 1 : msgError.length
        );
        throw new Error(msgError);
    }
}

const { NODE_ENV } = process.env;

// FIXED CONFIG PATHS FOR RENDER
const dirConfig = path.join(__dirname, "config.json");
const dirConfigCommands = path.join(__dirname, "configCommands.json");
const dirAccount = path.join(__dirname, "account.txt");

// CHECK CONFIG FILES
for (const pathDir of [dirConfig, dirConfigCommands]) {
    try {
        validJSON(pathDir);
    }
    catch (err) {
        log.error(
            "CONFIG",
            `Invalid JSON file "${path.basename(pathDir)}":\n${err.message}\nPlease fix it and restart bot`
        );
        process.exit(1);
    }
}

const config = require(dirConfig);

if (
    config.whiteListMode?.whiteListIds &&
    Array.isArray(config.whiteListMode.whiteListIds)
) {
    config.whiteListMode.whiteListIds =
        config.whiteListMode.whiteListIds.map(id => id.toString());
}

const configCommands = require(dirConfigCommands);

global.GoatBot = {
    startTime: Date.now() - process.uptime() * 1000,
    commands: new Map(),
    eventCommands: new Map(),
    commandFilesPath: [],
    eventCommandsFilesPath: [],
    aliases: new Map(),
    onFirstChat: [],
    onChat: [],
    onEvent: [],
    onReply: new Map(),
    onReaction: new Map(),
    onAnyEvent: [],
    config,
    configCommands,
    envCommands: {},
    envEvents: {},
    envGlobal: {},
    reLoginBot: function () {},
    Listening: null,
    oldListening: [],
    callbackListenTime: {},
    storage5Message: [],
    fcaApi: null,
    botID: null
};

global.db = {
    allThreadData: [],
    allUserData: [],
    allDashBoardData: [],
    allGlobalData: [],

    threadModel: null,
    userModel: null,
    dashboardModel: null,
    globalModel: null,

    threadsData: null,
    usersData: null,
    dashBoardData: null,
    globalData: null,

    receivedTheFirstMessage: {}
};

global.client = {
    dirConfig,
    dirConfigCommands,
    dirAccount,
    countDown: {},
    cache: {},
    database: {
        creatingThreadData: [],
        creatingUserData: [],
        creatingDashBoardData: [],
        creatingGlobalData: []
    },
    commandBanned: configCommands.commandBanned
};

const utils = require("./utils.js");
global.utils = utils;

const { colors } = utils;

global.temp = {
    createThreadData: [],
    createUserData: [],
    createThreadDataError: [],
    filesOfGoogleDrive: {
        arraybuffer: {},
        stream: {},
        fileNames: {}
    },
    contentScripts: {
        cmds: {},
        events: {}
    }
};

// WATCH AND RELOAD CONFIG
const watchAndReloadConfig = (dir, type, prop, logName) => {
    let lastModified = fs.statSync(dir).mtimeMs;
    let isFirstModified = true;

    fs.watch(dir, (eventType) => {
        if (eventType === type) {
            const oldConfig = global.GoatBot[prop];

            setTimeout(() => {
                try {
                    if (isFirstModified) {
                        isFirstModified = false;
                        return;
                    }

                    if (lastModified === fs.statSync(dir).mtimeMs) {
                        return;
                    }

                    global.GoatBot[prop] = JSON.parse(
                        fs.readFileSync(dir, 'utf-8')
                    );

                    log.success(
                        logName,
                        `Reloaded ${dir.replace(process.cwd(), "")}`
                    );
                }
                catch (err) {
                    log.warn(
                        logName,
                        `Can't reload ${dir.replace(process.cwd(), "")}`
                    );
                    global.GoatBot[prop] = oldConfig;
                }
                finally {
                    lastModified = fs.statSync(dir).mtimeMs;
                }
            }, 200);
        }
    });
};

watchAndReloadConfig(
    dirConfigCommands,
    'change',
    'configCommands',
    'CONFIG COMMANDS'
);

watchAndReloadConfig(
    dirConfig,
    'change',
    'config',
    'CONFIG'
);

global.GoatBot.envGlobal = global.GoatBot.configCommands.envGlobal;
global.GoatBot.envCommands = global.GoatBot.configCommands.envCommands;
global.GoatBot.envEvents = global.GoatBot.configCommands.envEvents;

// LOAD LANGUAGE
const getText = global.utils.getText;

// AUTO RESTART
if (config.autoRestart) {
    const time = config.autoRestart.time;

    if (!isNaN(time) && time > 0) {
        utils.log.info(
            "AUTO RESTART",
            getText("Goat", "autoRestart1", utils.convertTime(time, true))
        );

        setTimeout(() => {
            utils.log.info("AUTO RESTART", "Restarting...");
            process.exit(2);
        }, time);
    }
    else if (
        typeof time == "string" &&
        time.match(/^((((\d+,)+\d+|\d+(\/|-|#)\d+|\d+L?|\*(\/\d+)?|L(-\d+)?|\?|[A-Z]{3}(-[A-Z]{3})?) ?){5,7})$/gmi)
    ) {
        utils.log.info("AUTO RESTART", getText("Goat", "autoRestart2", time));

        const cron = require("node-cron");

        cron.schedule(time, () => {
            utils.log.info("AUTO RESTART", "Restarting...");
            process.exit(2);
        });
    }
}

// LOGIN
(async () => {
    require(
        `./bot/login/login${NODE_ENV === 'development' ? '.dev.js' : '.js'}`
    );
})();
