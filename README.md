# 猎境 逆鳞岛 · 潮痕五关版

**[点击试玩 · 高清五关版](https://nisen0808-web.github.io/IslandHunt-Five/)**　｜　[下载离线版](https://github.com/nisen0808-web/IslandHunt-Five/raw/refs/heads/main/index.html)

![五片猎区和首领](preview.jpg)

## 开始

用电脑浏览器打开试玩地址，点击「开始狩猎」或按 Enter。游戏和音效都能离线运行。启动画面按 T 可以观看演示，Esc 退出演示。V 全屏，B 切换声音。在标题画面按 O 可以下载离线版。

主线需要在一轮内打倒五名首领，回到遇难海岸西侧的木筏旁按 E 离岛。岛上各区首尾相连，可以向任一方向出发。小兽可以绕过。离开猎区会让还活着的敌人恢复。通关后按 Enter 进入下一猎季，保留念能力与天赋。

## 操作

| 按键 | 用法 |
| --- | --- |
| WASD / Shift | 移动和加速，W、S 控制远近 |
| J / K | 按住 J 连击回气，按住 K 蓄力再松开破防 |
| 空格 / I | 闪避和跳跃。预警条转金时闪避可触发反击窗口 |
| L / Q | 发动念能力，爆发值满 100 后可以释放必杀 |
| R | 战斗中消耗 24 气，3 秒内抵挡一次攻击 |
| E / F | 互动、捡物和休息，F 吃干粮 |
| N | 搭配六系、兽印和制约。方向键挑选，Enter 确认 |
| U | 打开气的修行。数字 1 到 6 加点，R 免费重置 |
| M / H | 地图和隐藏界面 |
| Esc / Home | 暂停并打开手册，在手册里按 Home 回标题 |

开局两点天赋。每两只小兽或一名首领奖励一点，可投入十二点。满额后的奖励改为最多回复 15 点生命。镜身会让气的上限减半，换取三连踢后的镜像追击。每轮只能在镜身和镜泉中挑一个。

进度保存在当前浏览器可用的本地存储里。跨区、猎获、加点、确认念能力和离开窗口等会触发保存。浏览器限制本地存储时，只能在当前会话继续。在线和离线进度各自保存。本版独立存档，不读取旧三关进度。

## 重新构建

在源码包根目录运行下列命令。主版本构建只需要 Node.js，测试环境为 Node 22。

```sh
node build.cjs
node dev/check.cjs
node dev/coverage.cjs
```

构建结果为 dist/IslandHunt-Five.html。发布新版本时，将它复制到仓库根目录，命名为 index.html。art/tide.json 存放前作画面，shell.html 负责解码。art 中另附四幅新增原图和游戏实际使用的 WebP。修改贴图时保持尺寸比例和动作排列，并同步替换对应的 WebP。

- game.js 控制战斗、天赋、追击、五区与下一猎季。
- stage.js 负责场景、贴图切帧、接地和镜头。hud.js 负责界面。
- nova.js、rune.js、sakuga.js 绘制必杀、招式和命中特效。sound.js 合成音乐和环境声。
- main.js 负责输入、存档与实战演示。演示按固定步长发出操作，不读取玩家进度。

## 浏览器检查与录制

以下开发命令另需 playwright、sharp 和 Chrome。默认路径为 Windows Chrome，也可通过 CHROME 环境变量设置浏览器路径。dev/compact.cjs 生成用于嵌入的 dev/compact.html。dev/offline.cjs 检查下载、读档、演示隔离和沙盒载入。dev/run.cjs 的 pass 模式用临时页面按固定步长跑完整流程，每隔若干帧绘制并截取关键画面。film 模式逐帧录制演示，需浏览器支持 WebCodecs 的 H.264 编码。

```sh
node dev/compact.cjs
node dev/offline.cjs
node dev/run.cjs pass trip
node dev/run.cjs film
ffmpeg -framerate 60 -f h264 -i dev/cut.264 -f f32le -ar 48000 -ac 2 -i dev/score.raw -c:v libx264 -pix_fmt yuv420p -preset veryfast -crf 18 -maxrate 9200k -bufsize 15800k -c:a aac -b:a 192k -af "alimiter=limit=0.92,afade=t=in:d=0.15,afade=t=out:st=139:d=1.8" -movflags +faststart -shortest dist/IslandHunt-Five.mp4
```

dev/result.log 是主版本实测日志，dev/pageresult.log 是嵌入版本实测日志。两版均在 8355 个模拟帧内打倒五名首领和二十只小兽，触发全部六系必杀并离岛。录制另含 96 帧标题。
