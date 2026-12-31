function love.conf(t)
  t.identity = "thedrill"; t.version = "11.5"; t.console = false
  t.window.title = "The DRILL"; t.window.icon = "icon.png"; t.window.width = 432; t.window.height = 800; t.window.resizable = true; t.window.minwidth = 216; t.window.minheight = 360; t.window.vsync = 1
  t.modules.physics = false; t.modules.joystick = false; t.modules.video = false
end
