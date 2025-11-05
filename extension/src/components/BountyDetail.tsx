import React, { useState } from 'react';
import { ArrowLeft, Clock, User, Tag, Paperclip, ExternalLink } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import type { Bounty, TakeBountyForm } from '../types';
import {
  formatTimeAgo,
  getPriorityIcon,
  getStatusIcon,
  getStatusLabel,
} from '../lib/utils';

interface BountyDetailProps {
  bounty: Bounty;
  onBack: () => void;
  onTake?: (data: TakeBountyForm) => void;
  onAbandon?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  canTake?: boolean;
}

export const BountyDetail: React.FC<BountyDetailProps> = ({
  bounty,
  onBack,
  onTake,
  onAbandon,
  onPause,
  onResume,
  canTake = true,
}) => {
  const [showTakeForm, setShowTakeForm] = useState(false);
  const [estimatedTime, setEstimatedTime] = useState('120'); // 2 hours default
  const [note, setNote] = useState('');

  const handleTake = () => {
    if (onTake) {
      onTake({
        estimatedTime: parseInt(estimatedTime),
        note: note || undefined,
      });
    }
  };

  const timeOptions = [
    { value: '30', label: '30min' },
    { value: '60', label: '1h' },
    { value: '120', label: '2h' },
    { value: '240', label: '4h' },
    { value: '480', label: '1 día' },
  ];

  if (showTakeForm && canTake) {
    return (
      <div className="p-4 space-y-4">
        <div className="border-b pb-3">
          <h2 className="text-xl font-bold text-gray-900">⚡ Confirmar</h2>
        </div>

        <div>
          <p className="text-gray-700 mb-2">Vas a tomar el bounty:</p>
          <p className="font-semibold text-gray-900">"{bounty.title}"</p>
        </div>

        <p className="text-sm text-gray-600">
          Esto notificará a @{bounty.createdBy.gitlabUsername} y el bounty ya no
          estará disponible para otros hunters.
        </p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ¿Cuánto tiempo necesitas?
          </label>
          <select
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {timeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Opcional: Agregar nota
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Creo que es un tema de validación en el frontend..."
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => setShowTakeForm(false)}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleTake} className="flex-1">
            🚀 Empezar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between border-b pb-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          Atrás
        </button>
        <div className="flex items-center gap-2">
          <span className="text-lg">{getPriorityIcon(bounty.priority)}</span>
          <span className="text-sm font-medium text-gray-600">
            {bounty.priority.toUpperCase()}
          </span>
        </div>
      </div>

      <div>
        <h1 className="text-xl font-bold text-gray-900 mb-3">{bounty.title}</h1>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <User className="w-4 h-4" />
            <span>Creado por @{bounty.createdBy.gitlabUsername}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{formatTimeAgo(bounty.createdAt)}</span>
          </div>
          {bounty.tags.length > 0 && (
            <div className="flex items-start gap-2">
              <Tag className="w-4 h-4 mt-1 text-gray-600" />
              <div className="flex flex-wrap gap-1.5">
                {bounty.tags.map((tag) => (
                  <Badge key={tag} variant="default">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold text-gray-900 mb-2">📝 Descripción:</h3>
        <p className="text-gray-700 whitespace-pre-wrap">{bounty.description}</p>
      </div>

      {bounty.howToReproduce && (
        <div className="border-t pt-4">
          <h3 className="font-semibold text-gray-900 mb-2">🔄 Cómo reproducir:</h3>
          <p className="text-gray-700 whitespace-pre-wrap">
            {bounty.howToReproduce}
          </p>
        </div>
      )}

      {bounty.attachments.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="font-semibold text-gray-900 mb-2">📎 Archivos adjuntos:</h3>
          <div className="space-y-2">
            {bounty.attachments.map((attachment) => (
              <a
                key={attachment.id}
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">
                    {attachment.filename}
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            ))}
          </div>
        </div>
      )}

      {bounty.gitlabIssueUrl && (
        <div className="border-t pt-4">
          <a
            href={bounty.gitlabIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <ExternalLink className="w-4 h-4" />
            🔗 GitLab: issue #{bounty.gitlabIssueId}
          </a>
        </div>
      )}

      <div className="border-t pt-4">
        <div className="flex items-center gap-2 mb-3">
          <span>{getStatusIcon(bounty.status)}</span>
          <span className="font-medium">Estado: {getStatusLabel(bounty.status)}</span>
        </div>

        {canTake && bounty.status === 'available' && (
          <Button
            variant="primary"
            onClick={() => setShowTakeForm(true)}
            className="w-full"
          >
            ✋ Tomar este Bounty
          </Button>
        )}

        {bounty.status === 'assigned' && onAbandon && (
          <div className="space-y-2">
            {onPause && (
              <Button variant="secondary" onClick={onPause} className="w-full">
                ⏸️ Pausar
              </Button>
            )}
            <Button variant="danger" onClick={onAbandon} className="w-full">
              🚫 Abandonar
            </Button>
          </div>
        )}

        {bounty.status === 'paused' && onResume && (
          <Button variant="primary" onClick={onResume} className="w-full">
            ▶️ Reanudar
          </Button>
        )}
      </div>

      <div className="border-t pt-4">
        <Button variant="ghost" className="w-full">
          💬 Hacer pregunta al creador
        </Button>
      </div>
    </div>
  );
};
