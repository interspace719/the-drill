-- 자동 점검용. love . --test       : 여러 판을 끝까지 돌려 오류를 찾는다
--              love . --test film  : 한 판을 스스로 하며 화면을 한 장씩 저장한다
io.stdout:setvbuf("no")
local film, t0, n, runs, res, wait = arg and arg[#arg] == "film", love.timer.getTime(), 0, 0, {}, 0
local function shopStep()
  for i = 1, 4 do local o = R0.shop[i]; if not o.sold and R0.money >= priceOf(o.id) and #R0.ship < 14 then local p = mkPart(R0, o.id, 1); if autoSpot(p) then dropPart(R0, p.uid); buy(i - 1, p.x, p.y, p.rot); return true end end end
  if #R0.store > 0 then local p = R0.store[1]; table.remove(R0.store, 1); if autoSpot(p) then afterChange(); return true end; table.insert(R0.store, p) end
  if R0.money >= cellCostOf(R0) then for y = 0, 6 do for x = 0, 4 do if canGrow(R0, x, y) then buyCell(R0, x, y); afterChange(); return true end end end end
  return false
end
local function steer()
  local best, bx, L, b = 1e9, V.x, LY[V.k + 1], BASE[V.k + 1]
  for x = 26, 190, 16 do local c = math.abs(x - V.x) * .1; for _, o in ipairs(L.objs) do local d = b + o.y - V.y; if o.alive and d > 0 and d < 150 and math.abs(o.x - x) < o.r + 24 then c = c + ((o.t <= 2 or o.t == 7) and objCost(o, L.h, C0.fx) / L.h * .5 or o.t == 5 and -60 or -5) end end; if c < best then best, bx = c, x end end
  V.tx = C0.fx.flip and 216 - bx or bx; if V.ch > 0 and V.P / V.peak < .05 and V.mode < 3 then pressOver() end
end
local function act(slow)
  if wait > 0 then wait = wait - 1; return end
  if SCR == "title" then if slow and TT < 2.2 then return end; SEEN = true; HINTS = 9; startRun(); if film then OPENED = 6; R0.money = 420 end; wait = slow and 45 or 0
  elseif SCR == "shop" then if shopStep() then wait = slow and 11 or 0 else if slow then wait = 20 end; startIgnite() end
  elseif SCR == "fly" then steer()
  elseif SCR == "haul" then if not slow or H0.t > 1.1 and H0.n >= #H0.lines then H0.n = 99; nextAfterHaul(); wait = slow and 40 or 0 end
  elseif SCR == "loot" then give(H0.picks[1]); nextAfterHaul(); wait = slow and 40 or 0
  elseif SCR == "relic" then takeRelic(R0, H0.picks[1]); nextAfterHaul(); wait = slow and 40 or 0
  elseif SCR == "over" or SCR == "end" then if TT > 7 then runs = runs + 1; res[#res + 1] = R0.gate .. "문"; if SCR == "end" and runs % 2 == 0 then tap("go", 0, 0) else startRun(); if runs == 4 then for i = 1, 6 do TUNE.h[i] = TUNE.h[i] ^ 0.6 end end end end end
end
if film then return function() if n >= 1500 then love.event.quit(); return end; for _ = 1, 2 do act(true); tick(1 / 60) end; n = n + 1; local k = n; AFTER = function() love.graphics.captureScreenshot(function(d) d:encode("png", string.format("f%04d.png", k)) end) end end end
return function()
  for _ = 1, 240 do act(false); tick(1 / 60) end; n = n + 1
  if runs >= 10 or n > 2500 then print("판", runs, table.concat(res, " "), "걸린 시간", math.floor(love.timer.getTime() - t0) .. "초", "마지막 화면", SCR); love.event.quit() end
end
