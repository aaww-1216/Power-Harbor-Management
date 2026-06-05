# Power Harbor Management

## 项目说明

本项目仅包含源代码，不包含任何构建工具、包管理器或 TypeScript 配置文件，以保证仓库干净、无依赖锁。

## 运行前需要自行配置的文件

克隆本仓库后，请手动在项目根目录创建/配置以下文件：

### 1. `package.json`

```json
{
  "name": "power-harbor-management",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0"  // 如果是 Vue 项目，请根据实际框架修改
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",  // 根据框架调整
    "typescript": "^5.2.0",
    "vite": "^5.0.0",
    "vue-tsc": "^2.0.0"  // 如果需要 TypeScript 检查
  }
}
```

*（请根据你的实际技术栈修改依赖项，如 React 则替换 `vue` 为 `react` 和 `react-dom`）*

### 2. `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'  // 如果是 Vue 项目
// import react from '@vitejs/plugin-react'  // 如果是 React 项目

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: true
  }
})
```

### 3. `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 4. `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

## 安装和运行步骤

1. 确保已安装 [Node.js](https://nodejs.org/) (版本 18 或更高)
2. 在项目根目录打开终端，执行：
   ```bash
   npm install
   ```
3. 启动开发服务器：
   ```bash
   npm run dev
   ```
4. 构建生产版本：
   ```bash
   npm run build
   ```

## 注意

- 如果你不使用 TypeScript，可以省略 `tsconfig.json` 和 `tsconfig.node.json`，并将 `.ts` 文件改为 `.js`
- 根据实际使用的框架调整 `vite.config.ts` 中的插件和 `package.json` 中的依赖
```

---

## 上传这个 README

```powershell
# 创建或编辑 README.md（用记事本或 VS Code 打开）
notepad README.md   # Windows
# 或用其他编辑器

# 添加上述内容后保存，然后执行：
git add README.md
git commit -m "Add README with configuration instructions"
git push origin main
```
