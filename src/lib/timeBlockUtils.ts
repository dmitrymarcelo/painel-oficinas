import { TimeBlock, TimeBlockType } from '../types';

export const isBusinessHours = (date: Date = new Date()): boolean => {
  const day = date.getDay();
  if (day === 0 || day === 6) return false; // Sunday or Saturday
  
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  // 07:30 (450) to 17:30 (1050)
  return timeInMinutes >= 450 && timeInMinutes < 1050; // Use < 1050 so at 17:30 it's false
};

export const needsOvertimeTrigger = (date: Date = new Date()): boolean => {
  const day = date.getDay();
  if (day === 0 || day === 6) return false; // Sunday or Saturday
  
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  // 17:30 to 17:45 is the window? The prompt says "Se o mecanico NÃO clicar até as 17:45 ... pausa a O.S. automaticamente às 17:30".
  // Actually, wait, it says "Após as 17:30". So overtime trigger is needed if it's > 17:30 on a weekday.
  return timeInMinutes >= 1050;
};

export const needsWeekendTrigger = (date: Date = new Date()): boolean => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const generateTimeBlock = (
  action: string,
  startTime: number,
  timeType: TimeBlockType,
  mechanicId?: string
): TimeBlock => ({
  id: `tb_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
  action,
  startTime,
  timeType,
  mechanicId,
});

export const calculateTotalWorkedSeconds = (timeBlocks: TimeBlock[] = [], currentTime: number = Date.now()): number => {
  let totalSeconds = 0;
  for (const block of timeBlocks) {
    const end = block.endTime || currentTime;
    totalSeconds += Math.max(0, Math.floor((end - block.startTime) / 1000));
  }
  return totalSeconds;
};
