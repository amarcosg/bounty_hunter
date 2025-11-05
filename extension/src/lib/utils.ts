import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow } from 'date-fns';
import type { Priority, BountyStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimeAgo(date: Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${mins}min`;
}

export function getPriorityColor(priority: Priority): string {
  const colors: Record<Priority, string> = {
    low: 'bg-priority-low text-white',
    medium: 'bg-priority-medium text-white',
    high: 'bg-priority-high text-white',
    critical: 'bg-priority-critical text-white',
  };
  return colors[priority];
}

export function getPriorityIcon(priority: Priority): string {
  const icons: Record<Priority, string> = {
    low: '🟢',
    medium: '🟡',
    high: '🟠',
    critical: '🔴',
  };
  return icons[priority];
}

export function getStatusColor(status: BountyStatus): string {
  const colors: Record<BountyStatus, string> = {
    available: 'bg-status-available text-white',
    assigned: 'bg-status-assigned text-white',
    reviewing: 'bg-status-reviewing text-white',
    completed: 'bg-status-completed text-white',
    rejected: 'bg-status-rejected text-white',
    paused: 'bg-status-paused text-white',
    abandoned: 'bg-status-abandoned text-white',
  };
  return colors[status];
}

export function getStatusLabel(status: BountyStatus): string {
  const labels: Record<BountyStatus, string> = {
    available: 'Disponible',
    assigned: 'Asignado',
    reviewing: 'En revisión',
    completed: 'Completado',
    rejected: 'Rechazado',
    paused: 'Pausado',
    abandoned: 'Abandonado',
  };
  return labels[status];
}

export function getStatusIcon(status: BountyStatus): string {
  const icons: Record<BountyStatus, string> = {
    available: '🟢',
    assigned: '🔵',
    reviewing: '🟡',
    completed: '✅',
    rejected: '❌',
    paused: '⏸️',
    abandoned: '🚫',
  };
  return icons[status];
}

export async function captureScreenshot(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.tabs.captureVisibleTab(
      { format: 'png' },
      (dataUrl) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(dataUrl);
        }
      }
    );
  });
}

export async function dataUrlToFile(
  dataUrl: string,
  filename: string
): Promise<File> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type });
}

export function showNotification(
  title: string,
  message: string,
  iconUrl?: string
): void {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: iconUrl || '/public/icon128.png',
    title,
    message,
  });
}

export function openPopup(): void {
  chrome.action.openPopup();
}
