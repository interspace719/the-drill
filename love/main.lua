-- The DRILL - 러브 엔진 쪽 바닥. 규칙과 화면은 웹 판과 같은 코드(src/*.ts)를 Lua 로 변환해 쓴다
local lg, floor, ceil, min, max, cos, sin = love.graphics, math.floor, math.ceil, math.min, math.max, math.cos, math.sin
local utf8 = require("utf8")
local ATLAS = require("atlas")
local MASK_H = 1024
local S, F = ATLAS.spr, ATLAS.fonts
PF = { W = 216, H = 400 }

local atlas, ground, mask, scene, comp, glowOn, white
local lights, amb, con, layer = {}, { 1, 1, 1 }, { 0, 0, 0 }, 0
local quads, cache, missing = {}, {}, {}
local shMask, shGround, shComp, shFinal, sc, ox, oy = nil, nil, nil, nil, 1, 0, 0

local function rgb(c) local q = cache[c]; if not q then q = { floor(c / 65536) / 255, floor(c / 256) % 256 / 255, c % 256 / 255 }; cache[c] = q end; return q end
local function tint(c, a) local q = rgb(c); lg.setColor(q[1] * a, q[2] * a, q[3] * a, glowOn and 0 or a) end
local function sprq(n)
  local q = quads[n]; if q then return q end
  local s = S[n]; if not s then if not missing[n] then missing[n] = true; print("그림 없음", n) end; s = S.w end
  q = { lg.newQuad(s[1], s[2], s[3], s[4], ATLAS.w, ATLAS.h), s[3], s[4], s[1], s[2] }; quads[n] = q; return q
end
local function use(canvas, sh) lg.setCanvas(canvas); lg.setShader(sh); lg.setBlendMode("alpha", "premultiplied"); lg.setScissor() end

function PF:begin(l) layer = l; glowOn = false; if l == 0 then lights = {}; amb = { 1, 1, 1 }; con = { 0, 0, 0 }; use(scene) else use(comp) end end
local function toMask() lg.setCanvas(mask); lg.setShader(shMask); lg.setBlendMode("lighten", "premultiplied"); layer = 9 end
function PF:band(y0, y1)
  lg.setCanvas(mask); lg.setShader(); lg.setBlendMode("replace", "premultiplied"); lg.setColor(0, 0, 0, 0)
  local a, left = floor(y0), ceil(y1) - floor(y0)
  while left > 0 do local m = a % MASK_H; local h = min(left, MASK_H - m); lg.rectangle("fill", 0, m, 216, h); a = a + h; left = left - h end
  layer = -1
end
function PF:stamp(x, y, rx, ry)
  if layer ~= 9 then toMask() end
  local mr = min(rx, ry); local e = 1 + 32 / mr; local m, w, h = y % MASK_H, rx * e, ry * e
  shMask:send("e", { e, mr / 64 }); lg.setColor(1, 1, 1, 1)
  for _, o in ipairs({ 0, MASK_H, -MASK_H }) do local c = m + o; if c + h >= 0 and c - h <= MASK_H then lg.draw(white, x - w, c - h, 0, w * 2, h * 2) end end
end
function PF:ground(cam, tx, ty, k0, k1, edge, refill, heat, t)
  layer = 0; use(scene, shGround); lg.setBlendMode("replace", "premultiplied"); lg.setColor(1, 1, 1, 1)
  shGround:send("uG", ground); shGround:send("uM", mask); shGround:send("uA", { cam, PF.H, edge, refill }); shGround:send("uB", { tx, ty, k0, k1 }); shGround:send("uC", { heat, t })
  lg.draw(white, 0, 0, 0, 216, PF.H); use(scene)
end
function PF:ambient(r, g, b) amb = { r, g, b } end
function PF:cone(x, y, s) con = { x, y, s } end
function PF:light(x, y, r, a, b, c) if #lights < 16 and y > -r and y < PF.H + r then lights[#lights + 1] = { x, y, r, a, b, c } end end
function PF:compose(sx, sy)
  use(comp, shComp); lg.setBlendMode("replace", "premultiplied"); lg.setColor(1, 1, 1, 1)
  local P, Q = {}, {}; for i = 1, 16 do local l = lights[i]; P[i] = l and { l[1], l[2], l[3], 1 } or { 0, 0, 1, 0 }; Q[i] = l and { l[4], l[5], l[6], 0 } or { 0, 0, 0, 0 } end
  shComp:send("uL", unpack(P)); shComp:send("uK", unpack(Q)); shComp:send("uAmb", amb); shComp:send("uCone", con); shComp:send("uR", { PF.W, PF.H, sx, sy })
  lg.draw(scene, 0, 0); layer = -1
end
PF["end"] = function(self, split, flash, c)
  lg.setCanvas(); lg.setShader(shFinal); lg.setScissor(); lg.setBlendMode("replace", "premultiplied"); lg.setColor(1, 1, 1, 1); local q = rgb(c)
  shFinal:send("uR", { PF.W, PF.H, 216 * sc, PF.H * sc }); shFinal:send("uX", min(3, split)); shFinal:send("uF", { q[1], q[2], q[3], flash })
  lg.draw(comp, ox, oy, 0, sc, sc); lg.setShader(); lg.setBlendMode("alpha")
end
function PF:glow(o) glowOn = o end
function PF:sw(n) return sprq(n)[2] end
function PF:sh(n) return sprq(n)[3] end
function PF:spr(n, x, y, c, a) tint(c, a); lg.draw(atlas, sprq(n)[1], x, y) end
function PF:sprx(n, cx, cy, rot, kx, ky, c, a) local q = sprq(n); tint(c, a); if rot == 0 and kx == 1 and ky == 1 then lg.draw(atlas, q[1], floor(cx - q[2] / 2 + 0.5), floor(cy - q[3] / 2 + 0.5)) else lg.draw(atlas, q[1], cx, cy, rot, kx, ky, q[2] / 2, q[3] / 2) end end
function PF:rect(x, y, w, h, c, a) tint(c, a); lg.draw(atlas, sprq("w")[1], x, y, 0, w, h) end
function PF:bit(cx, cy, w, h, rot, c, a) tint(c, a); lg.draw(atlas, sprq("w")[1], cx, cy, rot, w, h, 0.5, 0.5) end
local nq = {}
function PF:nine(n, x, y, w, h, c, a)
  local q = sprq(n); local sw, sh = q[2], q[3]; x, y, w, h = floor(x + 0.5), floor(y + 0.5), floor(w + 0.5), floor(h + 0.5); local e = min(sw == 20 and 5 or 8, floor(w / 2), floor(h / 2)); if e < 1 then return end
  local key = n .. e; local t = nq[key]
  if not t then t = {}; local X, Y = { { 0, e }, { e, sw - 2 * e }, { sw - e, e } }, { { 0, e }, { e, sh - 2 * e }, { sh - e, e } }; for j = 1, 3 do for i = 1, 3 do t[#t + 1] = lg.newQuad(q[4] + X[i][1], q[5] + Y[j][1], X[i][2], Y[j][2], ATLAS.w, ATLAS.h) end end; t.mw, t.mh = sw - 2 * e, sh - 2 * e; nq[key] = t end
  tint(c, a); local px, pw, py, ph = { x, x + e, x + w - e }, { 1, (w - 2 * e) / t.mw, 1 }, { y, y + e, y + h - e }, { 1, (h - 2 * e) / t.mh, 1 }
  for j = 1, 3 do for i = 1, 3 do if pw[i] > 0 and ph[j] > 0 then lg.draw(atlas, t[(j - 1) * 3 + i], px[i], py[j], 0, pw[i], ph[j]) end end end
end
function PF:clip(x, y, w, h) lg.setScissor(max(0, floor(x + 0.5)), max(0, floor(y + 0.5)), max(0, floor(w + 0.5)), max(0, floor(h + 0.5))) end
function PF:noclip() lg.setScissor() end

local gq = {}
local function each(s, f) -- 글자 하나씩
  local g, out = F[f + 1].g, {}
  for _, code in utf8.codes(s) do local ch = utf8.char(code); local q = g[ch]; if not q and ch ~= " " and not missing[ch .. f] then missing[ch .. f] = true; print("글자 없음", ch, f) end; out[#out + 1] = q or { 0, 0, 0, 0, 0, 0, 6 } end
  return out
end
local lineCache, lineN = {}, 0
local function line(s, f) local k = f .. s; local l = lineCache[k]; if not l then if lineN > 600 then lineCache, lineN = {}, 0 end; l = each(s, f); lineCache[k] = l; lineN = lineN + 1 end; return l end
local function glyph(q) local k = q[1] * 4096 + q[2]; local g = gq[k]; if not g then g = lg.newQuad(q[1], q[2], q[3], q[4], ATLAS.w, ATLAS.h); gq[k] = g end; return g end
function PF:width(s, f) local w = 0; for _, q in ipairs(line(s, f)) do w = w + q[7] end; return w end
function PF:text(s, x, y, f, c, a, al) if al ~= 0 then x = x - self:width(s, f) * al end; x, y = floor(x + 0.5), floor(y + 0.5); tint(c, a); for _, q in ipairs(line(s, f)) do if q[3] > 0 then lg.draw(atlas, glyph(q), x + q[5], y + q[6]) end; x = x + q[7] end end
function PF:textx(s, cx, cy, f, k, rot, c, a)
  local w, h = self:width(s, f), F[f + 1].h; if rot == 0 and k == 1 then self:text(s, cx - w / 2, cy - h / 2, f, c, a, 0); return end
  local C, D, x = cos(rot), sin(rot), -w / 2; tint(c, a)
  for _, q in ipairs(line(s, f)) do if q[3] > 0 then local gx, gy = (x + q[5]) * k, (-h / 2 + q[6]) * k; lg.draw(atlas, glyph(q), cx + gx * C - gy * D, cy + gx * D + gy * C, rot, k, k) end; x = x + q[7] end
end
function PF:wrap(s, f, w) local out, l = {}, ""; for word in s:gmatch("[^ ]+") do local t = l ~= "" and l .. " " .. word or word; if self:width(t, f) > w and l ~= "" then out[#out + 1] = l; l = word else l = t end end; out[#out + 1] = l; return out end

function PF:load(k) if love.filesystem.getInfo(k .. ".txt") then return (love.filesystem.read(k .. ".txt")) or "" end; return "" end
function PF:save(k, v) love.filesystem.write(k .. ".txt", v) end
local SND, LOOPS = {}, {}
function PF:play(n, v, r) local p = SND[n]; if not p then return end; local s; for _, q in ipairs(p) do if not q:isPlaying() then s = q; break end end; if not s then if #p < 6 then s = p[1]:clone(); p[#p + 1] = s else s = p[1]; s:stop() end end; s:setVolume(min(1, v * 0.8)); s:setPitch(max(0.05, r)); s:play() end
function PF:loop(n, v, r) local s = LOOPS[n]; if not s then return end; if v <= 0.002 then if s:isPlaying() then s:stop() end; return end; s:setVolume(min(1, v)); s:setPitch(max(0.05, r)); if not s:isPlaying() then s:play() end end
function PF:mute(o) love.audio.setVolume((o or TEST) and 0 or 1) end -- 자동 점검(--test) 중에는 늘 소리를 끈다

local function fit()
  local w, h = lg.getDimensions(); local H = max(360, min(480, floor(216 * h / w / 2 + 0.5) * 2)); sc = min(w / 216, h / H); ox, oy = floor((w - 216 * sc) / 2), floor((h - H * sc) / 2)
  if H ~= PF.H or not scene then PF.H = H; scene = lg.newCanvas(216, H, { dpiscale = 1 }); comp = lg.newCanvas(216, H, { dpiscale = 1 }); comp:setFilter("linear", "linear"); mLo, mHi = -9999, -9999 end
end
function love.load(arg)
  math.randomseed(os.time()); lg.setDefaultFilter("nearest", "nearest"); atlas = lg.newImage("atlas.png"); ground = lg.newImage("ground.png"); mask = lg.newCanvas(216, MASK_H, { dpiscale = 1 })
  local id = love.image.newImageData(1, 1); id:setPixel(0, 0, 1, 1, 1, 1); white = lg.newImage(id)
  local shaders = require("shaders"); shMask = lg.newShader(shaders.mask); shGround = lg.newShader(shaders.ground); shComp = lg.newShader(shaders.compose); shFinal = lg.newShader(shaders.final)
  for _, f in ipairs(love.filesystem.getDirectoryItems("wav")) do local n = f:gsub("%.wav$", ""); local s = love.audio.newSource("wav/" .. f, "static"); if n == "drill" or n == "jet" or n == "grind" or n == "wind" then s:setLooping(true); LOOPS[n] = s else SND[n] = { s } end end
  fit(); for _, m in ipairs({ "anch", "core", "fx", "ship", "fly", "shop", "main_game" }) do require(m) end; boot()
  if arg and arg[1] == "--test" then TEST = require("test"); PF:mute(true) end
end
function love.resize() fit() end
-- 굴을 새기는 일은 계산 중에도 일어나므로, 끝나면 그리던 판을 꼭 되돌린다
local function clean() lg.setCanvas(); lg.setShader(); lg.setScissor(); lg.setBlendMode("alpha"); lg.setColor(1, 1, 1, 1); layer = -1 end
function love.update(dt) if TEST then TEST(dt) else tick(dt) end; clean() end
function love.draw() draw(); clean(); if AFTER then AFTER() end end
local touchId
local function at(x, y) return (x - ox) / sc, (y - oy) / sc end
function love.mousepressed(x, y, b, touch) if b == 1 and not touch then onDown(at(x, y)) end end
function love.mousemoved(x, y, _, _, touch) if not touch then onMove(at(x, y)) end end
function love.mousereleased(x, y, b, touch) if b == 1 and not touch then onUp(at(x, y)) end end
function love.touchpressed(id, x, y) if not touchId then touchId = id; onDown(at(x, y)) end end
function love.touchmoved(id, x, y) if id == touchId then onMove(at(x, y)) end end
function love.touchreleased(id, x, y) if id == touchId then touchId = nil; onUp(at(x, y)) end end
local KEY = { left = "left", a = "left", right = "right", d = "right", space = "space", r = "r" }
function love.keypressed(k, _, rep) if k == "f11" then love.window.setFullscreen(not love.window.getFullscreen()); return end; if KEY[k] and not rep then onKey(KEY[k], true) end end
function love.keyreleased(k) if KEY[k] then onKey(KEY[k], false) end end
