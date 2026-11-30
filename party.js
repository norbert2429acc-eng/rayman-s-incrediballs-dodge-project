(function () {
  var SERVER_URL = "wss://rid-server-production.up.railway.app";
  var ws = null, myNetId = "", currentRoomId = "", isHost = false, knownPlayers = [], detectedCountry = "ru", gamePreloaded = false;
  window._RID_PARTY_PLAYERS = [];
  window._RID_SHARED_SEED = 123456;

  function guessCountryInstant() {
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
      if (tz.indexOf("almaty") !== -1 || tz.indexOf("astana") !== -1 || tz.indexOf("qyzylorda") !== -1 || tz.indexOf("aqtobe") !== -1) return "kz";
      if (tz.indexOf("minsk") !== -1) return "by";
      if (tz.indexOf("kyiv") !== -1 || tz.indexOf("kiev") !== -1) return "ua";
      if (tz.indexOf("tashkent") !== -1) return "uz";
    } catch (e) {}
    return "ru";
  }

  detectedCountry = guessCountryInstant();
  try {
    var fm = (window.__require || window.require)("CountryFlagsManager");
    if (fm && fm.NgcCountryFlagsManager && fm.NgcCountryFlagsManager.inst) fm.NgcCountryFlagsManager.inst.localCountry = detectedCountry;
  } catch (e) {}

  function getCountryCode() {
    return detectedCountry || "ru";
  }

  function applySharedSeed(seed) {
    var s = (seed || 123456) >>> 0;
    window._RID_SHARED_SEED = s;
    Math.random = function () {
      s += 0x6D2B79F5;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try {
      var rs = (window.__require || window.require)("RSeed");
      if (rs && rs.default) rs.default.getInst().setSeed(window._RID_SHARED_SEED);
    } catch (e) {}
  }

  function preloadGameArena() {
    if (gamePreloaded) return;
    gamePreloaded = true;
    try {
      var req = window.__require || window.require;
      var sm = req("ScreenManager"), ut = req("Utils");
      if (sm && sm.default && sm.default.inst && !sm.default.inst.screenPrefabs[sm.MenuID.Game]) {
        ut.Utils.loadPrefabResource(sm.MenuPath.Game).then(function (prefab) { sm.default.inst.screenPrefabs[sm.MenuID.Game] = prefab; });
      }
    } catch (e) {}
  }

  function findComp(fn) {
    var c = window.cc && cc.find("Canvas");
    return c ? c.getComponentsInChildren(cc.Component).find(fn) : null;
  }
      var pendingStartFn = null;
  window._RID_ME_PLR = null;
  window._RID_REMOTES = {};

  function connectWS(onReady) {
    if (ws && ws.readyState === WebSocket.OPEN) { if (onReady) onReady(); return; }
    ws = new WebSocket(SERVER_URL);
    ws.onopen = function () { if (onReady) onReady(); };
    ws.onmessage = function (ev) {
      var msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
      var mgr = findComp(function (x) { return x && x.partyRoomUI && x.onClickRequestJoinGame; });
      if (msg.type === "YOUR_ID") myNetId = msg.id;
      if (msg.type === "ROOM_UPDATE" && mgr) {
        currentRoomId = msg.roomId; isHost = (msg.hostId === myNetId); mgr._roomCode = msg.roomId;
        mgr._QRCodeShortenLink = window.location.origin + window.location.pathname + "?partyID=" + msg.roomId;
        mgr.switchMenu(1); preloadGameArena();
        knownPlayers.forEach(function (id) { if (!msg.players.some(function (p) { return p.netID === id; })) try { mgr.partyRoomUI.removeUser(id); } catch (e) {} });
        msg.players.forEach(function (p) { if (knownPlayers.indexOf(p.netID) === -1) try { mgr.partyRoomUI.addUser({ netID: p.netID, playerName: p.playerName, isHost: p.isHost, payload: { avatarUrl: "" } }, isHost); } catch (e) {} });
        knownPlayers = msg.players.map(function (p) { return p.netID; }); window._RID_PARTY_PLAYERS = msg.players;
      }
      if (msg.type === "PREPARE_GAME" && mgr) {
        applySharedSeed(msg.seed);
        window._RID_ME_PLR = null;
        window._RID_REMOTES = {};
        window._RID_PARTY_PLAYERS = (msg.players || []).map(function (p) { return { netID: p.id || p.netID, playerName: p.name || p.playerName, skin: p.skin }; });
        mgr.startGamePlay({});
      }
      if (msg.type === "BEGIN_COUNTDOWN" && pendingStartFn) {
        var fn = pendingStartFn; pendingStartFn = null; fn();
      }
      if (msg.type === "PLAYER_MOVED") {
        var remote = window._RID_REMOTES[msg.id];
        if (!remote) {
          var keys = Object.keys(window._RID_REMOTES);
          if (keys.length === 1) remote = window._RID_REMOTES[keys.slice(0, 1).pop()];
        }
        if (remote && remote.node && typeof msg.row === "number" && typeof msg.col === "number") {
          remote._targetX = msg.row;
          remote._targetY = msg.col;
          if (remote.charFSM && remote.charFSM.setCondition) remote.charFSM.setCondition("jumpInput", true);
        }
      }
      if (msg.type === "ERROR") alert(msg.text || "Ошибка комнаты");
    };
    ws.onclose = function () { setTimeout(function () { if (currentRoomId) connectWS(); }, 2000); };
  }

  function getMyName() {
    var main = findComp(function (x) { return x && x.setState && x.workState_InitSettle; });
    return ((main && main.localUserName) ? main.localUserName : "Player" + Math.floor(100 + Math.random() * 899)) + "|" + getCountryCode();
  }

  function installGameHook(game) {
    if (!game || game._mpInstalled) return;
    game._mpInstalled = true;
    var origInit = game.initGame;
    game.initGame = function () { if (currentRoomId) applySharedSeed(window._RID_SHARED_SEED); return origInit.apply(this, arguments); };
    var origStartGame = game.startGame;
    game.startGame = function () {
      if (!currentRoomId) return origStartGame.apply(this, arguments);
      var self = this;
      this.loadLevel().then(function () {
        self.attachHazardManager();
        pendingStartFn = function () {
          self.startSpawningHazard();
          self.gameCamera.startCamera();
          if (self.fixedUIComp && self.fixedUIComp.countDownUI) self.fixedUIComp.countDownUI.onStart();
          self.impl.startGameplay();
        };
        if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ARENA_READY" }));
        else if (pendingStartFn) { var f = pendingStartFn; pendingStartFn = null; f(); }
      });
    };
    var origSpawn = game.spawnOfflinePlayers;
    game.spawnOfflinePlayers = function () {
      if (!currentRoomId || !window._RID_PARTY_PLAYERS.length) return origSpawn.apply(this, arguments);
      applySharedSeed(window._RID_SHARED_SEED);
      var self = this;
      if (self.impl && self.impl.botEngine) { self.impl.botEngine.next = function () {}; self.impl.botEngine.ais = []; }
      var shape = (this.impl.playerSpawner.getNineTilesGroupShape() || []).slice().sort(function (a, b) {
        return (a.row * 100 + a.col) - (b.row * 100 + b.col);
      });
      var fixedSpots = shape.length >= 4
        ? [shape.slice(0, 1).pop(), shape.slice(2, 3).pop(), shape.slice(6, 7).pop(), shape.slice(8, 9).pop()]
        : [{ row: 7, col: 7 }, { row: 7, col: 9 }, { row: 9, col: 7 }, { row: 9, col: 9 }];
      window._RID_PARTY_PLAYERS.slice().sort(function (a, b) { return String(a.netID).localeCompare(String(b.netID)); }).forEach(function (p, i) {
        try {
          var pos = fixedSpots.slice(i % fixedSpots.length, (i % fixedSpots.length) + 1).pop();
          var isMe = (p.netID === myNetId);
          var raw = String(p.playerName || ("Player" + (i + 1) + "|" + getCountryCode())), sep = raw.indexOf("|");
          var plr = self.createPlayer(pos.row, pos.col, sep !== -1 ? raw.substring(0, sep) : raw, (sep !== -1 ? raw.substring(sep + 1) : getCountryCode()).toLowerCase(), p.skin || "naked", isMe, !isMe);
          if (plr && plr.attachIDs) plr.attachIDs(p.netID, p.netID);
          if (isMe) {
            window._RID_ME_PLR = plr;
          } else {
            if (plr && plr.impl) plr.impl.isBot = false;
            window._RID_REMOTES[p.netID] = plr;
          }
        } catch (e) {}
      });
    };
  }

      var dbgEl = null;
  function setDbg(txt) {
    if (!dbgEl) {
      dbgEl = document.createElement("div");
      dbgEl.style.cssText = "position:fixed;top:4px;left:4px;z-index:99999;background:rgba(0,0,0,0.6);color:#0f0;font:11px monospace;padding:2px 6px;pointer-events:none;";
      document.body.appendChild(dbgEl);
    }
    dbgEl.textContent = txt;
  }

  var afterUpdateHooked = false, lastRxTxt = "wait";
  function syncRemotePositions() {
    Object.keys(window._RID_REMOTES).forEach(function (id) {
      var r = window._RID_REMOTES[id];
      if (r && r.node && typeof r._targetX === "number" && typeof r._targetY === "number") {
        var nx = r.node.x + (r._targetX - r.node.x) * 0.5;
        var ny = r.node.y + (r._targetY - r.node.y) * 0.5;
        if (Math.abs(r._targetX - nx) < 1) nx = r._targetX;
        if (Math.abs(r._targetY - ny) < 1) ny = r._targetY;
        r.node.x = nx;
        r.node.y = ny;
        r.node.setPosition(nx, ny);
        if (r.destination) { r.destination.x = nx; r.destination.y = ny; }
        lastRxTxt = Math.round(nx) + "," + Math.round(ny);
      }
    });
  }

  var hooked = false, inviteChecked = false, lastX = null, lastY = null;
  setInterval(function () {
    if (window.cc && cc.Component && !cc.Component.prototype._ridHooked) {
      cc.Component.prototype._ridHooked = true;
      var oL = cc.Component.prototype.onLoad, oE = cc.Component.prototype.onEnable;
      cc.Component.prototype.onLoad = function () { if (this && this.spawnOfflinePlayers) installGameHook(this); if (oL) return oL.apply(this, arguments); };
      cc.Component.prototype.onEnable = function () { if (this && this.spawnOfflinePlayers) installGameHook(this); if (oE) return oE.apply(this, arguments); };
    }
    if (!afterUpdateHooked && window.cc && cc.director && cc.Director) {
      afterUpdateHooked = true;
      cc.director.on(cc.Director.EVENT_AFTER_UPDATE, syncRemotePositions);
    }
    var game = findComp(function (x) { return x && x.spawnOfflinePlayers && x.initGame; });
    if (game) {
      installGameHook(game);
      if (currentRoomId && game.impl && game.impl.botEngine) { game.impl.botEngine.next = function () {}; game.impl.botEngine.ais = []; }
      var me = window._RID_ME_PLR;
      if (currentRoomId && me && me.node) {
        var nx = Math.round(me.node.x), ny = Math.round(me.node.y);
        setDbg("ME:" + nx + "," + ny + " | REM:" + lastRxTxt + " | WS:" + (ws ? ws.readyState : -1));
        if (ws && ws.readyState === WebSocket.OPEN && (lastX === null || Math.abs(nx - lastX) > 1 || Math.abs(ny - lastY) > 1)) {
          lastX = nx; lastY = ny;
          ws.send(JSON.stringify({ type: "MOVE", row: nx, col: ny }));
        }
      }
    }
    var mgr = findComp(function (x) { return x && x.partyRoomUI && x.onClickRequestJoinGame; });
    if (mgr && !hooked) {
      hooked = true;
      mgr.onClickRequestJoinGame = function () { knownPlayers = []; lastX = null; lastY = null; connectWS(function () { ws.send(JSON.stringify({ type: "CREATE_ROOM", name: getMyName(), skin: "naked" })); }); };
      mgr.requestToJoinParty = function (code) { if (!code) return; knownPlayers = []; lastX = null; lastY = null; connectWS(function () { ws.send(JSON.stringify({ type: "JOIN_ROOM", roomId: String(code).trim(), name: getMyName(), skin: "naked" })); }); };
      mgr.requestStartParty = function () { if (ws && ws.readyState === WebSocket.OPEN && currentRoomId) ws.send(JSON.stringify({ type: "START_GAME" })); else mgr.startGamePlay({}); };
      mgr.isHost = function () { return isHost; };
    }
    var codeDlg = mgr && findComp(function (x) { return x && x.onGetRoomInfoSuccess && !x._codeHooked; });
    if (codeDlg) {
      codeDlg._codeHooked = true;
      codeDlg.node.getComponentsInChildren(cc.Button).forEach(function (b) {
        var n = b.node.name.toLowerCase();
        if (n.indexOf("close") === -1 && n.indexOf("cancel") === -1) {
          b.clickEvents = [];
          b.node.on("click", function () {
            var eb = codeDlg.node.getComponentInChildren(cc.EditBox);
            if (eb && eb.string.trim()) { codeDlg.node.active = false; mgr.requestToJoinParty(eb.string.trim()); }
          });
        }
      });
    }
    var main = findComp(function (x) { return x && x.setState && x.workState_InitSettle; });
    if (mgr && main && !inviteChecked && main.appState === 1) {
      var inv = new URLSearchParams(window.location.search).get("partyID");
      if (inv) { inviteChecked = true; main.setState(4); setTimeout(function () { mgr.requestToJoinParty(inv); }, 400); }
    }
  }, 50);
})();

