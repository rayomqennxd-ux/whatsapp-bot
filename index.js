const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');

// Web server
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('WhatsApp Bot is running!');
});

app.listen(port, () => {
    console.log(`Web server listening on port ${port}`);
});

// WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

const MY_NUMBER = '543548411538@c.us';

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('Scan the QR code above with your WhatsApp app.');
});

client.on('ready', () => {
    console.log('WhatsApp Bot is ready and connected! 😎');
});

client.on('message', async (msg) => {
    if (msg.from !== MY_NUMBER) {
        console.log(`[IGNORED] Message from ${msg.from}: ${msg.body}`);
        return;
    }

    const command = msg.body.trim().toLowerCase();

    if (command === '/ping') {
        await msg.reply('Bot is active 😎');
    }

    else if (command === '/menu') {
        const menuText = `*Available Commands:*\n\n/menu - Show this menu\n/ping - Check if bot is active\n/s - Convert an image into a sticker (send with image or reply to an image)`;
        await msg.reply(menuText);
    }

    else if (command === '/s') {
        let media = null;

        if (msg.hasMedia) {
            media = await msg.downloadMedia();
        } else if (msg.hasQuotedMsg) {
            const quotedMsg = await msg.getQuotedMessage();
            if (quotedMsg.hasMedia) {
                media = await quotedMsg.downloadMedia();
            }
        }

        if (media) {
            try {
                await msg.reply(media, undefined, { sendMediaAsSticker: true });
            } catch (error) {
                console.error('Error sending sticker:', error);
                await msg.reply('Failed to create sticker.');
            }
        } else {
            await msg.reply('Please send an image with the caption /s');
        }
    }
});

client.initialize();
