# Chat Matcher Frontend

这是一个使用现代前端技术栈构建的聊天匹配系统前端项目。

## 技术栈

- **pnpm** - 快速、节省磁盘空间的包管理器
- **React 19** - 用于构建用户界面的 JavaScript 库
- **TypeScript** - 带有类型定义的 JavaScript 超集
- **HeroUI** - 基于 React 的现代 UI 组件库
- **TailwindCSS** - 原子化 CSS 框架
- **Vite** - 快速的前端构建工具

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm run dev
```

### 构建生产版本

```bash
pnpm run build
```

### 预览生产构建

```bash
pnpm run preview
```

## 项目结构

```
src/
├── components/          # 可复用组件
├── pages/              # 页面组件
├── hooks/              # 自定义 React Hooks
├── utils/              # 工具函数
├── types/              # TypeScript 类型定义
├── styles/             # 样式文件
└── App.tsx             # 主应用组件
```

## 开发规范

- 使用 TypeScript 进行开发
- 遵循 ESLint 代码规范
- 使用 HeroUI 组件库
- 采用 TailwindCSS 进行样式开发
- 使用 pnpm 管理依赖

## 许可证

MIT