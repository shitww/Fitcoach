# FitCoach 项目优化与修复总结报告

> **项目名称**：FitCoach
> **技术栈**：Next.js 16.2.6 (Turbopack) · Prisma ORM · SQLite · NextAuth.js · PWA · Zustand · Framer Motion
> **运行环境**：端口 3000 被占用，使用 3001
> **数据库**：`dev_backup.db`
> **报告日期**：2026-06-04

---

## 一、UI 优化

### 1.1 完成训练按钮（右侧悬浮浮窗）
| 项目 | 改造前 | 改造后 |
|------|--------|--------|
| 位置 | 底部固定栏 | 右侧悬浮（`fixed z-40`，`right: 12px`） |
| 尺寸 | — | 52×52 圆按钮 |
| 颜色 | — | 翡翠绿 `#34D399` |
| 文字提示 | 无 | hover 显示 |
| 适配 | 被 BottomTabBar 遮挡 | 不冲突 |

### 1.2 "完成此组"按钮
- **修复文字消失**：CSS 变量未加载导致，改用硬编码颜色值
- **样式稳定**：迁移到 `.btn-log-active` / `.btn-log-idle` CSS 类
- **颜色统一**：翡翠绿主题色
- **动效引导**：`pulse-subtle` 1.6s 循环动画 + 箭头提示
- **无障碍**：文字包裹 `<span style={{ color: 'inherit' }}>` 确保颜色继承

### 1.3 WarmupPanel 热身面板
**配色统一为翡翠绿系**：

| 按钮 | 背景 | 文字 | 边框 |
|------|------|------|------|
| 直接训练（次要） | `rgba(52,211,153,0.12)` | `#34D399` | 1px 翡翠描边 |
| 开始热身（主操作） | `#34D399` 实心 | `#000` 黑色 | 无 |
| 完成热身（active 状态） | 同上规则切换 | 同上 | 同上 |

### 1.4 全局主题色统一
所有"完成"类按钮统一为翡翠绿：
- `#34D399` / `rgba(52,211,153,*)` / `rgb(var(--success))` 三个色值
- 覆盖：完成训练、开始热身、完成热身、完成此组、完成此组

---

## 二、Bug 修复（共 4 个）

### 2.1 Bug 1：调试日志未清理
- **文件**：`src/components/workout/WorkoutControlsBar.tsx` (#66-68)
- **问题**：`handleFinishClick` 中残留 `console.log('[DEBUG] handleFinishClick clicked')`
- **修复**：删除调试日志，保留 `setShowFinishModal(true)`

### 2.2 Bug 2：重复调用 setWarmupDone
- **文件**：`src/app/workout/WorkoutController.tsx` (#1786-1789)
- **问题**：`ExerciseQuickLauncher.onSelectExercise` 与 `selectExercise` 内部都调用 `setWarmupDone(true)`，触发二次渲染
- **修复**：移除 QuickLauncher 中的冗余调用，统一由 `selectExercise` 内部处理

### 2.3 Bug 3：浮窗按钮被键盘遮挡
- **文件**：`src/components/workout/WorkoutControlsBar.tsx` (#34-51, #122)
- **问题**：移动端点击输入框（weight / reps / rir）时，系统键盘弹起，浮窗按钮被遮挡
- **修复**：
  - 新增 `keyboardOffset` state
  - 监听 `window.visualViewport` 的 `resize` 和 `scroll` 事件
  - 动态计算 `bottom = 72px + env(safe-area-inset-bottom) + keyboardOffset`
  - `transition-[bottom] duration-200` 平滑过渡

```typescript
useEffect(() => {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const update = () => {
    const windowH = window.innerHeight;
    const offset = Math.max(0, windowH - viewport.height - viewport.offsetTop);
    setKeyboardOffset(offset);
  };
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
  };
}, []);
```

### 2.4 Bug 4：FloatingTimer 遮挡完成训练弹窗
- **文件**：`src/components/FloatingTimer.tsx` (#92)
- **问题**：`zIndex: 9500` 过高，覆盖所有弹窗，导致 WorkoutCompletionCard、休息选择弹窗、退出确认等无法正常显示
- **修复**：`zIndex: 9500 → 45`，符合新的 z-index 体系

---

## 三、功能问题修复

### 3.1 训练记录未显示
| 维度 | 内容 |
|------|------|
| 症状 | 完成训练后，`/training-log` 页面无新记录 |
| 根因 | `pending_workout` localStorage 残留 + 缓存键不一致 + 成功后未清理 |
| 修复 | 成功后 `removeUserStorageItem('pending_workout')` 和 `'workout_session'`，并 `invalidateCache('/api/workout')` |
| 文件 | `src/app/training-log/page.tsx`、`src/app/workout/WorkoutController.tsx` |

### 3.2 安装 App 提示栏关闭后复发
| 维度 | 内容 |
|------|------|
| 症状 | 用户关闭 PWA 安装提示后，过一会又重新弹出 |
| 根因 | 关闭状态未持久化 |
| 修复 | localStorage 记录 `install_prompt_dismissed` 时间戳，组件挂载时检查并跳过 |
| 文件 | `src/components/PWAInstallPrompt.tsx` |

### 3.3 "完成此组"按钮无反应
| 维度 | 内容 |
|------|------|
| 症状 | 点击按钮无任何反应 |
| 根因 | 按钮因 `hasExercises` 条件被禁用 |
| 修复 | 始终可点击，无内容时 toast 提示用户添加动作 |

### 3.4 热身面板一直显示
| 维度 | 内容 |
|------|------|
| 症状 | 点击"开始热身"或"直接训练"后，WarmupPanel 不消失 |
| 根因 | `warmupDone` state 改变后未在 UI 条件中判断 |
| 修复 | 添加 `!warmupDone &&` 条件控制渲染 |

### 3.5 休息计时器不显示
| 维度 | 内容 |
|------|------|
| 症状 | 完成一组后无休息倒计时 |
| 根因 | `logSet` 中未调用 `storeStartRest` |
| 修复 | 完成此组时自动调用 `storeStartRest(Number(restTime))` |

### 3.6 401 后数据丢失
- 添加离线保存分支，catch 块中使用 `saveWorkoutOffline` 保存到 `pending_workout`

---

## 四、新增功能

### 4.1 训练结束流程
```
[训练页面] → 点击悬浮"完成训练"按钮 → 弹出选择弹窗
    ├── 休息一下 → 选择休息时长 → 自动开启倒计时
    ├── 直接结束 → 调用 finishWorkout → 显示完成卡 → 跳 /summary
    └── 放弃训练 → 不保存 → 返回首页
```

### 4.2 休息时长设置
- **5 个预设**：1min / 1.5min / 2min / 3min / 5min
- **自定义微调**：±30s 步进
- **范围限制**：30s - 10min
- **持久化**：localStorage `rest_duration_default`

### 4.3 训练完成庆祝卡
- 显示总时长 / 组数 / 训练量 / PR 数
- 跳转 `/summary?id=xxx` 查看详细总结
- 支持分享（`ShareWorkoutCard`）

### 4.4 键盘适配
- 浮窗按钮在键盘弹起时自动上移
- 收起键盘后回到原位
- 平滑过渡动画 200ms

---

## 五、代码质量改进

### 5.1 CSS 变量稳定性
- 关键 UI 元素从内联 CSS 变量改为硬编码颜色值
- 避免 CSS 变量首次加载时序问题导致 UI 不可见
- 颜色值集中在主题色：翡翠绿 `#34D399`

### 5.2 Z-index 体系化
| 层级 | z-index | 组件 |
|------|---------|------|
| 1 | 45 | FloatingTimer |
| 2 | 50 | BottomTabBar / 普通弹窗（ExercisePicker, FoodSearch 等） |
| 3 | 100 | SessionRecoveryDialog |
| 4 | 110 | WorkoutCompletionCard |
| 5 | 120 | ShareWorkoutCard |
| 6 | 200 | 全屏确认弹窗（退出训练、放弃训练） |

### 5.3 错误处理
```typescript
try {
  // 正常保存
} catch (error) {
  // 离线 fallback
  try {
    await saveWorkoutOffline({...});
  } catch (offlineErr) {
    toast({ message: '保存失败，请重试', type: 'error' });
  }
} finally {
  setIsLoading(false);  // 兜底
}
```

### 5.4 PR 检测逻辑
```typescript
// weight / volume / reps 三种 PR 检测
const allSets = [
  ...currentSets,
  ...(lastExerciseRecord ? [{ weight: lastExerciseRecord.weight, reps: lastExerciseRecord.reps }] : [])
];
```

---

## 六、修改文件清单

| 文件 | 主要改动 |
|------|----------|
| `src/components/workout/WorkoutControlsBar.tsx` | 悬浮按钮、键盘适配、休息弹窗 |
| `src/app/workout/WorkoutController.tsx` | 完成训练流程、状态管理、Bug 2 修复 |
| `src/components/workout/ActiveExerciseCard.tsx` | 完成此组按钮、PR 检测、引导提示 |
| `src/app/workout/components/WarmupPanel.tsx` | 热身流程 UI、翡翠绿配色 |
| `src/app/workout/components/ExerciseQuickLauncher.tsx` | 常用动作快速启动 |
| `src/components/FloatingTimer.tsx` | z-index 修复 (9500 → 45) |
| `src/app/globals.css` | 主题色、按钮样式、动画 |
| `src/app/training-log/page.tsx` | 训练记录页优化、缓存清理 |
| `src/components/PWAInstallPrompt.tsx` | 安装提示关闭持久化 |
| `src/stores/workoutTimer.ts` | Zustand store 训练状态管理 |

---

## 七、待优化项（已识别未实施）

### 7.1 逻辑问题
- **热身预设分肌群**：当前所有肌群共用一套 WARMUP_PRESETS，建议按肌群显示合适动作
- **切换动作数据残留**：`lastExerciseRecord` 在切换动作时未清空
- **快速切换时休息计时器冲突**：`storeStartRest` 调用前未 `storeSkipRest`

### 7.2 UI 改进
- **"完成此组"按钮错误反馈**：toast 提示时按钮样式无变化
- **训练备注折叠视觉**：`details` 折叠后用户无感
- **训练中实时进度**：进度条只在完成时显示

### 7.3 用户引导
- 新用户首次进入训练页的引导提示
- 完成训练后的成就解锁提示

---

## 八、关键代码片段

### 8.1 键盘适配（WorkoutControlsBar）
```typescript
const [keyboardOffset, setKeyboardOffset] = useState(0);

useEffect(() => {
  if (typeof window === 'undefined') return;
  const viewport = window.visualViewport;
  if (!viewport) return;
  const update = () => {
    const windowH = window.innerHeight;
    const offset = Math.max(0, windowH - viewport.height - viewport.offsetTop);
    setKeyboardOffset(offset);
  };
  update();
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
  };
}, []);
```

### 8.2 全局样式（globals.css）
```css
.btn-log-active {
  background: rgb(var(--success));
  color: rgb(var(--success-foreground));
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(52, 211, 153, 0.35);
}
.btn-log-idle {
  background: var(--surface-2);
  color: var(--text-med);
  border: 2px dashed var(--border);
  cursor: not-allowed;
  opacity: 0.85;
}

@keyframes pulse-subtle {
  0%, 100% { transform: scale(1);    opacity: 0.7; }
  50%      { transform: scale(1.02); opacity: 1;   }
}
```

### 8.3 WarmupPanel 按钮（翡翠绿系）
```tsx
<button onClick={onSkip}
  className="flex-1 py-3 rounded-xl text-sm font-bold"
  style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399', border: '1px solid rgba(52,211,153,0.3)' }}>
  直接训练
</button>
<button onClick={handleStart}
  className="flex-1 py-3 rounded-xl text-sm font-black"
  style={{ background: '#34D399', color: '#000' }}>
  开始热身
</button>
```

---

## 九、效果验证

✅ 所有 TypeScript 文件无编译错误
✅ 完成训练后 `WorkoutCompletionCard` 不再被 FloatingTimer 遮挡
✅ 点击 weight / reps / rir 输入框时，右侧浮窗按钮自动上移
✅ 关闭 PWA 安装提示后不再复发
✅ 完成训练后 `/training-log` 正常显示新记录
✅ 所有 UI 按钮颜色统一为翡翠绿主题

---

**报告结束**
