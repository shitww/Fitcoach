'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Check, Minus, Plus, X } from 'lucide-react';
import { useWorkoutTimer } from '@/stores/workoutTimer';
import { logger } from '@/lib/logger';
import { getUserStorageItem, setUserStorageItem } from '@/lib/user-storage';

const REST_PRESETS = [60, 90, 120, 180, 300]; // 1, 1.5, 2, 3, 5 分钟
const DEFAULT_REST_SEC = 120; // 默认 2 分钟

interface WorkoutControlsBarProps {
  userId: string;
  hasExercises: boolean;
  onFinish: () => Promise<void> | void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m > 0 && s > 0) return `${m}分${s}秒`;
  if (m > 0) return `${m}分钟`;
  return `${s}秒`;
}

export default function WorkoutControlsBar({ userId, hasExercises, onFinish }: WorkoutControlsBarProps) {
  const { startRest, isRestActive } = useWorkoutTimer();
  const [showRestModal, setShowRestModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [restDuration, setRestDuration] = useState<number>(DEFAULT_REST_SEC);
  // 键盘弹起时让悬浮按钮上移，避免遮挡输入框
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      // 当 visualViewport 高度明显小于 window.innerHeight，说明键盘弹起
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

  // 加载用户自定义默认休息时长
  useEffect(() => {
    if (!userId) return;
    const stored = getUserStorageItem(userId, 'rest_duration_default');
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (Number.isFinite(parsed) && parsed >= 30 && parsed <= 600) {
        setRestDuration(parsed);
      }
    }
  }, [userId]);

  // 持久化用户选择的休息时长
  useEffect(() => {
    if (!userId) return;
    setUserStorageItem(userId, 'rest_duration_default', String(restDuration));
  }, [userId, restDuration]);

  // 休息计时器启动后自动关闭弹窗
  useEffect(() => {
    if (isRestActive) {
      setShowRestModal(false);
    }
  }, [isRestActive]);

  const handleRest = () => {
    setShowRestModal(true);
  };

  const confirmRest = () => {
    startRest(restDuration);
  };

  const handleFinishClick = () => {
    setShowFinishModal(true);
  };

  const confirmFinish = async () => {
    setIsFinishing(true);
    try {
      await onFinish();
    } catch (e) {
      logger.error('Finish workout error:', e);
    } finally {
      setIsFinishing(false);
      setShowFinishModal(false);
    }
  };

  const adjustRest = (delta: number) => {
    setRestDuration(prev => {
      const next = prev + delta;
      if (next < 30) return 30;
      if (next > 600) return 600;
      return next;
    });
  };

  return (
    <>
      {/* 右侧悬浮操作栏（不与底部导航冲突） */}
      <div
        className="fixed z-40 flex flex-col gap-2 transition-[bottom] duration-200"
        style={{
          right: 12,
          bottom: `calc(72px + env(safe-area-inset-bottom, 0px) + ${keyboardOffset}px)`,
        }}
      >
        {/* 休息按钮 */}
        <div className="group relative">
          <button
            onClick={handleRest}
            disabled={!hasExercises || isRestActive}
            aria-label="休息一下"
            className="rounded-full transition-all active:scale-95 disabled:opacity-40"
            style={{
              width: 52, height: 52,
              background: 'var(--surface)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: hasExercises && !isRestActive ? 'pointer' : 'not-allowed',
            }}
          >
            <Coffee className="w-5 h-5" />
          </button>
          <span
            className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
            style={{ background: 'var(--surface)', color: 'var(--foreground)', border: '1px solid var(--border)' }}
          >
            休息
          </span>
        </div>

        {/* 完成训练按钮 */}
        <div className="group relative">
          <button
            onClick={handleFinishClick}
            disabled={isFinishing}
            aria-label="完成训练"
            className="rounded-full transition-all active:scale-95 disabled:opacity-40"
            style={{
              width: 52, height: 52,
              background: 'rgb(var(--success))',
              color: 'rgb(var(--success-foreground))',
              border: 'none',
              boxShadow: '0 4px 14px rgba(52, 211, 153, 0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: isFinishing ? 'not-allowed' : 'pointer',
            }}
          >
            <Check className="w-5 h-5" />
          </button>
          <span
            className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
            style={{ background: 'var(--accent)', color: 'var(--accent-text, #000)' }}
          >
            完成
          </span>
        </div>
      </div>

      {/* 休息时长选择弹窗 */}
      <AnimatePresence>
        {showRestModal && (
          <>
            <motion.div
              key="rest-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRestModal(false)}
              style={{
                position: 'fixed', inset: 0,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                zIndex: 9600,
              }}
            />
            <motion.div
              key="rest-modal"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                zIndex: 9601,
                background: 'var(--surface)',
                borderTopLeftRadius: 24, borderTopRightRadius: 24,
                border: '1px solid var(--border)',
                padding: '0 20px 32px',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 8px' }}>
                <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--surface-3)' }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--foreground)' }}>设置休息时间</h3>
                <button
                  onClick={() => setShowRestModal(false)}
                  style={{ background: 'transparent', border: 'none', padding: 4, cursor: 'pointer', color: 'var(--text-low)' }}
                  aria-label="关闭"
                >
                  <X size={20} />
                </button>
              </div>

              {/* 时长主显示 */}
              <div style={{ textAlign: 'center', padding: '16px 0 24px' }}>
                <div style={{ fontSize: 12, color: 'var(--text-low)', marginBottom: 8, letterSpacing: '0.1em' }}>
                  休息时长
                </div>
                <div style={{
                  fontSize: 56, fontWeight: 900, color: 'var(--accent)',
                  fontVariantNumeric: 'tabular-nums', fontFamily: 'monospace', lineHeight: 1,
                }}>
                  {formatTime(restDuration)}
                </div>
              </div>

              {/* ±15秒微调 */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 24 }}>
                <button
                  onClick={() => adjustRest(-15)}
                  style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    color: 'var(--foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Minus size={18} />
                </button>
                <div style={{ fontSize: 12, color: 'var(--text-low)' }}>±15秒</div>
                <button
                  onClick={() => adjustRest(15)}
                  style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    color: 'var(--foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* 预设选项 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 20 }}>
                {REST_PRESETS.map(sec => (
                  <button
                    key={sec}
                    onClick={() => setRestDuration(sec)}
                    style={{
                      padding: '10px 4px',
                      borderRadius: 12,
                      background: restDuration === sec ? 'var(--accent)' : 'var(--surface-2)',
                      color: restDuration === sec ? 'var(--accent-text, #000)' : 'var(--foreground)',
                      border: '1px solid ' + (restDuration === sec ? 'var(--accent)' : 'var(--border)'),
                      fontSize: 13, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    {sec < 60 ? `${sec}秒` : `${sec / 60}分`}
                  </button>
                ))}
              </div>

              {/* 确认按钮 */}
              <button
                onClick={confirmRest}
                style={{
                  width: '100%', padding: '16px',
                  borderRadius: 16, border: 'none',
                  background: 'var(--accent)',
                  color: 'var(--accent-text, #000)',
                  fontSize: 16, fontWeight: 900,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                <Coffee size={18} />
                开始休息
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 完成训练确认弹窗 */}
      <AnimatePresence>
        {showFinishModal && (
          <>
            <motion.div
              key="finish-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isFinishing && setShowFinishModal(false)}
              style={{
                position: 'fixed', inset: 0,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                zIndex: 9600,
              }}
            />
            <motion.div
              key="finish-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              style={{
                position: 'fixed', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 9601,
                background: 'var(--surface)',
                borderRadius: 20,
                border: '1px solid var(--border)',
                padding: '24px 20px',
                width: 'calc(100vw - 48px)',
                maxWidth: 360,
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: 'rgba(52, 211, 153, 0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  <Check size={28} style={{ color: 'rgb(var(--success))' }} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--foreground)', marginBottom: 6 }}>
                  {hasExercises ? '完成本次训练？' : '还没有训练内容'}
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-low)', lineHeight: 1.5 }}>
                  {hasExercises
                    ? '训练记录将立即保存到云端，结束后无法恢复当前训练内容。'
                    : '请先添加至少一组训练动作后再结束。'}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  onClick={confirmFinish}
                  disabled={isFinishing || !hasExercises}
                  style={{
                    width: '100%', padding: '14px',
                    borderRadius: 14, border: 'none',
                    background: 'rgb(var(--success))',
                    color: 'rgb(var(--success-foreground))',
                    fontSize: 15, fontWeight: 800,
                    cursor: isFinishing ? 'not-allowed' : 'pointer',
                    opacity: isFinishing ? 0.6 : 1,
                    boxShadow: '0 4px 14px rgba(52, 211, 153, 0.35)',
                  }}
                >
                  {isFinishing ? '保存中…' : '确认完成'}
                </button>
                <button
                  onClick={() => setShowFinishModal(false)}
                  disabled={isFinishing}
                  style={{
                    width: '100%', padding: '14px',
                    borderRadius: 14, border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text-med)',
                    fontSize: 15, fontWeight: 700,
                    cursor: isFinishing ? 'not-allowed' : 'pointer',
                  }}
                >
                  取消
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
