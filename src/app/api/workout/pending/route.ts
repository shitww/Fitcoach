import { NextRequest, NextResponse } from 'next/server';
import { getDbUserId } from '@/lib/get-db-user';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const userId = await getDbUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await request.json();
    const { 
      pendingWorkoutId, 
      exercises, 
      duration, 
      notes, 
      trainingType,
      workoutMuscleGroup,
      completedSets,
      weight,
      reps,
      restTime
    } = data;

    const isFreeRecord = (!exercises || exercises.length === 0) && !!notes?.trim();
    if (!exercises || exercises.length === 0) {
      if (!isFreeRecord) {
        return NextResponse.json({ error: 'No exercises provided' }, { status: 400 });
      }
    }

    let totalVolume = 0;
    const workoutSetsData = (exercises || []).flatMap((ex: any) => {
      const exName = ex.exerciseName || ex.name || '';
      let setNumber = 1;
      return (ex.sets || []).map((set: any) => {
        const w = Number(set.weight) || 0;
        const r = Number(set.reps) || 0;
        if (!set.isWarmup && !set.isCardio) {
          totalVolume += w * r;
        }
        const setData = {
          exercise: exName,
          exerciseId: ex.exerciseId || null,
          muscleGroup: ex.muscleGroup || null,
          type: set.isWarmup ? 'warmup' : set.isCardio ? 'cardio' : 'working',
          setNumber: setNumber++,
          weight: w,
          reps: r,
          rir: set.rir ?? null,
          isFailure: !!set.isFailure,
          isPR: !!set.isPR,
        };
        return setData;
      });
    });

    const workoutData = {
      userId,
      date: new Date(),
      duration: duration || 0,
      notes: notes || null,
      totalVolume,
      metadata: JSON.stringify({
        trainingType,
        workoutMuscleGroup,
        completedSets,
        weight,
        reps,
        restTime,
        isPending: true
      }),
    };

    let result;
    if (pendingWorkoutId) {
      const existing = await prisma.workout.findFirst({ 
        where: { id: pendingWorkoutId, userId } 
      });
      if (!existing) {
        return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
      }

      await prisma.workoutSet.deleteMany({ where: { workoutId: pendingWorkoutId } });
      
      result = await prisma.workout.update({
        where: { id: pendingWorkoutId },
        data: {
          ...workoutData,
          workoutSets: {
            create: workoutSetsData,
          },
        },
        include: {
          workoutSets: true,
        },
      });
    } else {
      result = await prisma.workout.create({
        data: {
          ...workoutData,
          workoutSets: {
            create: workoutSetsData,
          },
        },
        include: {
          workoutSets: true,
        },
      });
    }

    return NextResponse.json({ 
      data: { 
        workout: result,
        pendingWorkoutId: result.id 
      } 
    }, { status: 201 });
  } catch (error) {
    logger.error('Pending workout POST error:', error);
    return NextResponse.json({ error: '保存训练记录失败' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const userId = await getDbUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const pendingWorkout = await prisma.workout.findFirst({
      where: { 
        userId,
        metadata: {
          contains: '"isPending":true'
        }
      },
      orderBy: { createdAt: 'desc' },
      include: {
        workoutSets: true,
      },
    });

    if (!pendingWorkout) {
      return NextResponse.json({ data: null });
    }

    return NextResponse.json({ data: pendingWorkout });
  } catch (error) {
    logger.error('Pending workout GET error:', error);
    return NextResponse.json({ error: '获取未完成训练失败' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = await getDbUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const existing = await prisma.workout.findFirst({ 
      where: { id, userId } 
    });
    if (!existing) {
      return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
    }

    await prisma.workout.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Pending workout DELETE error:', error);
    return NextResponse.json({ error: '删除未完成训练失败' }, { status: 500 });
  }
}