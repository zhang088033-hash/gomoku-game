# 五子棋 Gomoku Game

> 一个基于原生 HTML5 + CSS3 + JavaScript 实现的五子棋小游戏，无任何第三方依赖。

🎮 **在线体验**：[https://zhang088033-hash.github.io/gomoku-game/](https://zhang088033-hash.github.io/gomoku-game/)

---

## 功能特性

- 15×15 标准棋盘，Canvas 渲染
- 棋子带渐变立体效果，最后一手红色十字标注
- 胜负自动判断（横 / 纵 / 斜四方向五连）
- 平局检测（棋盘落满）
- 悔棋功能（逐步回退）
- 重新开始
- 游戏结束弹窗（黑棋 / 白棋 / 平局各有专属图标）
- 响应式布局，支持手机端

## 项目结构

```
gomoku-game/
├── index.html        # 页面入口
├── css/
│   └── style.css     # 样式（CSS 变量 + BEM 命名）
├── js/
│   └── game.js       # 游戏逻辑（棋盘绘制 / 落子 / 胜负判断）
└── .gitignore
```

## 快速开始

无需安装任何依赖，直接用浏览器打开即可：

```bash
# 克隆项目
git clone https://github.com/zhang088033-hash/gomoku-game.git

# 进入目录，用浏览器打开
cd gomoku-game
open index.html        # macOS
start index.html       # Windows
```

## 游戏规则

1. 黑棋先行，双方轮流落子
2. 率先在横、纵、斜任意方向连成 **5 颗**棋子者获胜
3. 棋盘落满无人获胜则为**平局**

## 技术栈

| 技术 | 说明 |
|------|------|
| HTML5 Canvas | 棋盘与棋子绘制 |
| CSS3 变量 | 统一主题色管理 |
| BEM 命名规范 | CSS 模块化 |
| 原生 ES6+ JS | 无框架、无依赖 |

## 开发规范

- 使用 `const` / `let`，禁止 `var`
- 箭头函数 + 解构赋值
- 全程中文注释
- 语义化 HTML + `aria` 无障碍属性

## License

[MIT](https://opensource.org/licenses/MIT)
