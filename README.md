# FitCoach - 健身追踪应用

## 快速开始

### 1. 安装依赖

```bash
npm install
# 或者
pnpm install
```

### 2. 配置环境变量

```bash
# 复制示例配置
cp .env.example .env
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库架构
npm run db:push

# 运行种子数据（推荐按顺序）
npx tsx prisma/seed-exercises-cn.ts    # 导入中文动作库
npx tsx prisma/seed-foods-cn.ts        # 导入中文食物库
npm run db:seed                        # 创建演示账号
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

---

## 演示账号

- **邮箱**: `demo@fitcoach.com`
- **密码**: `demo123`

---

## 数据库相关命令

```bash
# 查看和编辑数据库
npm run db:studio

# 生成新的迁移文件
npm run db:migrate

# 重新生成 Prisma Client
npm run db:generate
```

---

## 项目结构

```
FitCoach/
├── prisma/
│   ├── schema.prisma          # 数据库模型
│   ├── seed.ts                # 基础种子
│   ├── seed-exercises-cn.ts   # 中文动作库
│   ├── seed-foods-cn.ts       # 中文食物库
│   └── migrations/            # 数据库迁移
├── src/
│   ├── app/                   # Next.js App Router
│   ├── components/            # React 组件
│   └── lib/                   # 工具库
└── package.json
```
