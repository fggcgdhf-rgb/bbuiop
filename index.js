// ===== PHONE LIFESTYLE EXTENSION FOR SILLYTAVERN =====
// Version 2.0 - Fixed: No ES Modules, Self-contained IIFE

(function () {
    'use strict';

    const BG_IMAGE = 'https://files.catbox.moe/0f9bl8.jpeg';
    const FAB_IMAGE = 'https://files.catbox.moe/ias815.jpeg';

    // ===== STATE =====
    const state = {
        fab: { x: window.innerWidth - 80, y: 300 },
        currentApp: null,
        perChar: {},
        globalPet: { type: null, emoji: '', name: '', hunger: 80, happy: 75, energy: 70, clean: 90, speech: 'สวัสดี!' },
        musicPlaylist: [],
        musicIdx: 0,
        musicPlaying: false,
    };

    // ===== CONTEXT HELPERS =====
    function getCharId() {
        try {
            if (typeof SillyTavern !== 'undefined' && SillyTavern.getContext) {
                const ctx = SillyTavern.getContext();
                return String(ctx?.characterId ?? ctx?.groupId ?? '__default__');
            }
            if (typeof getContext !== 'undefined') {
                const ctx = getContext();
                return String(ctx?.characterId ?? ctx?.groupId ?? '__default__');
            }
        } catch (e) {}
        return '__default__';
    }

    function getCharName() {
        try {
            if (typeof SillyTavern !== 'undefined' && SillyTavern.getContext) return SillyTavern.getContext()?.name2 || 'ตัวละคร';
            if (typeof getContext !== 'undefined') return getContext()?.name2 || 'ตัวละคร';
        } catch (e) {}
        return 'ตัวละคร';
    }

    function fmtTime() { return new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }); }
    function fmtDate() { return new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }); }

    function getCS(charId) {
        if (!state.perChar[charId]) state.perChar[charId] = seedChar();
        return state.perChar[charId];
    }

    function seedChar() {
        const name = getCharName();
        return {
            ig: {
                posts: [{ id: 'p1', user: name, avatar: '🌟', emoji: '📸', caption: 'สวัสดีทุกคนนะ~ ✨', likes: 42, likedByUser: false, bookmarked: false, comments: [{ user: 'npc_มาย', avatar: '🌸', text: 'สวยมาก! 😍', time: fmtTime() }], time: fmtTime() }],
                stories: [{ user: name, avatar: '🌟', seen: false, content: '🌟' }, { user: 'npc_มาย', avatar: '🌸', seen: false, content: '🌸' }],
                dms: {}, follows: {}, notifications: [],
            },
            line: { chats: {} },
            twitter: { tweets: [{ id: 't1', user: name, handle: '@' + name.toLowerCase().replace(/\s/g,''), avatar: '🌟', text: 'สวัสดีโลก! ✨ #เริ่มต้นใหม่', likes: 12, retweets: 3, replies: 1, liked: false, retweeted: false, time: fmtTime() }] },
            tiktok: { videos: [{ id: 'v1', user: name, avatar: '🌟', desc: 'คลิปแรก! 🎵', emoji: '🎶', likes: 88, comments: 5, shares: 2, likedByUser: false }, { id: 'v2', user: 'npc_มาย', avatar: '🌸', desc: 'วันนี้สนุกมาก ☀️', emoji: '✨', likes: 312, comments: 14, shares: 8, likedByUser: false }] },
            bank: { balance: 10000, transactions: [{ id: 'tx1', name: 'รายรับ: เงินเดือน', amount: 15000, type: 'income', date: fmtDate(), emoji: '💼', bg: '#e8f5e9' }, { id: 'tx2', name: 'ค่าอาหาร', amount: -250, type: 'expense', date: fmtDate(), emoji: '🍜', bg: '#fff3e0' }] },
            notes: [{ id: 'n1', title: 'บันทึกแรก', body: 'เริ่มต้นการผจญภัยใหม่... 📖', date: fmtDate() }],
        };
    }

    // ===== INJECT CSS =====
    function injectCSS() {
        if (document.getElementById('phone-ext-css')) return;
        const s = document.createElement('style');
        s.id = 'phone-ext-css';
        s.textContent = `
#phone-fab{position:fixed!important;width:62px!important;height:62px!important;border-radius:50%!important;cursor:grab!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important;box-shadow:0 4px 20px rgba(0,0,0,.55),0 0 0 3px rgba(255,255,255,.18)!important;user-select:none!important;background:#1a1a2e!important;transition:transform .2s,box-shadow .2s!important;}
#phone-fab:hover{transform:scale(1.08)!important;box-shadow:0 6px 28px rgba(0,0,0,.65),0 0 0 3px rgba(255,255,255,.3)!important;}
#phone-fab img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;pointer-events:none!important;display:block!important;}
#phone-fab .fab-fb{font-size:28px;display:none;}
#phone-fab-badge{position:absolute!important;top:1px!important;right:1px!important;background:#ff3b3b!important;color:#fff!important;font-size:9px!important;font-weight:700!important;width:16px!important;height:16px!important;border-radius:50%!important;display:none!important;align-items:center!important;justify-content:center!important;border:2px solid #fff!important;z-index:2!important;}
#phone-fab-badge.show{display:flex!important;}
#phone-toast{position:fixed!important;top:20px!important;right:16px!important;background:rgba(14,14,26,.97)!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:16px!important;padding:12px 16px!important;z-index:2147483646!important;display:flex!important;align-items:center!important;gap:10px!important;color:#fff!important;font-family:'Segoe UI',sans-serif!important;box-shadow:0 8px 32px rgba(0,0,0,.5)!important;min-width:240px!important;max-width:300px!important;transform:translateX(120%)!important;transition:transform .35s cubic-bezier(.34,1.56,.64,1)!important;}
#phone-toast.show{transform:translateX(0)!important;}
#phone-toast .ti{font-size:22px;}#phone-toast .tb{flex:1;}#phone-toast .ta{font-size:10px;color:#aaa;margin-bottom:2px;}#phone-toast .tm{font-size:13px;font-weight:500;}#phone-toast .tc{cursor:pointer;font-size:16px;color:#888;background:none;border:none;padding:0;}
#phone-menu{position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;z-index:2147483645!important;display:none!important;align-items:center!important;justify-content:center!important;pointer-events:auto!important;}
#phone-menu.open{display:flex!important;}
#phone-menu-bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:brightness(.45) blur(3px);}
#phone-menu-card{position:relative;z-index:1;cursor:move;background:rgba(8,8,20,.93);border:1px solid rgba(255,255,255,.1);border-radius:28px;padding:28px 22px 22px;backdrop-filter:blur(20px);box-shadow:0 20px 60px rgba(0,0,0,.7);width:290px;display:flex;flex-direction:column;align-items:center;gap:18px;}
#phone-menu-title{color:rgba(255,255,255,.5);font-size:11px;letter-spacing:.15em;font-family:'Segoe UI',sans-serif;text-transform:uppercase;}
#phone-menu-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;}
.pmenu-item{display:flex;flex-direction:column;align-items:center;gap:7px;padding:16px 8px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);cursor:pointer;color:#fff;font-family:'Segoe UI',sans-serif;font-size:13px;transition:background .2s,transform .15s;}
.pmenu-item:hover{background:rgba(255,255,255,.13);transform:scale(1.04);}
.pmenu-icon{font-size:30px;}
#phone-menu-close{position:absolute;top:12px;right:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#fff;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;}
#phone-menu-close:hover{background:rgba(255,80,80,.3);}
#phone-screen{position:fixed!important;inset:0!important;z-index:2147483644!important;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.82);backdrop-filter:blur(8px);}
#phone-screen.open{display:flex!important;}
#phone-frame{width:min(390px,96vw);height:min(844px,96vh);background:#000;border-radius:44px;border:7px solid #1c1c1c;position:relative;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.9),inset 0 0 0 1px rgba(255,255,255,.05);}
.pnotch{position:absolute;top:0;left:50%;transform:translateX(-50%);width:120px;height:28px;background:#000;border-radius:0 0 18px 18px;z-index:5;}
#psbar{height:44px;background:#000;display:flex;align-items:center;justify-content:space-between;padding:0 20px;color:#fff;font-size:12px;font-weight:600;font-family:'Segoe UI',sans-serif;flex-shrink:0;}
#pcontent{flex:1;overflow:hidden;position:relative;background:#000;}
#phome{width:100%;height:100%;overflow-y:auto;background:linear-gradient(160deg,#0f0c29,#302b63 60%,#24243e);display:flex;flex-direction:column;padding:10px 16px 80px;}
.htime{text-align:center;color:#fff;font-size:52px;font-weight:200;margin:16px 0 4px;font-family:'Segoe UI',sans-serif;}
.hdate{text-align:center;color:rgba(255,255,255,.65);font-size:14px;margin-bottom:26px;font-family:'Segoe UI',sans-serif;}
.agrid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;}
.aicon{display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;color:#fff;font-size:11px;font-family:'Segoe UI',sans-serif;}
.aimg{width:58px;height:58px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:27px;box-shadow:0 4px 12px rgba(0,0,0,.4);position:relative;}
.abdg{position:absolute;top:-4px;right:-4px;background:#ff3b3b;color:#fff;font-size:8px;font-weight:700;width:16px;height:16px;border-radius:50%;display:none;align-items:center;justify-content:center;border:2px solid #000;}
.abdg.on{display:flex!important;}
.ai-ig{background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045);}
.ai-ln{background:#06c755;}
.ai-mu{background:linear-gradient(135deg,#1db954,#191414);}
.ai-bk{background:linear-gradient(135deg,#005baa,#00a3e0);}
.ai-tw{background:#000;border:1px solid #333;}
.ai-tk{background:linear-gradient(135deg,#010101,#69C9D0 200%);border:1px solid #333;}
#phomebtn{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);width:120px;height:5px;background:rgba(255,255,255,.28);border-radius:3px;cursor:pointer;z-index:10;}
#pclosebtn{position:absolute;top:14px;right:14px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.15);color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:16px;z-index:100;display:flex;align-items:center;justify-content:center;}
#appview{position:absolute;inset:0;display:none;flex-direction:column;}
#appview.open{display:flex!important;}
#apptbar{height:50px;display:flex;align-items:center;padding:0 12px;gap:10px;flex-shrink:0;border-bottom:1px solid rgba(255,255,255,.07);}
#appback{background:none;border:none;color:#fff;font-size:24px;cursor:pointer;padding:4px 6px;line-height:1;}
#apptitle{color:#fff;font-weight:700;font-size:15px;font-family:'Segoe UI',sans-serif;}
#appbody{flex:1;overflow-y:auto;overflow-x:hidden;position:relative;}

/* IG */
.ig-tbar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#000;}
.ig-logo{color:#fff;font-size:21px;font-weight:800;font-family:Georgia,serif;}
.ig-icons{display:flex;gap:16px;font-size:22px;color:#fff;}
.ig-icons span{cursor:pointer;}
.ig-srow{display:flex;gap:12px;padding:10px 12px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid #111;}
.ig-srow::-webkit-scrollbar{display:none;}
.ig-swrap{display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;cursor:pointer;}
.ig-sring{width:60px;height:60px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#fd1d1d,#fcb045,#833ab4);}
.ig-sring.seen{background:#444;}
.ig-sav{width:100%;height:100%;border-radius:50%;background:#222;border:3px solid #000;display:flex;align-items:center;justify-content:center;font-size:22px;}
.ig-sname{color:#fff;font-size:10px;font-family:'Segoe UI',sans-serif;max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ig-post{border-bottom:1px solid #111;}
.ig-phead{display:flex;align-items:center;gap:10px;padding:10px 12px;}
.ig-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;}
.ig-uname{color:#fff;font-weight:600;font-size:13px;font-family:'Segoe UI',sans-serif;cursor:pointer;}
.ig-pimg{width:100%;aspect-ratio:1;background:#111;display:flex;align-items:center;justify-content:center;font-size:64px;cursor:pointer;}
.ig-pacts{display:flex;gap:14px;padding:8px 12px 4px;font-size:22px;}
.ig-pacts span{cursor:pointer;transition:transform .12s;}
.ig-pacts span:hover{transform:scale(1.2);}
.ig-plikes{color:#fff;font-size:13px;font-weight:600;padding:0 12px 3px;font-family:'Segoe UI',sans-serif;}
.ig-pcap{color:#fff;font-size:13px;padding:0 12px 6px;font-family:'Segoe UI',sans-serif;line-height:1.4;}
.ig-pcap b{font-weight:700;cursor:pointer;}
.ig-vcmt{color:#666;font-size:12px;padding:0 12px 8px;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.ig-cmts{display:none;}
.ig-citem{display:flex;gap:8px;padding:3px 12px;color:#fff;font-size:12px;font-family:'Segoe UI',sans-serif;}
.ig-cuser{font-weight:700;flex-shrink:0;}
.ig-cbar{display:flex;gap:8px;align-items:center;padding:8px 12px;border-top:1px solid #111;}
.ig-cinp{flex:1;background:#1a1a1a;border:none;border-radius:20px;padding:7px 12px;color:#fff;font-size:12px;outline:none;font-family:'Segoe UI',sans-serif;}
.ig-csend{background:none;border:none;color:#0095f6;font-size:13px;font-weight:600;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.ig-compose{display:flex;gap:8px;align-items:center;padding:10px 12px;border-top:1px solid #1a1a1a;background:#000;flex-shrink:0;}
.ig-compose input{flex:1;background:#1a1a1a;border:none;border-radius:20px;padding:8px 14px;color:#fff;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}
.ig-compose button{background:none;border:none;color:#0095f6;font-size:14px;font-weight:600;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.oscreen{position:absolute;inset:0;background:#000;display:none;flex-direction:column;z-index:3;}
.oscreen.open{display:flex!important;}
.ohead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #1a1a1a;flex-shrink:0;}
.obk{cursor:pointer;color:#fff;font-size:24px;background:none;border:none;line-height:1;}
.dmsgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px;}
.dbbl{max-width:75%;padding:8px 12px;border-radius:18px;font-size:13px;font-family:'Segoe UI',sans-serif;line-height:1.4;word-break:break-word;}
.dout{background:#0095f6;color:#fff;align-self:flex-end;border-bottom-right-radius:4px;}
.din{background:#1a1a1a;color:#fff;align-self:flex-start;border-bottom-left-radius:4px;}
.dbar{display:flex;gap:8px;align-items:center;padding:10px 12px;border-top:1px solid #1a1a1a;background:#000;flex-shrink:0;}
.dbar input{flex:1;background:#1a1a1a;border:none;border-radius:20px;padding:8px 14px;color:#fff;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}
.dbar button{background:none;border:none;color:#0095f6;font-size:14px;font-weight:600;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.pview{position:absolute;inset:0;background:#000;display:none;flex-direction:column;z-index:4;overflow-y:auto;}
.pview.open{display:flex!important;}
.phead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #1a1a1a;position:sticky;top:0;background:#000;z-index:2;}
.pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;}
.pcell{aspect-ratio:1;background:#1a1a1a;display:flex;align-items:center;justify-content:center;font-size:28px;cursor:pointer;}
.flwbtn{padding:8px 0;border-radius:8px;border:1px solid #444;background:#1a1a1a;color:#fff;font-weight:600;font-size:14px;cursor:pointer;font-family:'Segoe UI',sans-serif;width:100%;transition:background .2s;}
.flwbtn.on{background:#0095f6;border-color:#0095f6;}
.stview{position:absolute;inset:0;background:#111;display:none;flex-direction:column;z-index:5;}
.stview.open{display:flex!important;}
.stprog{height:3px;background:#333;flex-shrink:0;}
.stfill{height:100%;background:#fff;width:0%;transition:width 5s linear;}
.stcontent{flex:1;display:flex;align-items:center;justify-content:center;font-size:90px;}
.stbar{padding:14px;display:flex;gap:8px;align-items:center;}
.streply{flex:1;background:transparent;border:1px solid rgba(255,255,255,.3);border-radius:20px;padding:8px 14px;color:#fff;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}

/* LINE */
.ln-tbar{background:#00b300;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;}
.ln-tbar-t{color:#fff;font-weight:700;font-size:17px;font-family:'Segoe UI',sans-serif;}
.ln-item{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #2a2a2a;cursor:pointer;}
.ln-item:hover{background:#252525;}
.ln-av{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;}
.ln-name{color:#fff;font-weight:600;font-size:14px;font-family:'Segoe UI',sans-serif;}
.ln-prev{color:#888;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:'Segoe UI',sans-serif;}
.ln-time{color:#666;font-size:11px;font-family:'Segoe UI',sans-serif;}
.ln-cscr{position:absolute;inset:0;display:none;flex-direction:column;z-index:3;}
.ln-cscr.open{display:flex!important;}
.ln-chdr{background:#00b300;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-shrink:0;}
.ln-chdr button{background:none;border:none;color:#fff;font-size:24px;cursor:pointer;line-height:1;}
.ln-cname{color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;font-size:14px;}
.ln-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#e5ddd5;}
.lbbl{max-width:72%;padding:8px 12px;border-radius:16px;font-size:13px;font-family:'Segoe UI',sans-serif;line-height:1.5;box-shadow:0 1px 2px rgba(0,0,0,.1);word-break:break-word;}
.lout{background:#c7f0c7;color:#1a1a1a;align-self:flex-end;}
.lin{background:#fff;color:#1a1a1a;align-self:flex-start;}
.lstk{font-size:46px!important;background:none!important;box-shadow:none!important;padding:0!important;}
.ln-ibar{background:#fff;padding:8px 10px;display:flex;gap:6px;align-items:center;border-top:1px solid #ddd;flex-shrink:0;position:relative;}
.ln-ibar input{flex:1;border:1px solid #ddd;border-radius:20px;padding:8px 14px;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}
.ln-ibar .lsend{background:#06c755;border:none;color:#fff;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;}
.licbtn{background:none;border:none;font-size:20px;cursor:pointer;color:#888;}
.stkpick{position:absolute;bottom:54px;left:0;right:0;background:#fff;border-top:1px solid #ddd;padding:12px;display:none;z-index:10;}
.stkpick.open{display:block!important;}
.stkgrid{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;}
.stkopt{font-size:32px;cursor:pointer;}

/* MUSIC */
.mu-art{width:170px;height:170px;border-radius:12px;margin:18px auto 12px;background:linear-gradient(135deg,#1db954,#191414);display:flex;align-items:center;justify-content:center;font-size:58px;box-shadow:0 16px 40px rgba(0,0,0,.6);}
.mu-title{color:#fff;font-size:17px;font-weight:700;font-family:'Segoe UI',sans-serif;text-align:center;padding:0 20px;}
.mu-artist{color:#b3b3b3;font-size:13px;font-family:'Segoe UI',sans-serif;text-align:center;margin-top:3px;}
.mu-pwrap{padding:14px 20px 6px;}
.mu-pbar{width:100%;height:4px;background:#404040;border-radius:2px;}
.mu-pfill{height:100%;background:#fff;border-radius:2px;width:0%;}
.mu-times{display:flex;justify-content:space-between;color:#b3b3b3;font-size:11px;margin-top:4px;font-family:'Segoe UI',sans-serif;}
.mu-ctrl{display:flex;align-items:center;justify-content:space-around;padding:14px 20px;}
.mu-btn{background:none;border:none;color:#b3b3b3;font-size:20px;cursor:pointer;padding:8px;}
.mu-btn:hover{color:#fff;}
.mu-pbtn{font-size:28px;color:#fff;}
.mu-vol{padding:0 20px;display:flex;align-items:center;gap:10px;}
.mu-vol input{flex:1;accent-color:#fff;}
.mu-list{padding:0 14px;}
.mu-ltitle{color:#fff;font-weight:700;font-size:13px;margin:12px 0 8px;font-family:'Segoe UI',sans-serif;}
.mu-item{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #2a2a2a;cursor:pointer;}
.mu-item.cur .mit{color:#1db954;}
.mith{width:40px;height:40px;border-radius:6px;background:#2a2a2a;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}
.mit{color:#fff;font-size:13px;font-family:'Segoe UI',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.mia{color:#b3b3b3;font-size:11px;font-family:'Segoe UI',sans-serif;}
.mirm{color:#666;font-size:16px;cursor:pointer;margin-left:auto;}
.mu-addbtn{margin:14px;width:calc(100% - 28px);padding:12px;background:#1db954;border:none;border-radius:24px;color:#fff;font-size:14px;font-weight:700;cursor:pointer;font-family:'Segoe UI',sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;}
.ytov{position:absolute;inset:0;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;z-index:5;padding:20px;}
.ytov.open{display:flex!important;}
.ytbox{background:#212121;border-radius:18px;padding:20px;width:100%;display:flex;flex-direction:column;gap:10px;}
.ytbox h4{color:#fff;margin:0;font-family:'Segoe UI',sans-serif;}
.ytbox input{background:#303030;border:none;border-radius:10px;padding:10px 14px;color:#fff;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}
.ytbox input::placeholder{color:#666;}
.ytbtns{display:flex;gap:8px;}
.ytbtns button{flex:1;padding:10px;border-radius:10px;border:none;font-size:13px;font-weight:600;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.ytadd{background:#1db954;color:#fff;}
.ytcancel{background:#303030;color:#fff;}
#ytpc{width:100%;display:none;padding:0 14px 8px;}
#ytpc iframe{width:100%;height:200px;border-radius:10px;border:none;}

/* BANK */
.bk-hdr{background:linear-gradient(135deg,#005baa,#00a3e0);padding:24px 20px 50px;color:#fff;}
.bk-htitle{font-size:12px;opacity:.8;font-family:'Segoe UI',sans-serif;}
.bk-bal{font-size:34px;font-weight:700;font-family:'Segoe UI',sans-serif;margin:4px 0;}
.bk-sub{font-size:11px;opacity:.7;font-family:'Segoe UI',sans-serif;}
.bk-card{background:#fff;margin:-22px 14px 12px;border-radius:16px;box-shadow:0 4px 16px rgba(0,0,0,.12);padding:14px;}
.bk-qa{display:flex;justify-content:space-around;}
.bk-qbtn{display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;}
.bk-qico{width:44px;height:44px;border-radius:50%;background:#e8f4ff;display:flex;align-items:center;justify-content:center;font-size:18px;}
.bk-qlbl{font-size:10px;color:#666;font-family:'Segoe UI',sans-serif;}
.bk-sec{color:#333;font-weight:700;font-size:13px;padding:10px 14px 6px;font-family:'Segoe UI',sans-serif;}
.bk-tx{display:flex;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid #f0f0f0;background:#fff;}
.bk-tico{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;}
.bk-tname{font-size:13px;font-weight:600;color:#222;font-family:'Segoe UI',sans-serif;}
.bk-tdate{font-size:10px;color:#888;font-family:'Segoe UI',sans-serif;}
.bk-tamt{font-size:13px;font-weight:700;font-family:'Segoe UI',sans-serif;}
.bk-tamt.income{color:#00a020;}.bk-tamt.expense{color:#c00;}
.bk-modal{position:absolute;inset:0;background:#fff;display:none;flex-direction:column;z-index:5;}
.bk-modal.open{display:flex!important;}
.bk-mhdr{background:#005baa;color:#fff;padding:14px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px;font-family:'Segoe UI',sans-serif;flex-shrink:0;}
.bk-mhdr button{background:none;border:none;color:#fff;font-size:22px;cursor:pointer;}
.bk-mbody{flex:1;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;}
.bkf label{display:block;font-size:12px;color:#666;margin-bottom:4px;font-family:'Segoe UI',sans-serif;}
.bkf input,.bkf select{width:100%;border:1px solid #ddd;border-radius:10px;padding:10px 12px;font-size:14px;outline:none;font-family:'Segoe UI',sans-serif;box-sizing:border-box;}
.bk-cfm{background:#005baa;color:#fff;border:none;border-radius:10px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;margin:14px;font-family:'Segoe UI',sans-serif;}

/* TWITTER */
.tw-tbar{padding:11px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #1e1e1e;}
.tw-tweet{padding:12px 14px;border-bottom:1px solid #1e1e1e;display:flex;gap:10px;}
.tw-av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#1da1f2,#0d6ab0);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;cursor:pointer;}
.tw-name{color:#fff;font-weight:700;font-size:14px;font-family:'Segoe UI',sans-serif;}
.tw-handle{color:#6e767d;font-size:13px;font-family:'Segoe UI',sans-serif;}
.tw-text{color:#fff;font-size:14px;line-height:1.5;font-family:'Segoe UI',sans-serif;margin:4px 0 10px;}
.tw-acts{display:flex;gap:18px;color:#6e767d;font-size:13px;font-family:'Segoe UI',sans-serif;}
.twact{display:flex;align-items:center;gap:4px;cursor:pointer;}.twact:hover{color:#1da1f2;}
.tw-fab{position:absolute;bottom:16px;right:16px;width:50px;height:50px;border-radius:50%;background:#1da1f2;border:none;color:#fff;font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(29,161,242,.4);}
.tw-cmp{position:absolute;inset:0;background:#000;display:none;flex-direction:column;z-index:3;}
.tw-cmp.open{display:flex!important;}
.tw-cmph{padding:12px 14px;border-bottom:1px solid #1e1e1e;display:flex;align-items:center;justify-content:space-between;}
.tw-cmph button{background:none;border:none;color:#fff;cursor:pointer;font-size:18px;}
.twpostbtn{background:#1da1f2!important;color:#fff!important;border:none!important;border-radius:20px!important;padding:6px 16px!important;font-weight:700!important;font-size:14px!important;cursor:pointer!important;font-family:'Segoe UI',sans-serif!important;}
.tw-cmpb{flex:1;padding:14px;display:flex;gap:10px;}
.tw-cmpb textarea{flex:1;background:none;border:none;outline:none;color:#fff;font-size:16px;resize:none;font-family:'Segoe UI',sans-serif;}

/* TIKTOK */
.tk-wrap{height:100%;overflow:hidden;position:relative;}
.tk-con{height:100%;overflow-y:scroll;scroll-snap-type:y mandatory;scrollbar-width:none;}
.tk-con::-webkit-scrollbar{display:none;}
.tk-vitem{height:100%;scroll-snap-align:start;position:relative;background:#111;display:flex;align-items:center;justify-content:center;overflow:hidden;}
.tk-vbg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:90px;opacity:.8;}
.tk-info{position:absolute;bottom:70px;left:0;right:70px;padding:0 14px;color:#fff;font-family:'Segoe UI',sans-serif;}
.tk-user{font-weight:700;font-size:14px;margin-bottom:4px;}
.tk-desc{font-size:13px;line-height:1.4;}
.tk-music{font-size:12px;color:rgba(255,255,255,.8);margin-top:6px;}
.tk-acts{position:absolute;right:10px;bottom:80px;display:flex;flex-direction:column;gap:18px;align-items:center;}
.tkact{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;color:#fff;}
.tkact span:first-child{font-size:28px;}
.tklbl{font-size:11px;font-family:'Segoe UI',sans-serif;}
.tk-topbar{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-around;padding:10px;z-index:3;}
.tk-topbar span{color:rgba(255,255,255,.7);font-size:14px;font-weight:500;font-family:'Segoe UI',sans-serif;cursor:pointer;}
.tk-topbar span.on{color:#fff;font-weight:700;border-bottom:2px solid #fff;padding-bottom:2px;}
.tk-bar{position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.6);padding:10px 12px;display:flex;gap:8px;align-items:center;}
.tk-bar input{flex:1;background:rgba(255,255,255,.1);border:none;border-radius:20px;padding:8px 14px;color:#fff;font-size:13px;outline:none;font-family:'Segoe UI',sans-serif;}
.tk-bar button{background:none;border:none;color:#fff;font-size:22px;cursor:pointer;}

/* PET */
.pet-wrap{padding:14px;display:flex;flex-direction:column;gap:10px;}
.pet-stage{background:rgba(255,255,255,.4);border-radius:22px;height:170px;display:flex;align-items:center;justify-content:center;font-size:80px;border:2px solid rgba(255,255,255,.6);cursor:pointer;}
.petbnc{animation:pb 2s ease-in-out infinite;}
@keyframes pb{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
.pet-speech{background:rgba(255,255,255,.65);border-radius:14px;padding:10px 14px;color:#2d4a2d;font-size:13px;font-family:'Segoe UI',sans-serif;text-align:center;min-height:42px;display:flex;align-items:center;justify-content:center;}
.pet-stats{display:flex;flex-direction:column;gap:7px;}
.psrow{display:flex;align-items:center;gap:8px;color:#2d4a2d;font-size:12px;font-family:'Segoe UI',sans-serif;}
.psrow span:first-child{width:64px;font-weight:600;}
.psbar{flex:1;height:9px;background:rgba(0,0,0,.15);border-radius:5px;overflow:hidden;}
.psfill{height:100%;border-radius:5px;transition:width .4s;}
.sfh{background:#ff9800;}.sfhp{background:#e91e63;}.sfe{background:#4caf50;}.sfc{background:#2196f3;}
.pet-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
.pabtn{background:rgba(255,255,255,.58);border:2px solid rgba(255,255,255,.8);border-radius:12px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;font-size:9px;color:#2d4a2d;font-weight:600;font-family:'Segoe UI',sans-serif;}
.pabtn:hover{background:rgba(255,255,255,.82);}
.paico{font-size:22px;}
.pet-sel{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;}
.psi{display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;padding:12px;background:rgba(255,255,255,.55);border-radius:14px;font-size:11px;color:#2d4a2d;font-weight:600;font-family:'Segoe UI',sans-serif;border:2px solid transparent;}
.psi:hover{border-color:rgba(255,255,255,.9);}
.psiico{font-size:34px;}

/* NOTES */
.nt-hdr{background:#1a1a1a;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;}
.nt-title{color:#fff;font-size:17px;font-weight:700;font-family:'Segoe UI',sans-serif;}
.nt-add{background:#FFD700;border:none;border-radius:50%;width:32px;height:32px;font-size:20px;cursor:pointer;font-weight:700;display:flex;align-items:center;justify-content:center;}
.nt-list{padding:10px 12px;display:flex;flex-direction:column;gap:8px;}
.nt-card{background:#fff;border-radius:12px;padding:12px 14px;box-shadow:0 2px 6px rgba(0,0,0,.07);cursor:pointer;border-left:4px solid #FFD700;}
.nt-ctitle{font-size:13px;font-weight:700;color:#1a1a1a;font-family:'Segoe UI',sans-serif;margin-bottom:4px;}
.nt-cbody{font-size:12px;color:#666;font-family:'Segoe UI',sans-serif;line-height:1.4;}
.nt-cdate{font-size:10px;color:#bbb;font-family:'Segoe UI',sans-serif;margin-top:6px;}
.nt-editor{position:absolute;inset:0;background:#f9f5ef;display:none;flex-direction:column;z-index:5;}
.nt-editor.open{display:flex!important;}
.nt-ehdr{background:#1a1a1a;padding:10px 14px;display:flex;align-items:center;gap:10px;}
.nt-ehdr button{background:none;border:none;color:#fff;font-size:20px;cursor:pointer;}
.ntsave{background:#FFD700;color:#1a1a1a;font-weight:700;font-size:13px;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-family:'Segoe UI',sans-serif;}
.ntdel{color:#ff4444!important;margin-left:auto;}
.nt-tinp{border:none;outline:none;font-size:17px;font-weight:700;color:#1a1a1a;padding:14px 16px;background:transparent;font-family:'Segoe UI',sans-serif;border-bottom:1px solid #eee;width:100%;box-sizing:border-box;}
.nt-binp{flex:1;border:none;outline:none;font-size:14px;color:#333;padding:12px 16px;background:transparent;font-family:'Segoe UI',sans-serif;resize:none;line-height:1.7;width:100%;box-sizing:border-box;}

/* CALL */
.callscr{position:absolute;inset:0;background:linear-gradient(180deg,#1a1a2e,#302b63);display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:40px 20px 50px;z-index:10;}
.callscr.open{display:flex!important;}
.calltop{display:flex;flex-direction:column;align-items:center;gap:12px;}
.callbav{width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;font-size:42px;}
.callname{color:#fff;font-size:23px;font-weight:700;font-family:'Segoe UI',sans-serif;}
.callst{color:rgba(255,255,255,.7);font-size:13px;font-family:'Segoe UI',sans-serif;}
.calldur{color:#4ade80;font-size:17px;font-family:'Segoe UI',sans-serif;font-weight:300;}
.callacts{display:flex;gap:22px;justify-content:center;}
.callbtn{display:flex;flex-direction:column;align-items:center;gap:7px;cursor:pointer;}
.callcirc{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;transition:transform .12s;}
.callcirc:hover{transform:scale(1.1);}
.callend .callcirc{background:#ff3b3b;}
.callmute .callcirc,.callspk .callcirc{background:rgba(255,255,255,.14);}
.calllbl{font-size:10px;color:rgba(255,255,255,.65);font-family:'Segoe UI',sans-serif;}
        `;
        document.head.appendChild(s);
    }

    // ===== TOAST =====
    function showToast(icon, app, msg) {
        const t = document.getElementById('phone-toast');
        if (!t) return;
        t.querySelector('.ti').textContent = icon;
        t.querySelector('.ta').textContent = app;
        t.querySelector('.tm').textContent = msg;
        t.classList.add('show');
        clearTimeout(t._to);
        t._to = setTimeout(() => t.classList.remove('show'), 4000);
        const b = document.getElementById('phone-fab-badge');
        if (b) b.classList.add('show');
    }

    // ===== BUILD UI =====
    function buildToast() {
        if (document.getElementById('phone-toast')) return;
        const el = document.createElement('div');
        el.id = 'phone-toast';
        el.innerHTML = '<div class="ti">📱</div><div class="tb"><div class="ta"></div><div class="tm"></div></div><button class="tc">✕</button>';
        el.querySelector('.tc').addEventListener('click', () => el.classList.remove('show'));
        document.body.appendChild(el);
    }

    function buildFAB() {
        if (document.getElementById('phone-fab')) return;
        const fab = document.createElement('div');
        fab.id = 'phone-fab';
        fab.innerHTML = `<img src="${FAB_IMAGE}" alt="" onload="this.style.display='block';this.nextSibling.style.display='none';" onerror="this.style.display='none';this.nextSibling.style.display='block';" style="display:block;"><span class="fab-fb" style="display:none;">📱</span><div id="phone-fab-badge"></div>`;
        state.fab.x = window.innerWidth - 80; state.fab.y = window.innerHeight - 160; fab.style.cssText = `position:fixed!important;left:${state.fab.x}px;top:${state.fab.y}px;right:auto;bottom:auto;`;
        document.body.appendChild(fab);

        let drag = false, moved = false, ox = 0, oy = 0;
        const down = (cx, cy) => {
            drag = true; moved = false;
            ox = cx - state.fab.x;
            oy = cy - state.fab.y;
            fab.style.cursor = 'grabbing';
        };
        const move = (cx, cy) => {
            if (!drag) return;
            moved = true;
            let x = Math.max(0, Math.min(window.innerWidth - 62, cx - ox));
            let y = Math.max(0, Math.min(window.innerHeight - 62, cy - oy));
            fab.style.left = x + 'px';
            fab.style.top = y + 'px';
            fab.style.right = 'auto';
            fab.style.bottom = 'auto';
            state.fab.x = x;
            state.fab.y = y;
        };
        const up = () => { if (!moved && drag) openMenu(); drag = false; fab.style.cursor = 'grab'; };
        fab.addEventListener('mousedown', e => { down(e.clientX, e.clientY); e.preventDefault(); });
        fab.addEventListener('touchstart', e => { const t0 = e.touches[0]; down(t0.clientX, t0.clientY); e.stopPropagation(); }, { passive: true });
        document.addEventListener('mousemove', e => move(e.clientX, e.clientY));
        document.addEventListener('touchmove', e => {
            if (!drag) return;
            e.preventDefault();
            const t0 = e.touches[0];
            move(t0.clientX, t0.clientY);
        }, { passive: false });
        document.addEventListener('mouseup', up);
        document.addEventListener('touchend', up);
    }

    function buildMenu() {
        if (document.getElementById('phone-menu')) return;
        const el = document.createElement('div');
        el.id = 'phone-menu';
        el.innerHTML = `<div id="phone-menu-bg" style="background-image:url('${BG_IMAGE}')"></div><div id="phone-menu-card"><div id="phone-menu-title">📱 เมนูหลัก</div><div id="phone-menu-grid"><div class="pmenu-item" data-t="phone"><div class="pmenu-icon">📱</div>โทรศัพท์</div><div class="pmenu-item" data-t="pet"><div class="pmenu-icon">🐾</div>สัตว์เลี้ยง</div><div class="pmenu-item" data-t="notes"><div class="pmenu-icon">📝</div>บันทึก</div><div class="pmenu-item" data-t="music"><div class="pmenu-icon">🎵</div>เพลง</div></div><button id="phone-menu-close">✕</button></div>`;
        document.body.appendChild(el);
        el.querySelectorAll('.pmenu-item').forEach(i => i.addEventListener('click', () => { closeMenu(); openPhoneScreen(i.dataset.t); }));
        el.addEventListener('click', e => { if (e.target === el) closeMenu(); });
        document.getElementById('phone-menu-close').addEventListener('click', closeMenu);
    }

    function buildPhoneScreen() {
        if (document.getElementById('phone-screen')) return;
        const el = document.createElement('div');
        el.id = 'phone-screen';
        el.innerHTML = `<div id="phone-frame"><div class="pnotch"></div><div id="psbar"><span id="psclock">12:00</span><span>📶 🔋</span></div><div id="pcontent"><div id="phome"><div class="htime" id="phtime">12:00</div><div class="hdate" id="phdate"></div><div class="agrid"><div class="aicon" data-app="instagram"><div class="aimg ai-ig">📸<div class="abdg" id="bdg-ig">!</div></div><div>Instagram</div></div><div class="aicon" data-app="line"><div class="aimg ai-ln">💬<div class="abdg" id="bdg-ln">!</div></div><div>LINE</div></div><div class="aicon" data-app="music"><div class="aimg ai-mu">🎵</div><div>Music</div></div><div class="aicon" data-app="bank"><div class="aimg ai-bk">🏦</div><div>ธนาคาร</div></div><div class="aicon" data-app="twitter"><div class="aimg ai-tw" style="color:#fff;font-size:22px;font-weight:900;">𝕏<div class="abdg" id="bdg-tw">!</div></div><div>Twitter</div></div><div class="aicon" data-app="tiktok"><div class="aimg ai-tk">🎵</div><div>TikTok</div></div></div></div><div id="appview"><div id="apptbar"><button id="appback">‹</button><div id="apptitle"></div></div><div id="appbody"></div></div></div><div id="phomebtn"></div></div><button id="pclosebtn">✕</button>`;
        document.body.appendChild(el);
        document.getElementById('pclosebtn').addEventListener('click', () => el.classList.remove('open'));
        el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
        document.getElementById('phomebtn').addEventListener('click', goHome);
        document.getElementById('appback').addEventListener('click', goHome);
        el.querySelectorAll('.aicon[data-app]').forEach(i => i.addEventListener('click', () => openApp(i.dataset.app)));
    }

    function openMenu() { const m = document.getElementById('phone-menu'); if (!m) return; m.classList.add('open'); m.style.display = 'flex'; }
    function closeMenu() { const m = document.getElementById('phone-menu'); if (!m) return; m.classList.remove('open'); m.style.display = 'none'; }
    function openPhoneScreen(t) { const s = document.getElementById('phone-screen'); if (!s) return; s.classList.add('open'); t === 'phone' ? goHome() : openApp(t); }
    function goHome() { const h = document.getElementById('phome'); const av = document.getElementById('appview'); if (h) h.style.display = 'flex'; if (av) av.classList.remove('open'); state.currentApp = null; }

    function openApp(name) {
        state.currentApp = name;
        const h = document.getElementById('phome'); if (h) h.style.display = 'none';
        const av = document.getElementById('appview'); if (av) av.classList.add('open');
        const titles = { instagram: 'Instagram', line: 'LINE', music: '🎵 Music', bank: '🏦 ธนาคาร', twitter: 'Twitter / X', tiktok: 'TikTok', pet: '🐾 สัตว์เลี้ยง', notes: '📝 บันทึก' };
        const t = document.getElementById('apptitle'); if (t) t.textContent = titles[name] || name;
        const body = document.getElementById('appbody'); if (!body) return;
        body.innerHTML = ''; body.style.cssText = '';
        const charId = getCharId(); const cs = getCS(charId);
        const builders = { instagram: buildIG, line: buildLine, music: buildMusic, bank: buildBank, twitter: buildTwitter, tiktok: buildTikTok, pet: buildPet, notes: buildNotes };
        if (builders[name]) builders[name](body, cs);
    }

    // ===== CLOCK =====
    function tickClock() {
        const now = new Date();
        const t = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
        const d = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
        const ht = document.getElementById('phtime'); if (ht) ht.textContent = t;
        const hd = document.getElementById('phdate'); if (hd) hd.textContent = d;
        const sc = document.getElementById('psclock'); if (sc) sc.textContent = t;
    }

    // ===== CALL SYSTEM =====
    let callTmr = null, callSec = 0;
    function startCall(id, name, avatar) {
        const s = document.getElementById(id); if (!s) return;
        s.classList.add('open');
        const n = s.querySelector('.callname'); if (n) n.textContent = name;
        const a = s.querySelector('.callbav'); if (a) a.textContent = avatar;
        const st = s.querySelector('.callst'); if (st) st.textContent = 'กำลังโทร...';
        const dur = s.querySelector('.calldur'); if (dur) dur.textContent = '';
        callSec = 0; clearInterval(callTmr);
        setTimeout(() => {
            if (st) st.textContent = 'สายต่อแล้ว';
            callTmr = setInterval(() => { callSec++; const m = Math.floor(callSec / 60), ss = callSec % 60; if (dur) dur.textContent = `${m}:${String(ss).padStart(2, '0')}`; }, 1000);
        }, 2000);
    }
    function endCall(id) { clearInterval(callTmr); const s = document.getElementById(id); if (s) s.classList.remove('open'); }

    // ===== INSTAGRAM =====
    function buildIG(body, cs) {
        body.style.background = '#000';
        const ig = cs.ig;
        body.innerHTML = `
        <div style="display:flex;flex-direction:column;min-height:100%;position:relative;">
          <div class="ig-tbar"><div class="ig-logo">Instagram</div><div class="ig-icons"><span id="ig-notif">🔔</span><span id="ig-dm-open">✈️</span></div></div>
          <div class="ig-srow" id="ig-srow"></div>
          <div id="ig-feed"></div>
          <div class="ig-compose"><span style="font-size:20px;cursor:pointer;" id="ig-cam">📷</span><input type="text" id="ig-pi" placeholder="เขียนโพสต์ใหม่..." /><button id="ig-pb">โพสต์</button></div>
          <!-- DM list -->
          <div class="oscreen" id="ig-dml"><div class="ohead"><button class="obk" id="ig-dml-bk">‹</button><span style="color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;">Direct</span><span style="margin-left:auto;font-size:20px;cursor:pointer;color:#fff;" id="ig-newdm">✏️</span></div><div id="ig-dml-list" style="flex:1;overflow-y:auto;"></div></div>
          <!-- DM chat -->
          <div class="oscreen" id="ig-dmc"><div class="ohead"><button class="obk" id="ig-dmc-bk">‹</button><div class="ig-av" id="ig-dmc-av">👤</div><div style="flex:1;"><div id="ig-dmc-name" style="color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;font-size:14px;cursor:pointer;"></div><div style="color:#888;font-size:10px;font-family:'Segoe UI',sans-serif;">ออนไลน์</div></div><span style="font-size:20px;cursor:pointer;color:#fff;margin-right:6px;" id="ig-callbtn">📞</span><span style="font-size:20px;cursor:pointer;color:#fff;" id="ig-vcallbtn">📹</span></div><div class="dmsgs" id="ig-msgs"></div><div class="dbar"><input type="text" id="ig-dmi" placeholder="ข้อความ..." /><button id="ig-dms">ส่ง</button></div></div>
          <!-- Profile -->
          <div class="pview" id="ig-pview"></div>
          <!-- Story viewer -->
          <div class="stview" id="ig-stv"><div class="stprog"><div class="stfill" id="ig-stf"></div></div><div style="display:flex;align-items:center;gap:10px;padding:12px 14px;"><div class="ig-av" id="ig-stav">🌟</div><span style="color:#fff;font-weight:600;font-size:13px;font-family:'Segoe UI',sans-serif;" id="ig-stun"></span><button id="ig-stclose" style="margin-left:auto;background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">✕</button></div><div class="stcontent" id="ig-stcont">🌟</div><div class="stbar"><input class="streply" id="ig-strep" placeholder="ตอบกลับสตอรี่..." /><span style="font-size:22px;cursor:pointer;" id="ig-stsend">❤️</span></div></div>
          <!-- Call -->
          <div class="callscr" id="ig-call"><div class="calltop"><div class="callbav">👤</div><div class="callname"></div><div class="callst">กำลังโทร...</div><div class="calldur"></div></div><div class="callacts"><div class="callbtn callmute"><div class="callcirc">🔇</div><div class="calllbl">ปิดเสียง</div></div><div class="callbtn callend" id="ig-callend"><div class="callcirc">📵</div><div class="calllbl">วางสาย</div></div><div class="callbtn callspk"><div class="callcirc">🔊</div><div class="calllbl">ลำโพง</div></div></div></div>
        </div>`;
        renderIGStories(ig);
        renderIGFeed(ig);
        // Events
        document.getElementById('ig-dm-open').addEventListener('click', () => openIGDMList(ig));
        document.getElementById('ig-newdm').addEventListener('click', () => { const n = prompt('ชื่อผู้ใช้:'); if (!n?.trim()) return; if (!ig.dms[n]) ig.dms[n] = { avatar: '👤', messages: [] }; document.getElementById('ig-dml').classList.remove('open'); openIGDMChat(ig, n); });
        document.getElementById('ig-pb').addEventListener('click', () => {
            const inp = document.getElementById('ig-pi'); const text = inp.value.trim(); if (!text) return;
            const emojis = ['🌟','❤️','📸','✨','🎉','🌸','🔥','💕'];
            ig.posts.push({ id: 'p' + Date.now(), user: 'คุณ', avatar: '🤳', emoji: emojis[~~(Math.random()*emojis.length)], caption: text, likes: 0, likedByUser: false, bookmarked: false, comments: [], time: fmtTime() });
            inp.value = ''; renderIGFeed(ig); showToast('📸', 'Instagram', 'โพสต์แล้ว!');
            const charName = getCharName();
            setTimeout(() => { const p = ig.posts[ig.posts.length-1]; if(p){p.likes++;renderIGFeed(ig);showToast('📸','Instagram',`${charName} ถูกใจโพสต์ของคุณ`);} }, 4000);
        });
        document.getElementById('ig-cam').addEventListener('click', () => { const c = prompt('คำอธิบายรูป:'); if (!c?.trim()) return; const emojis=['🌅','🌃','🏖️','🌸','🍜','☕','🎵','🛍️']; ig.posts.push({id:'p'+Date.now(),user:'คุณ',avatar:'🤳',emoji:emojis[~~(Math.random()*emojis.length)],caption:c,likes:0,likedByUser:false,bookmarked:false,comments:[],time:fmtTime()}); renderIGFeed(ig); showToast('📸','Instagram','ลงรูปแล้ว!'); });
        const sendDM = () => { const screen = document.getElementById('ig-dmc'); const u = screen.dataset.u; const inp = document.getElementById('ig-dmi'); if (!inp?.value.trim() || !u) return; if (!ig.dms[u]) ig.dms[u]={avatar:'👤',messages:[]}; ig.dms[u].messages.push({from:'คุณ',text:inp.value.trim(),time:fmtTime()}); inp.value=''; renderIGDMMs(ig,u); setTimeout(()=>{const r=['ขอบคุณ~ 😊','โอเค!','555 😂','จริงด้วย!','❤️','เห็นด้วย!']; ig.dms[u].messages.push({from:u,text:r[~~(Math.random()*r.length)],time:fmtTime()}); renderIGDMMs(ig,u); showToast('📸','Instagram',`${u} ตอบกลับ`);},1200+Math.random()*2000); };
        document.getElementById('ig-dms').addEventListener('click', sendDM);
        document.getElementById('ig-dmi').addEventListener('keydown', e => { if (e.key === 'Enter') sendDM(); });
        document.getElementById('ig-dmc-bk').addEventListener('click', () => { document.getElementById('ig-dmc').classList.remove('open'); openIGDMList(ig); });
        document.getElementById('ig-callbtn').addEventListener('click', () => { const n = document.getElementById('ig-dmc-name')?.textContent || 'ตัวละคร'; const a = document.getElementById('ig-dmc-av')?.textContent || '👤'; startCall('ig-call', n, a); });
        document.getElementById('ig-vcallbtn').addEventListener('click', () => { const n = document.getElementById('ig-dmc-name')?.textContent || 'ตัวละคร'; startCall('ig-call', n, '📹'); });
        document.getElementById('ig-callend').addEventListener('click', () => endCall('ig-call'));
        document.getElementById('ig-stclose').addEventListener('click', () => { clearTimeout(stTimer); document.getElementById('ig-stv').classList.remove('open'); });
    }

    let stTimer = null;
    function renderIGStories(ig) {
        const bar = document.getElementById('ig-srow'); if (!bar) return;
        bar.innerHTML = `<div class="ig-swrap" id="ig-addst"><div class="ig-sring" style="background:#333;"><div class="ig-sav" style="background:#222;border-color:#222;font-size:22px;">+</div></div><div class="ig-sname">เพิ่ม</div></div>` + ig.stories.map((s, i) => `<div class="ig-swrap" data-si="${i}"><div class="ig-sring ${s.seen?'seen':''}"><div class="ig-sav">${s.avatar}</div></div><div class="ig-sname">${s.user}</div></div>`).join('');
        bar.querySelectorAll('[data-si]').forEach(el => el.addEventListener('click', () => openStory(ig, +el.dataset.si)));
        document.getElementById('ig-addst').addEventListener('click', () => { const e = prompt('ใส่ Emoji สำหรับสตอรี่:') || '📸'; ig.stories.unshift({user:'คุณ',avatar:e,seen:false,content:e}); renderIGStories(ig); showToast('📸','Instagram','ลงสตอรี่แล้ว!'); });
    }

    function openStory(ig, idx) {
        const s = ig.stories[idx]; if (!s) return;
        s.seen = true;
        const v = document.getElementById('ig-stv'); v.classList.add('open');
        document.getElementById('ig-stav').textContent = s.avatar;
        document.getElementById('ig-stun').textContent = s.user;
        document.getElementById('ig-stcont').textContent = s.content || s.avatar;
        const f = document.getElementById('ig-stf'); f.style.transition='none'; f.style.width='0%';
        setTimeout(() => { f.style.transition='width 5s linear'; f.style.width='100%'; }, 50);
        clearTimeout(stTimer); stTimer = setTimeout(() => { v.classList.remove('open'); f.style.width='0%'; if(idx+1<ig.stories.length) openStory(ig,idx+1); }, 5000);
        document.getElementById('ig-stsend').onclick = () => { const r=document.getElementById('ig-strep').value.trim(); if(!r) return; if(!ig.dms[s.user]) ig.dms[s.user]={avatar:s.avatar,messages:[]}; ig.dms[s.user].messages.push({from:'คุณ',text:`[ตอบกลับสตอรี่] ${r}`,time:fmtTime()}); document.getElementById('ig-strep').value=''; clearTimeout(stTimer); v.classList.remove('open'); showToast('📸','Instagram',`ตอบกลับสตอรี่ ${s.user}`); };
        renderIGStories(ig);
    }

    function renderIGFeed(ig) {
        const feed = document.getElementById('ig-feed'); if (!feed) return;
        feed.innerHTML = ig.posts.slice().reverse().map(p => `
        <div class="ig-post"><div class="ig-phead"><div class="ig-av" data-pr="${p.user}" style="cursor:pointer;">${p.avatar}</div><div class="ig-uname" data-pr="${p.user}">${p.user}</div><span style="color:#666;font-size:11px;font-family:'Segoe UI',sans-serif;margin-left:auto;">${p.time||''}</span></div>
        <div class="ig-pimg">${p.emoji||'📸'}</div>
        <div class="ig-pacts"><span class="iglk" data-pid="${p.id}">${p.likedByUser?'❤️':'🤍'}</span><span class="igct" data-pid="${p.id}">💬</span><span>📤</span><span style="margin-left:auto;" class="igbm" data-pid="${p.id}">${p.bookmarked?'🔖':'🏷️'}</span></div>
        <div class="ig-plikes" id="igl-${p.id}">${p.likes} ถูกใจ</div>
        <div class="ig-pcap"><b data-pr="${p.user}">${p.user}</b> ${p.caption}</div>
        <div class="ig-vcmt igct" data-pid="${p.id}">ดูความคิดเห็น ${p.comments.length} รายการ</div>
        <div class="ig-cmts" id="igc-${p.id}">${p.comments.map(c=>`<div class="ig-citem"><span class="ig-cuser">${c.user}</span> ${c.text}</div>`).join('')}<div class="ig-cbar"><input class="ig-cinp" data-pid="${p.id}" placeholder="เพิ่มความคิดเห็น..."/><button class="ig-csend" data-pid="${p.id}">โพสต์</button></div></div></div>`).join('');
        feed.querySelectorAll('.iglk').forEach(b => b.addEventListener('click', () => { const p=ig.posts.find(p=>p.id===b.dataset.pid); if(!p) return; p.likedByUser=!p.likedByUser; p.likes+=p.likedByUser?1:-1; b.textContent=p.likedByUser?'❤️':'🤍'; const le=document.getElementById(`igl-${p.id}`); if(le) le.textContent=`${p.likes} ถูกใจ`; }));
        feed.querySelectorAll('.igbm').forEach(b => b.addEventListener('click', () => { const p=ig.posts.find(p=>p.id===b.dataset.pid); if(!p) return; p.bookmarked=!p.bookmarked; b.textContent=p.bookmarked?'🔖':'🏷️'; showToast('📸','Instagram',p.bookmarked?'บันทึกแล้ว':'ยกเลิกการบันทึก'); }));
        feed.querySelectorAll('.igct').forEach(b => b.addEventListener('click', () => { const c=document.getElementById(`igc-${b.dataset.pid}`); if(c) c.style.display=c.style.display==='block'?'none':'block'; }));
        feed.querySelectorAll('.ig-csend').forEach(b => b.addEventListener('click', () => { const inp=feed.querySelector(`.ig-cinp[data-pid="${b.dataset.pid}"]`); if(!inp||!inp.value.trim()) return; const p=ig.posts.find(p=>p.id===b.dataset.pid); if(!p) return; const txt=inp.value.trim(); p.comments.push({user:'คุณ',avatar:'🤳',text:txt,time:fmtTime()}); inp.value=''; const div=document.getElementById(`igc-${p.id}`); const bar=div.querySelector('.ig-cbar'); const c=document.createElement('div'); c.className='ig-citem'; c.innerHTML=`<span class="ig-cuser">คุณ</span> ${txt}`; div.insertBefore(c,bar); if(p.user!=='คุณ'){setTimeout(()=>{const r=['น่ารักมาก! 😍','ขอบคุณนะ 💕','🔥','เห็นด้วย!','ฮ่าๆ 😂']; p.comments.push({user:p.user,avatar:p.avatar,text:r[~~(Math.random()*r.length)],time:fmtTime()}); renderIGFeed(ig); showToast('📸','Instagram',`${p.user} ตอบกลับคอมเมนต์`);},2000+Math.random()*2000);} }));
        feed.querySelectorAll('[data-pr]').forEach(el => el.addEventListener('click', () => openIGProfile(ig, el.dataset.pr)));
    }

    function openIGProfile(ig, u) {
        const view = document.getElementById('ig-pview'); if (!view) return;
        const posts = ig.posts.filter(p => p.user === u);
        const followed = ig.follows[u] || false;
        view.innerHTML = `<div class="phead"><button style="background:none;border:none;color:#fff;font-size:24px;cursor:pointer;" id="ig-pvbk">‹</button><span style="color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;">${u}</span></div><div style="padding:14px;"><div style="display:flex;align-items:center;gap:14px;margin-bottom:10px;"><div style="width:76px;height:76px;border-radius:50%;background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045);padding:2px;flex-shrink:0;"><div style="width:100%;height:100%;border-radius:50%;background:#222;border:3px solid #000;display:flex;align-items:center;justify-content:center;font-size:34px;">${ig.posts.find(p=>p.user===u)?.avatar||'🌟'}</div></div><div style="display:flex;flex:1;justify-content:space-around;"><div style="text-align:center;"><div style="color:#fff;font-size:16px;font-weight:700;font-family:'Segoe UI',sans-serif;">${posts.length}</div><div style="color:#aaa;font-size:11px;font-family:'Segoe UI',sans-serif;">โพสต์</div></div><div style="text-align:center;"><div style="color:#fff;font-size:16px;font-weight:700;font-family:'Segoe UI',sans-serif;">${(~~(Math.random()*9000)+100).toLocaleString()}</div><div style="color:#aaa;font-size:11px;font-family:'Segoe UI',sans-serif;">ผู้ติดตาม</div></div><div style="text-align:center;"><div style="color:#fff;font-size:16px;font-weight:700;font-family:'Segoe UI',sans-serif;">${(~~(Math.random()*500)+50).toLocaleString()}</div><div style="color:#aaa;font-size:11px;font-family:'Segoe UI',sans-serif;">ติดตาม</div></div></div></div><div style="color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;margin-bottom:4px;">${u}</div><div style="color:#ddd;font-size:12px;font-family:'Segoe UI',sans-serif;margin-bottom:10px;">✨ ชีวิตคือการผจญภัย | 📍 ไทย</div><div style="display:flex;gap:6px;"><button class="flwbtn ${followed?'on':''}" id="ig-flwbtn" style="flex:2;">${followed?'✓ ติดตามอยู่':'ติดตาม'}</button><button style="flex:1;padding:8px;border-radius:8px;border:1px solid #444;background:#1a1a1a;color:#fff;font-weight:600;font-size:13px;cursor:pointer;font-family:'Segoe UI',sans-serif;" id="ig-pvdm">ส่งข้อความ</button></div></div><div class="pgrid">${posts.length?posts.map(p=>`<div class="pcell">${p.emoji||'📸'}</div>`).join(''):'<div style="grid-column:span 3;text-align:center;padding:30px;color:#666;font-family:\'Segoe UI\',sans-serif;font-size:13px;">ยังไม่มีโพสต์</div>'}</div>`;
        view.classList.add('open');
        document.getElementById('ig-pvbk').addEventListener('click', () => view.classList.remove('open'));
        document.getElementById('ig-flwbtn').addEventListener('click', function() { ig.follows[u]=!ig.follows[u]; this.textContent=ig.follows[u]?'✓ ติดตามอยู่':'ติดตาม'; this.classList.toggle('on',ig.follows[u]); showToast('📸','Instagram',ig.follows[u]?`ติดตาม ${u}`:`เลิกติดตาม ${u}`); });
        document.getElementById('ig-pvdm').addEventListener('click', () => { view.classList.remove('open'); if(!ig.dms[u]) ig.dms[u]={avatar:ig.posts.find(p=>p.user===u)?.avatar||'👤',messages:[]}; openIGDMChat(ig,u); });
    }

    function openIGDMList(ig) {
        const dl = document.getElementById('ig-dml'); dl.classList.add('open');
        const cont = document.getElementById('ig-dml-list');
        const keys = Object.keys(ig.dms);
        cont.innerHTML = keys.length ? keys.map(n => { const ch=ig.dms[n]; const last=ch.messages[ch.messages.length-1]; return `<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #1a1a1a;cursor:pointer;" data-dmo="${n}"><div class="ig-av">${ch.avatar}</div><div style="flex:1;overflow:hidden;"><div style="color:#fff;font-weight:600;font-size:13px;font-family:'Segoe UI',sans-serif;">${n}</div><div style="color:#666;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:'Segoe UI',sans-serif;">${last?.text||''}</div></div></div>`; }).join('') : `<div style="text-align:center;padding:40px;color:#666;font-family:'Segoe UI',sans-serif;">ยังไม่มีข้อความ</div>`;
        cont.querySelectorAll('[data-dmo]').forEach(el => el.addEventListener('click', () => { dl.classList.remove('open'); openIGDMChat(ig, el.dataset.dmo); }));
        document.getElementById('ig-dml-bk').onclick = () => dl.classList.remove('open');
    }

    function openIGDMChat(ig, u) {
        const s = document.getElementById('ig-dmc'); s.classList.add('open'); s.dataset.u = u;
        document.getElementById('ig-dmc-name').textContent = u;
        document.getElementById('ig-dmc-av').textContent = ig.dms[u]?.avatar || '👤';
        renderIGDMMs(ig, u);
    }

    function renderIGDMMs(ig, u) {
        const el = document.getElementById('ig-msgs'); if (!el) return;
        const ch = ig.dms[u]; if (!ch) return;
        el.innerHTML = ch.messages.map(m => `<div style="display:flex;flex-direction:column;align-items:${m.from==='คุณ'?'flex-end':'flex-start'};gap:2px;margin-bottom:4px;"><div class="dbbl ${m.from==='คุณ'?'dout':'din'}">${m.text}</div><div style="font-size:9px;color:#555;font-family:'Segoe UI',sans-serif;padding:0 4px;">${m.time||''}</div></div>`).join('');
        el.scrollTop = el.scrollHeight;
    }

    // ===== LINE =====
    function buildLine(body, cs) {
        body.style.background = '#1a1a1a';
        const line = cs.line;
        if (!Object.keys(line.chats).length) { const n=getCharName(); line.chats[n]={avatar:'🌟',messages:[{from:n,text:'หวัดดีจ้า~ 😊',time:fmtTime(),sticker:null}]}; }
        body.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;position:relative;"><div class="ln-tbar"><div class="ln-tbar-t">💬 LINE</div><span style="color:#fff;font-size:20px;cursor:pointer;" id="ln-new">✏️</span></div><div id="ln-list" style="flex:1;overflow-y:auto;"></div><div class="ln-cscr" id="ln-cscr"><div class="ln-chdr"><button id="ln-bk">‹</button><div class="ln-av" id="ln-av">🌟</div><span class="ln-cname" id="ln-cn"></span><span style="margin-left:auto;color:#fff;font-size:20px;cursor:pointer;" id="ln-callbtn">📞</span><span style="margin-left:8px;color:#fff;font-size:20px;cursor:pointer;" id="ln-vcallbtn">📹</span></div><div class="ln-msgs" id="ln-msgs"></div><div class="ln-ibar"><button class="licbtn" id="ln-stk">🎭</button><button class="licbtn" id="ln-img">📷</button><input type="text" id="ln-inp" placeholder="พิมพ์ข้อความ..."/><button class="lsend" id="ln-send">➤</button><div class="stkpick" id="ln-stkp"><div class="stkgrid">${['😀','😂','🥺','😍','🎉','❤️','👍','🙏','💕','😭','🔥','✨','🎵','🤗','😴','😡','🥳','🤩','🥰','😎','💯','🌟','🎊','😤','💪'].map(e=>`<span class="stkopt">${e}</span>`).join('')}</div></div></div></div><div class="callscr" id="ln-call"><div class="calltop"><div class="callbav">🌟</div><div class="callname"></div><div class="callst">กำลังโทร...</div><div class="calldur"></div></div><div class="callacts"><div class="callbtn callmute"><div class="callcirc">🔇</div><div class="calllbl">ปิดเสียง</div></div><div class="callbtn callend" id="ln-callend"><div class="callcirc">📵</div><div class="calllbl">วางสาย</div></div><div class="callbtn callspk"><div class="callcirc">🔊</div><div class="calllbl">ลำโพง</div></div></div></div></div>`;
        renderLnList(line);
        document.getElementById('ln-new').addEventListener('click', () => { const n=prompt('ชื่อผู้ติดต่อ:'); if(!n?.trim()) return; if(!line.chats[n]) line.chats[n]={avatar:'👤',messages:[]}; renderLnList(line); openLnChat(line,n); });
        document.getElementById('ln-bk').addEventListener('click', () => { document.getElementById('ln-cscr').classList.remove('open'); document.getElementById('ln-stkp').classList.remove('open'); renderLnList(line); });
        const sendLn = (stk=null) => { const s=document.getElementById('ln-cscr'); const n=s.dataset.u; const inp=document.getElementById('ln-inp'); const txt=stk?'':inp?.value.trim()||''; if(!txt&&!stk) return; if(!line.chats[n]) line.chats[n]={avatar:'👤',messages:[]}; line.chats[n].messages.push({from:'คุณ',text:txt,sticker:stk,time:fmtTime()}); if(inp&&!stk) inp.value=''; renderLnMsgs(line,n); setTimeout(()=>{const stks=['😊','❤️','👍','😂','🎉'];const r=['ได้เลย!','อ้าว จริงเหรอ?','โอเค~','555','น่ารักจัง!']; const useStk=Math.random()>.6; line.chats[n].messages.push({from:n,text:useStk?'':r[~~(Math.random()*r.length)],sticker:useStk?stks[~~(Math.random()*stks.length)]:null,time:fmtTime()}); renderLnMsgs(line,n); showToast('💬','LINE',`${n} ส่งข้อความมา`);},800+Math.random()*2500); };
        document.getElementById('ln-send').addEventListener('click', () => sendLn());
        document.getElementById('ln-inp').addEventListener('keydown', e => { if(e.key==='Enter') sendLn(); });
        document.getElementById('ln-stk').addEventListener('click', () => document.getElementById('ln-stkp').classList.toggle('open'));
        document.querySelectorAll('.stkopt').forEach(el => el.addEventListener('click', () => { sendLn(el.textContent); document.getElementById('ln-stkp').classList.remove('open'); }));
        document.getElementById('ln-img').addEventListener('click', () => sendLn('📷 [รูปภาพ]'));
        document.getElementById('ln-callbtn').addEventListener('click', () => { const n=document.getElementById('ln-cscr').dataset.u||'ตัวละคร'; startCall('ln-call',n,document.getElementById('ln-av').textContent||'🌟'); });
        document.getElementById('ln-vcallbtn').addEventListener('click', () => { const n=document.getElementById('ln-cscr').dataset.u||'ตัวละคร'; startCall('ln-call',n,'📹'); });
        document.getElementById('ln-callend').addEventListener('click', () => endCall('ln-call'));
    }

    function renderLnList(line) { const list=document.getElementById('ln-list'); if(!list) return; const keys=Object.keys(line.chats); list.innerHTML=keys.length?keys.map(n=>{const ch=line.chats[n];const last=ch.messages[ch.messages.length-1];return `<div class="ln-item" data-lc="${n}"><div class="ln-av">${ch.avatar}</div><div style="flex:1;overflow:hidden;"><div class="ln-name">${n}</div><div class="ln-prev">${last?.sticker||last?.text||''}</div></div><div class="ln-time">${last?.time||''}</div></div>`}).join(''):`<div style="text-align:center;padding:40px;color:#666;font-family:'Segoe UI',sans-serif;font-size:13px;">กด ✏️ เพื่อเริ่มแชท</div>`; list.querySelectorAll('.ln-item').forEach(el=>el.addEventListener('click',()=>openLnChat(line,el.dataset.lc))); }
    function openLnChat(line,n) { const s=document.getElementById('ln-cscr'); s.classList.add('open'); s.dataset.u=n; document.getElementById('ln-cn').textContent=n; document.getElementById('ln-av').textContent=line.chats[n]?.avatar||'👤'; renderLnMsgs(line,n); }
    function renderLnMsgs(line,n) { const el=document.getElementById('ln-msgs'); if(!el) return; const ch=line.chats[n]; if(!ch) return; el.innerHTML=ch.messages.map(m=>{const out=m.from==='คุณ';return `<div style="display:flex;flex-direction:column;align-items:${out?'flex-end':'flex-start'};margin-bottom:6px;">${!out?`<div style="color:#888;font-size:10px;font-family:'Segoe UI',sans-serif;margin-bottom:2px;">${m.from}</div>`:''}<div class="${m.sticker?'lbbl lstk':`lbbl ${out?'lout':'lin'}`}">${m.sticker||m.text}</div><div style="font-size:9px;color:#aaa;margin-top:2px;font-family:'Segoe UI',sans-serif;">${m.time||''}</div></div>`}).join(''); el.scrollTop=el.scrollHeight; }

    // ===== MUSIC =====
    function buildMusic(body) {
        body.style.background = '#121212';
        body.innerHTML = `<div style="display:flex;flex-direction:column;min-height:100%;position:relative;"><div id="ytpc"></div><div class="mu-art" id="muart">🎵</div><div class="mu-title" id="mutitle">เลือกเพลงเพื่อเริ่ม</div><div class="mu-artist" id="muartist">—</div><div class="mu-pwrap"><div class="mu-pbar"><div class="mu-pfill" id="mupfill"></div></div><div class="mu-times"><span id="mucur">0:00</span><span id="mutot">0:00</span></div></div><div class="mu-ctrl"><button class="mu-btn" id="mushuf">🔀</button><button class="mu-btn" id="muprev">⏮</button><button class="mu-btn mu-pbtn" id="muplay">▶</button><button class="mu-btn" id="munext">⏭</button><button class="mu-btn" id="murep">🔁</button></div><div class="mu-vol"><span style="color:#b3b3b3;">🔈</span><input type="range" id="muvol" min="0" max="100" value="80" style="flex:1;accent-color:#fff;"/><span style="color:#b3b3b3;">🔊</span></div><div class="mu-list"><div class="mu-ltitle">เพลย์ลิสต์ (<span id="mucnt">${state.musicPlaylist.length}</span>)</div><div id="mulist"></div></div><button class="mu-addbtn" id="muadd">＋ เพิ่มเพลงจาก YouTube</button><div class="ytov" id="ytov"><div class="ytbox"><h4>🎵 เพิ่มเพลงจาก YouTube</h4><input type="text" id="yturl" placeholder="วาง YouTube URL ที่นี่..."/><input type="text" id="yttitle" placeholder="ชื่อเพลง (ไม่บังคับ)"/><div class="ytbtns"><button class="ytcancel" id="ytcancel">ยกเลิก</button><button class="ytadd" id="ytadd">＋ เพิ่ม</button></div></div></div></div>`;
        renderMuList();
        document.getElementById('muadd').addEventListener('click', () => document.getElementById('ytov').classList.add('open'));
        document.getElementById('ytcancel').addEventListener('click', () => document.getElementById('ytov').classList.remove('open'));
        document.getElementById('ytadd').addEventListener('click', () => {
            const url=document.getElementById('yturl').value.trim(); if(!url){alert('กรุณาใส่ YouTube URL');return;}
            const m=url.match(/(?:youtu\.be\/|[?&]v=|embed\/)([a-zA-Z0-9_-]{11})/); if(!m){alert('URL ไม่ถูกต้อง');return;}
            const title=document.getElementById('yttitle').value.trim();
            state.musicPlaylist.push({title:title||`เพลงที่ ${state.musicPlaylist.length+1}`,videoId:m[1]});
            document.getElementById('yturl').value=''; document.getElementById('yttitle').value='';
            document.getElementById('ytov').classList.remove('open');
            renderMuList();
            if(state.musicPlaylist.length===1) playMu(0);
            showToast('🎵','Music','เพิ่มเพลงแล้ว!');
        });
        document.getElementById('muplay').addEventListener('click', () => { if(!state.musicPlaylist.length) return; state.musicPlaying=!state.musicPlaying; document.getElementById('muplay').textContent=state.musicPlaying?'⏸':'▶'; });
        document.getElementById('munext').addEventListener('click', () => { if(state.musicPlaylist.length) playMu((state.musicIdx+1)%state.musicPlaylist.length); });
        document.getElementById('muprev').addEventListener('click', () => { if(state.musicPlaylist.length) playMu((state.musicIdx-1+state.musicPlaylist.length)%state.musicPlaylist.length); });
        document.getElementById('mushuf').addEventListener('click', () => { if(state.musicPlaylist.length) playMu(~~(Math.random()*state.musicPlaylist.length)); });
    }

    function renderMuList() { const list=document.getElementById('mulist'); const cnt=document.getElementById('mucnt'); if(cnt) cnt.textContent=state.musicPlaylist.length; if(!list) return; list.innerHTML=state.musicPlaylist.length?state.musicPlaylist.map((s,i)=>`<div class="mu-item ${i===state.musicIdx?'cur':''}" data-mi="${i}"><div class="mith">🎵</div><div style="flex:1;overflow:hidden;"><div class="mit">${s.title}</div><div class="mia">YouTube</div></div><span class="mirm" data-rm="${i}">✕</span></div>`).join(''):`<div style="text-align:center;padding:20px;color:#666;font-family:'Segoe UI',sans-serif;font-size:13px;">ยังไม่มีเพลง กด ＋ เพื่อเพิ่ม</div>`; list.querySelectorAll('[data-mi]').forEach(el=>el.addEventListener('click',e=>{if(e.target.dataset.rm!==undefined)return;playMu(+el.dataset.mi);})); list.querySelectorAll('[data-rm]').forEach(el=>el.addEventListener('click',e=>{e.stopPropagation();state.musicPlaylist.splice(+el.dataset.rm,1);if(state.musicIdx>=state.musicPlaylist.length)state.musicIdx=0;renderMuList();})); }
    function playMu(idx) { if(!state.musicPlaylist.length) return; state.musicIdx=idx; state.musicPlaying=true; const s=state.musicPlaylist[idx]; const t=document.getElementById('mutitle'); if(t) t.textContent=s.title; const pb=document.getElementById('muplay'); if(pb) pb.textContent='⏸'; const pc=document.getElementById('ytpc'); if(pc&&s.videoId){pc.style.display='block';pc.innerHTML=`<iframe style="width:100%;height:200px;border-radius:10px;border:none;display:block;" src="https://www.youtube.com/embed/${s.videoId}?autoplay=1&controls=1" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe>`;const art=document.getElementById('muart');if(art)art.style.display='none';} renderMuList(); }

    // ===== BANK =====
    function buildBank(body, cs) {
        body.style.background = '#f0f4f8';
        const bank = cs.bank;
        const bal = bank.balance.toLocaleString('th-TH',{minimumFractionDigits:2});
        body.innerHTML = `<div style="min-height:100%;position:relative;"><div class="bk-hdr"><div class="bk-htitle">บัญชีออมทรัพย์</div><div class="bk-bal">฿${bal}</div><div class="bk-sub">ยอดเงินคงเหลือ</div></div><div class="bk-card"><div class="bk-qa"><div class="bk-qbtn" id="bktx"><div class="bk-qico">💸</div><div class="bk-qlbl">โอนเงิน</div></div><div class="bk-qbtn" id="bktp"><div class="bk-qico">➕</div><div class="bk-qlbl">เติมเงิน</div></div><div class="bk-qbtn" id="bksc"><div class="bk-qico">📱</div><div class="bk-qlbl">สแกนจ่าย</div></div><div class="bk-qbtn" id="bksl"><div class="bk-qico">📋</div><div class="bk-qlbl">สลิป</div></div></div></div><div class="bk-sec">รายการล่าสุด</div><div id="bktxlist"></div><div class="bk-modal" id="bkmodal"><div class="bk-mhdr"><button id="bkmdbk">‹</button> โอนเงิน</div><div class="bk-mbody"><div class="bkf"><label>ธนาคาร</label><select id="bkbank"><option>กสิกรไทย (KBank)</option><option>ไทยพาณิชย์ (SCB)</option><option>กรุงไทย (KTB)</option><option>กรุงเทพ (BBL)</option><option>พร้อมเพย์</option></select></div><div class="bkf"><label>เลขบัญชี / พร้อมเพย์</label><input type="text" id="bkacc" placeholder="xxx-x-xxxxx-x"/></div><div class="bkf"><label>ชื่อผู้รับ</label><input type="text" id="bkname" placeholder="ชื่อ-นามสกุล"/></div><div class="bkf"><label>จำนวนเงิน (บาท)</label><input type="number" id="bkamt" placeholder="0.00" min="1"/></div><div class="bkf"><label>หมายเหตุ</label><input type="text" id="bknote" placeholder="ค่าอาหาร, ค่าเช่า..."/></div></div><button class="bk-cfm" id="bkcfm">ยืนยันการโอนเงิน ›</button></div></div>`;
        renderBkTx(bank);
        document.getElementById('bktx').addEventListener('click', () => document.getElementById('bkmodal').classList.add('open'));
        document.getElementById('bkmdbk').addEventListener('click', () => document.getElementById('bkmodal').classList.remove('open'));
        document.getElementById('bkcfm').addEventListener('click', () => { const name=document.getElementById('bkname').value.trim()||'ผู้รับ'; const amount=parseFloat(document.getElementById('bkamt').value)||0; if(amount<=0){alert('กรุณาระบุจำนวนเงิน');return;} if(amount>bank.balance){alert('ยอดเงินไม่เพียงพอ');return;} bank.balance-=amount; bank.transactions.push({id:'tx'+Date.now(),name:`โอนให้ ${name}`,amount:-amount,type:'expense',date:fmtDate(),emoji:'💸',bg:'#fce4ec'}); document.getElementById('bkmodal').classList.remove('open'); buildBank(body,cs); showToast('🏦','ธนาคาร',`โอน ฿${amount.toLocaleString()} ให้ ${name} สำเร็จ`); });
        document.getElementById('bktp').addEventListener('click', () => { const a=parseFloat(prompt('เติมเงิน (บาท):')||'0'); if(a>0){bank.balance+=a;bank.transactions.push({id:'tx'+Date.now(),name:'รับเงิน/เติมเงิน',amount:a,type:'income',date:fmtDate(),emoji:'💰',bg:'#e8f5e9'});buildBank(body,cs);showToast('🏦','ธนาคาร',`เติมเงิน ฿${a.toLocaleString()} สำเร็จ`);} });
        document.getElementById('bksc').addEventListener('click', () => showToast('🏦','ธนาคาร','สแกน QR Code (จำลอง)'));
        document.getElementById('bksl').addEventListener('click', () => alert('📋 สลิปรายการ:\n'+bank.transactions.slice(-3).map(t=>`${t.emoji} ${t.name}: ${t.type==='income'?'+':''}฿${Math.abs(t.amount).toLocaleString()}`).join('\n')));
    }
    function renderBkTx(bank) { const list=document.getElementById('bktxlist'); if(!list) return; list.innerHTML=bank.transactions.slice().reverse().map(tx=>`<div class="bk-tx"><div class="bk-tico" style="background:${tx.bg||'#f0f4f8'};">${tx.emoji||'💳'}</div><div style="flex:1;"><div class="bk-tname">${tx.name}</div><div class="bk-tdate">${tx.date}</div></div><div class="bk-tamt ${tx.type}">${tx.type==='income'?'+':''}฿${Math.abs(tx.amount).toLocaleString('th-TH',{minimumFractionDigits:2})}</div></div>`).join(''); }

    // ===== TWITTER =====
    function buildTwitter(body, cs) {
        body.style.background = '#000';
        const tw = cs.twitter;
        body.innerHTML = `<div style="min-height:100%;position:relative;overflow-y:auto;"><div class="tw-tbar"><span style="color:#fff;font-size:22px;">𝕏</span><span style="color:#fff;font-weight:700;font-family:'Segoe UI',sans-serif;font-size:14px;">หน้าหลัก</span><span style="color:#6e767d;font-size:18px;cursor:pointer;">🔍</span></div><div id="twfeed"></div><button class="tw-fab" id="twcmpbtn">✏️</button><div class="tw-cmp" id="twcmp"><div class="tw-cmph"><button id="twcmpclose">✕</button><button class="twpostbtn" id="twpostbtn">โพสต์</button></div><div class="tw-cmpb"><div class="tw-av">🤳</div><textarea id="twtxt" placeholder="มีอะไรอยู่ในใจ?" rows="5"></textarea></div></div></div>`;
        renderTwFeed(tw);
        document.getElementById('twcmpbtn').addEventListener('click', () => document.getElementById('twcmp').classList.add('open'));
        document.getElementById('twcmpclose').addEventListener('click', () => document.getElementById('twcmp').classList.remove('open'));
        document.getElementById('twpostbtn').addEventListener('click', () => { const txt=document.getElementById('twtxt').value.trim(); if(!txt) return; const charId=getCharId();const cs2=getCS(charId); const t={id:'tu'+Date.now(),user:'คุณ',handle:'@you',avatar:'🤳',text:txt,likes:0,retweets:0,replies:0,liked:false,retweeted:false,time:fmtTime()}; cs2.twitter.tweets.push(t); document.getElementById('twtxt').value=''; document.getElementById('twcmp').classList.remove('open'); renderTwFeed(cs2.twitter); showToast('𝕏','Twitter','โพสต์ทวีตแล้ว!'); setTimeout(()=>{t.likes++;renderTwFeed(cs2.twitter);showToast('𝕏','Twitter','มีคนถูกใจทวีตของคุณ');},5000); });
    }
    function renderTwFeed(tw) { const feed=document.getElementById('twfeed'); if(!feed) return; feed.innerHTML=tw.tweets.slice().reverse().map(t=>`<div class="tw-tweet"><div class="tw-av">${t.avatar}</div><div style="flex:1;"><div style="display:flex;gap:6px;align-items:center;margin-bottom:3px;"><span class="tw-name">${t.user}</span><span class="tw-handle">${t.handle}</span><span class="tw-handle">· ${t.time||''}</span></div><div class="tw-text">${t.text}</div><div class="tw-acts"><span class="twact" data-tid="${t.id}" data-a="reply">💬 ${t.replies}</span><span class="twact" data-tid="${t.id}" data-a="rt" style="${t.retweeted?'color:#00ba7c;':''}">🔄 ${t.retweets}</span><span class="twact" data-tid="${t.id}" data-a="like" style="${t.liked?'color:#f91880;':''}">♥ ${t.likes}</span><span class="twact">📤</span></div></div></div>`).join(''); feed.querySelectorAll('.twact[data-a]').forEach(btn=>btn.addEventListener('click',()=>{const charId=getCharId();const cs=getCS(charId);const t=cs.twitter.tweets.find(t=>t.id===btn.dataset.tid);if(!t)return;if(btn.dataset.a==='like'){t.liked=!t.liked;t.likes+=t.liked?1:-1;}else if(btn.dataset.a==='rt'){t.retweeted=!t.retweeted;t.retweets+=t.retweeted?1:-1;if(t.retweeted)showToast('𝕏','Twitter','รีทวีตแล้ว!');}else if(btn.dataset.a==='reply'){const r=prompt('ตอบกลับ:');if(!r?.trim())return;cs.twitter.tweets.push({id:'tr'+Date.now(),user:'คุณ',handle:'@you',avatar:'🤳',text:`@${t.user} ${r}`,likes:0,retweets:0,replies:0,liked:false,retweeted:false,time:fmtTime()});t.replies++;}renderTwFeed(cs.twitter);})); }

    // ===== TIKTOK =====
    function buildTikTok(body, cs) {
        body.style.cssText = 'background:#000;overflow:hidden;height:100%;';
        const tk = cs.tiktok;
        const bgs = ['linear-gradient(180deg,#1a1a2e,#302b63)','linear-gradient(180deg,#0f2027,#2c5364)','linear-gradient(180deg,#200122,#6f0000)','linear-gradient(180deg,#093028,#237a57)'];
        body.innerHTML = `<div class="tk-wrap"><div class="tk-topbar"><span>ติดตาม</span><span class="on">สำหรับคุณ</span><span>🔍</span></div><div class="tk-con" id="tkcont">${tk.videos.map((v,i)=>`<div class="tk-vitem" data-vid="${v.id}" style="background:${bgs[i%bgs.length]};"><div class="tk-vbg">${v.emoji}</div><div class="tk-info"><div class="tk-user">@${v.user}</div><div class="tk-desc">${v.desc}</div><div class="tk-music">🎵 เพลงต้นฉบับ · ${v.user}</div></div><div class="tk-acts"><div class="tkact" style="margin-bottom:4px;"><div style="width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:linear-gradient(135deg,#69C9D0,#EE1D52);display:flex;align-items:center;justify-content:center;font-size:20px;">${v.avatar}</div></div><div class="tkact tklk" data-vid="${v.id}"><span>${v.likedByUser?'❤️':'🤍'}</span><div class="tklbl">${v.likes}</div></div><div class="tkact"><span>💬</span><div class="tklbl">${v.comments}</div></div><div class="tkact"><span>↗️</span><div class="tklbl">${v.shares}</div></div></div></div>`).join('')}</div><div class="tk-bar"><div style="font-size:20px;color:rgba(255,255,255,.7);">🤳</div><input type="text" id="tkcmt" placeholder="เพิ่มความคิดเห็น..."/><button id="tkcsend" style="background:none;border:none;color:#1da1f2;font-size:14px;font-weight:700;cursor:pointer;font-family:'Segoe UI',sans-serif;">ส่ง</button><button id="tkupload" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">➕</button></div></div>`;
        body.querySelectorAll('.tklk').forEach(b => b.addEventListener('click', () => { const charId=getCharId();const cs2=getCS(charId);const v=cs2.tiktok.videos.find(v=>v.id===b.dataset.vid);if(!v)return;v.likedByUser=!v.likedByUser;v.likes+=v.likedByUser?1:-1;b.querySelector('span').textContent=v.likedByUser?'❤️':'🤍';b.querySelector('.tklbl').textContent=v.likes; }));
        document.getElementById('tkcsend').addEventListener('click', () => { const inp=document.getElementById('tkcmt');if(!inp?.value.trim())return;showToast('🎵','TikTok','ส่งคอมเมนต์แล้ว!');inp.value=''; });
        document.getElementById('tkupload').addEventListener('click', () => { const desc=prompt('คำอธิบายคลิป:');if(!desc?.trim())return;const charId=getCharId();const cs2=getCS(charId);const emojis=['🌟','🎵','😂','✨','🔥','💕','🌸','🎉'];cs2.tiktok.videos.unshift({id:'v'+Date.now(),user:'คุณ',avatar:'🤳',desc,emoji:emojis[~~(Math.random()*emojis.length)],likes:0,comments:0,shares:0,likedByUser:false});buildTikTok(body,cs2);showToast('🎵','TikTok','อัปโหลดคลิปแล้ว!'); });
    }

    // ===== PET =====
    const PET_TYPES = [{type:'cat',emoji:'🐱',name:'แมว'},{type:'dog',emoji:'🐶',name:'หมา'},{type:'rabbit',emoji:'🐰',name:'กระต่าย'},{type:'hamster',emoji:'🐹',name:'แฮมสเตอร์'},{type:'bird',emoji:'🐦',name:'นก'},{type:'fox',emoji:'🦊',name:'จิ้งจอก'}];
    let petTick = null;

    function buildPet(body) {
        body.style.background = 'linear-gradient(180deg,#87CEEB,#98D8C8 50%,#90EE90)';
        const pet = state.globalPet;
        if (!pet.type) {
            body.innerHTML = `<div class="pet-wrap"><div style="color:#2d4a2d;font-weight:700;font-size:16px;text-align:center;font-family:'Segoe UI',sans-serif;margin-bottom:16px;">🐾 เลือกสัตว์เลี้ยง</div><div class="pet-sel">${PET_TYPES.map(p=>`<div class="psi" data-p='${JSON.stringify(p)}'><div class="psiico">${p.emoji}</div><div>${p.name}</div></div>`).join('')}</div></div>`;
            body.querySelectorAll('.psi').forEach(el => el.addEventListener('click', () => { const p=JSON.parse(el.dataset.p); Object.assign(state.globalPet,{type:p.type,emoji:p.emoji,name:p.name,hunger:80,happy:80,energy:80,clean:90,speech:`สวัสดี! ฉันคือ${p.name} ของคุณ! 🥰`}); buildPet(body); }));
            return;
        }
        body.innerHTML = `<div class="pet-wrap"><div style="color:#2d4a2d;font-weight:700;font-size:14px;text-align:center;font-family:'Segoe UI',sans-serif;">${pet.emoji} ${pet.name} ของฉัน</div><div class="pet-stage"><div class="petbnc" id="petemo">${pet.emoji}</div></div><div class="pet-speech" id="petspeech">${pet.speech}</div><div class="pet-stats"><div class="psrow"><span>🍖 หิว</span><div class="psbar"><div class="psfill sfh" id="sfh" style="width:${pet.hunger}%"></div></div><span id="svh">${pet.hunger}%</span></div><div class="psrow"><span>💕 สุข</span><div class="psbar"><div class="psfill sfhp" id="sfhp" style="width:${pet.happy}%"></div></div><span id="svhp">${pet.happy}%</span></div><div class="psrow"><span>⚡ พลัง</span><div class="psbar"><div class="psfill sfe" id="sfe" style="width:${pet.energy}%"></div></div><span id="sve">${pet.energy}%</span></div><div class="psrow"><span>🛁 สะอาด</span><div class="psbar"><div class="psfill sfc" id="sfc" style="width:${pet.clean}%"></div></div><span id="svc">${pet.clean}%</span></div></div><div class="pet-acts"><div class="pabtn" data-a="feed"><div class="paico">🍖</div>ให้อาหาร</div><div class="pabtn" data-a="play"><div class="paico">🎾</div>เล่นด้วย</div><div class="pabtn" data-a="sleep"><div class="paico">💤</div>พักนอน</div><div class="pabtn" data-a="bath"><div class="paico">🛁</div>อาบน้ำ</div><div class="pabtn" data-a="hug"><div class="paico">🤗</div>กอด</div><div class="pabtn" data-a="release" style="border-color:#ff9999;background:rgba(255,150,150,.2);"><div class="paico">👋</div>ปล่อย</div></div></div>`;
        body.querySelectorAll('.pabtn[data-a]').forEach(btn => btn.addEventListener('click', () => {
            const a = btn.dataset.a, pet = state.globalPet;
            if (a === 'release') { if(confirm(`แน่ใจที่จะปล่อย${pet.name}?`)){Object.assign(state.globalPet,{type:null,emoji:'',name:'',hunger:80,happy:75,energy:70,clean:90,speech:''});clearInterval(petTick);buildPet(body);}return; }
            const map = {feed:{hunger:30,happy:5,speech:['อร่อยมาก! 😋','ขอบคุณนะ~ 🍖','อิ่มแล้ว 🥰']},play:{happy:25,energy:-15,hunger:-10,speech:['สนุกมาก! 🎉','เล่นอีกได้ไหม! 🎾','เย้! 🤩']},sleep:{energy:40,speech:['ง่วงนอนแล้ว 💤','...zzz','ขอบคุณนะ 😴']},bath:{clean:40,happy:10,speech:['สดชื่นมาก! 🛁','หอมเลย ✨','ชอบอาบน้ำ!']},hug:{happy:15,speech:['อบอุ่นมาก 🤗','รักเจ้านาย 💕','กอดอีกได้ไหม~']}};
            const act = map[a]; if (!act) return;
            if(act.hunger) pet.hunger=Math.min(100,Math.max(0,pet.hunger+act.hunger));
            if(act.happy) pet.happy=Math.min(100,Math.max(0,pet.happy+act.happy));
            if(act.energy) pet.energy=Math.min(100,Math.max(0,pet.energy+act.energy));
            if(act.clean) pet.clean=Math.min(100,Math.max(0,pet.clean+act.clean));
            pet.speech = act.speech[~~(Math.random()*act.speech.length)];
            updatePetUI();
        }));
        startPetTick(body);
    }

    function updatePetUI() {
        const pet = state.globalPet;
        const sp = document.getElementById('petspeech'); if(sp) sp.textContent = pet.speech;
        [['sfh','svh','hunger'],['sfhp','svhp','happy'],['sfe','sve','energy'],['sfc','svc','clean']].forEach(([bid,vid,key]) => { const b=document.getElementById(bid);if(b)b.style.width=pet[key]+'%';const v=document.getElementById(vid);if(v)v.textContent=pet[key]+'%'; });
    }

    function startPetTick(body) {
        clearInterval(petTick);
        petTick = setInterval(() => {
            const pet = state.globalPet; if(!pet.type) return;
            pet.hunger=Math.max(0,pet.hunger-1); pet.happy=Math.max(0,pet.happy-1); pet.energy=Math.max(0,pet.energy-1); pet.clean=Math.max(0,pet.clean-1);
            if(pet.hunger<30) pet.speech=['หิวแล้ว~ 🥺','ขอกินข้าวด้วยได้ไหม?','กระเพาะร้องแล้ว...'][~~(Math.random()*3)];
            else if(pet.energy<30) pet.speech=['ง่วงนอนแล้ว 💤','เหนื่อยจัง 😴','ขอนอนก่อนนะ~'][~~(Math.random()*3)];
            else if(pet.happy<30) pet.speech=['มาเล่นกันเถอะ! 🎾','น่าเบื่อจัง...','ขอเล่นด้วยได้ไหม?'][~~(Math.random()*3)];
            updatePetUI();
        }, 30000);
    }

    // ===== NOTES =====
    function buildNotes(body, cs) {
        body.style.background = '#f9f5ef';
        const notes = cs.notes;
        body.innerHTML = `<div style="min-height:100%;position:relative;"><div class="nt-hdr"><div class="nt-title">📝 บันทึก</div><button class="nt-add" id="ntadd">+</button></div><div class="nt-list" id="ntlist"></div><div class="nt-editor" id="nteditor"><div class="nt-ehdr"><button id="ntbk">‹</button><button class="ntsave" id="ntsave">บันทึก</button><button class="ntdel" id="ntdel">🗑️</button></div><input class="nt-tinp" id="nttitle" placeholder="หัวเรื่อง..."/><textarea class="nt-binp" id="ntbody" placeholder="เขียนบันทึก..."></textarea></div></div>`;
        renderNtList(notes);
        document.getElementById('ntadd').addEventListener('click', () => { const charId=getCharId();const cs2=getCS(charId); cs2.notes.push({id:'n'+Date.now(),title:'',body:'',date:fmtDate()}); openNtEditor(cs2.notes.length-1,cs2.notes,true); });
        document.getElementById('ntbk').addEventListener('click', () => { document.getElementById('nteditor').classList.remove('open'); const charId=getCharId();renderNtList(getCS(charId).notes); });
        document.getElementById('ntsave').addEventListener('click', () => { const charId=getCharId();const cs2=getCS(charId);const idx=+document.getElementById('nteditor').dataset.idx; if(cs2.notes[idx]!==undefined){cs2.notes[idx].title=document.getElementById('nttitle').value.trim()||'ไม่มีหัวเรื่อง';cs2.notes[idx].body=document.getElementById('ntbody').value;cs2.notes[idx].date=fmtDate();} document.getElementById('nteditor').classList.remove('open'); renderNtList(cs2.notes); showToast('📝','บันทึก','บันทึกเรียบร้อย!'); });
        document.getElementById('ntdel').addEventListener('click', () => { if(!confirm('ลบบันทึกนี้?')) return; const charId=getCharId();const cs2=getCS(charId);const idx=+document.getElementById('nteditor').dataset.idx; cs2.notes.splice(idx,1); document.getElementById('nteditor').classList.remove('open'); renderNtList(cs2.notes); });
    }
    function renderNtList(notes) { const list=document.getElementById('ntlist');if(!list)return;list.innerHTML=notes.length?notes.map((n,i)=>`<div class="nt-card" data-ni="${i}"><div class="nt-ctitle">${n.title||'ไม่มีหัวเรื่อง'}</div><div class="nt-cbody">${(n.body||'').substring(0,80)}${(n.body||'').length>80?'...':''}</div><div class="nt-cdate">${n.date||''}</div></div>`).join(''):`<div style="text-align:center;padding:40px;color:#999;font-family:'Segoe UI',sans-serif;">กด + เพื่อเพิ่มบันทึก</div>`; list.querySelectorAll('.nt-card[data-ni]').forEach(el=>el.addEventListener('click',()=>{const charId=getCharId();openNtEditor(+el.dataset.ni,getCS(charId).notes,false);})); }
    function openNtEditor(idx, notes, isNew) { const ed=document.getElementById('nteditor');ed.classList.add('open');ed.dataset.idx=idx;document.getElementById('nttitle').value=isNew?'':(notes[idx]?.title||'');document.getElementById('ntbody').value=isNew?'':(notes[idx]?.body||'');(isNew?document.getElementById('nttitle'):document.getElementById('ntbody')).focus(); }

    // ===== NOTIFICATION ENGINE =====
    function startNotifEngine() {
        setInterval(() => {
            const charId = getCharId(); if (!charId || charId === '__default__') return;
            if (Math.random() < 0.3) {
                const n = getCharName();
                const msgs = [`${n} ส่งข้อความมาใน LINE`,`${n} ถูกใจรูปของคุณ`,`${n} โพสต์ทวีตใหม่`];
                const icons = ['💬','📸','𝕏']; const apps = ['LINE','Instagram','Twitter'];
                const i = ~~(Math.random()*msgs.length);
                showToast(icons[i], apps[i], msgs[i]);
            }
        }, 120000);
    }

    // ===== INIT =====
    function init() {
        injectCSS();
        buildToast();
        buildFAB();
        buildMenu();
        buildPhoneScreen();
        tickClock();
        setInterval(tickClock, 1000);
        startNotifEngine();
        console.log('%c[Phone Extension] ✅ โหลดสำเร็จ!', 'color:#1db954;font-weight:bold;font-size:14px;');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 500);
    }

})();
