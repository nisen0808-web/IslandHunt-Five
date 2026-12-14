# 猎境 逆鳞岛 · 潮痕五关版

**[点击试玩 · 猎装与片头版](https://nisen0808-web.github.io/IslandHunt-Five/)**　｜　[下载离线版](https://github.com/nisen0808-web/IslandHunt-Five/raw/refs/heads/main/index.html)

![五片猎区和首领](preview.jpg)

## 开始

用电脑浏览器打开试玩地址。首次打开先播放 18 秒片头，点击画面开启配乐。按 Esc、空格或 Enter 可以跳到标题，再点「开始狩猎」或按 Enter 登岛。标题页按 P 可重看片头。游戏和音效都能离线运行。启动画面按 T 可以观看演示，Esc 退出演示。V 全屏，B 切换声音。在标题画面按 O 可以下载离线版。

主线需要在一轮内打倒五名首领，回到遇难海岸西侧的木筏旁按 E 离岛。岛上各区首尾相连，可以向任一方向出发。小兽可以绕过。离开猎区会让还活着的敌人恢复。通关后按 Enter 进入下一猎季，保留念能力、天赋、背包里的装备和当前穿搭。

## 第一件装备

从营火向右走到背包旁，按 E 取出雷潮护手，按 G 打开装备，再按 Enter 穿戴。也可以直接去猎杀椰甲蟹。每个猎区击败一只、两只、三只小兽时分别解锁护手、猎装和猎靴，击败该区首领获得吊坠。已经拿过的装备不会重复发放。

![装备界面和月影吊坠试穿](equipment.jpg)

左右切换部位，上下挑选套装。未得到的装备可以试穿并查看来源。选中已收齐的一套按 Z 可一次换上四件。也可以分别穿搭，激活两套的两件效果。四件套同时保留两件效果。

| 套装 | 两件效果 | 四件效果 |
| --- | --- | --- |
| 雷潮 | 普通连击每击额外回 4 气 | 三连踢引雷，追加伤害和定身 |
| 苔牙 | 击倒敌人回 12 生命 | 格挡成功回 18 生命和 24 气 |
| 霜角 | 削韧提高 20% | 破防延长 1 秒并冻结 |
| 月影 | 极限闪避额外获得 18 爆发 | 极限闪避刷新念技能冷却 |
| 焰冠 | 对首领伤害提高 12% | 蓄满的重拳附加 5 秒灼烧 |

## 操作

| 按键 | 用法 |
| --- | --- |
| WASD / Shift | 移动和加速，W、S 控制远近 |
| J / K | 按住 J 连击回气，按住 K 蓄力再松开破防 |
| 空格 / I | 闪避和跳跃。预警条转金时闪避可触发反击窗口。空中按 J 下踢 |
| L / Q | 发动念能力，爆发值满 100 后可以释放必杀 |
| R | 战斗中消耗 24 气，3 秒内抵挡一次攻击 |
| E / F | 互动、捡物和休息，F 吃干粮 |
| G | 装备。1 到 4 切换部位，Enter 穿脱，Z 穿齐整套，G 或 Esc 返回 |
| N | 搭配六系、兽印和制约。方向键挑选，Enter 确认 |
| U | 打开气的修行。数字 1 到 6 加点，R 免费重置 |
| M / H | 地图和隐藏界面 |
| Esc / Home | 暂停并打开手册，在手册里按 Home 回标题 |

连击出手后，提前按下的 K、L、Q 会直接接上，不用等收招；气不够或技能还在冷却时不会取消。按键在 0.3 秒内都会被记住。

### 手柄

| 按键 | 用法 |
| --- | --- |
| 左摇杆 | 移动 |
| A / X | 连击 / 蓄力 |
| B / Y | 闪避 / 跳跃 |
| RB / RT | 念能力 / 必杀 |
| LB / LT | 护体 / 加速 |
| 十字键 上 下 左 右 | 互动 / 干粮 / 装备 / 念能力搭配 |
| Back / Start / 按下左摇杆 | 地图 / 手册 / 天赋 |

菜单里用摇杆或十字键挑选，A 确认，B 返回，X 穿齐整套。

### 触屏

手机和平板横屏打开会出现虚拟按键：左半屏任意位置按下是摇杆，推到外圈为奔跑；右侧是击、蓄、念、必、闪、跳、护、取、食。菜单直接点选。

开局两点天赋。每两只小兽或一名首领奖励一点，可投入十二点。满额后的奖励改为最多回复 15 点生命。镜身会让气的上限减半，换取三连踢后的镜像追击。每轮只能在镜身和镜泉中挑一个。

进度保存在当前浏览器可用的本地存储里。跨区、猎获、加点、确认念能力和离开窗口等会触发保存。浏览器限制本地存储时，只能在当前会话继续。在线和离线进度各自保存。沿用五关版存档，按当前猎季已打倒的小兽、已获兽印和海岸物资袋记录补发装备。此前猎季的小兽记录无法追溯。三关版进度独立。

## 重新构建

在源码包根目录运行下列命令。主版本构建只需要 Node.js，测试环境为 Node 22。

```sh
node build.cjs
node dev/check.cjs
node dev/coverage.cjs
node dev/gear.cjs
node dev/feel.cjs
```

`node dev/sim.cjs` 是平衡模拟：按键机器人用不同流派和熟练度打五个首领，输出胜率、用时和掉血。第二个参数可以试首领生命倍率，例如 `node dev/sim.cjs 24 2.5`，不改游戏本身。

构建结果为 dist/IslandHunt-Five.html。发布新版本时，将它复制到仓库根目录，命名为 index.html。art/tide.json 存放前作画面，shell.html 负责解码。art 中另附七幅原图和游戏实际使用的 WebP。修改贴图时保持尺寸比例和动作排列，并同步替换对应的 WebP。

- game.js 控制战斗、天赋、追击、五区与下一猎季。
- locker.js 管理试穿与装备界面，wardrobe.js 处理角色各动作的配色与配饰。
- intro.js 和 sprint.js 生成片头镜头，overture.js 合成 18 秒配乐。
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

五关演示在 8355 个模拟帧内打倒五名首领和二十只小兽，触发全部六系必杀并离岛。录制另含 96 帧标题。dev/pageresult.log 保留原嵌入版测试记录。

如需验证旧档迁移，取上个五关版本（69bc353）的 index.html 保存到本地，将它的路径作为参数传给 `node dev/upgrade.cjs`。脚本用旧版游戏实跑四个猎区，验证补发、换装、片头控制和重新读取存档。

以下命令可单独录制无界面片头。录制会使用和实战演示相同的临时音视频文件，需先完成上一次转码。

```sh
node dev/run.cjs introfilm
ffmpeg -framerate 60 -f h264 -i dev/cut.264 -f f32le -ar 48000 -ac 2 -i dev/score.raw -c:v libx264 -pix_fmt yuv420p -preset veryfast -crf 17 -maxrate 14500k -bufsize 25000k -c:a aac -b:a 192k -movflags +faststart -shortest dist/IslandHunt-Opening.mp4
```

