import React, { useState } from 'react';
import { Camera, Video, Paperclip, X } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select } from './ui/Select';
import { Badge } from './ui/Badge';
import type { CreateBountyForm as FormData, Priority } from '../types';
import { captureScreenshot, dataUrlToFile } from '../lib/utils';

interface CreateBountyFormProps {
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
}

export const CreateBountyForm: React.FC<CreateBountyFormProps> = ({
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<FormData>>({
    title: '',
    description: '',
    howToReproduce: '',
    attachments: [],
    tags: [],
    priority: 'medium',
  });

  const [currentTag, setCurrentTag] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.description) {
      onSubmit(formData as FormData);
    }
  };

  const handleCaptureScreenshot = async () => {
    try {
      const dataUrl = await captureScreenshot();
      const file = await dataUrlToFile(dataUrl, `screenshot-${Date.now()}.png`);
      setFormData({
        ...formData,
        attachments: [...(formData.attachments || []), file],
      });
    } catch (error) {
      console.error('Error capturing screenshot:', error);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData({
      ...formData,
      attachments: [...(formData.attachments || []), ...files],
    });
  };

  const removeAttachment = (index: number) => {
    const newAttachments = [...(formData.attachments || [])];
    newAttachments.splice(index, 1);
    setFormData({ ...formData, attachments: newAttachments });
  };

  const addTag = () => {
    if (currentTag && !formData.tags?.includes(currentTag)) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), currentTag],
      });
      setCurrentTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((t) => t !== tag) || [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border-b pb-3">
        <h2 className="text-xl font-bold text-gray-900">🐛 Nuevo Bug Bounty</h2>
      </div>

      <Input
        label="Título"
        required
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        placeholder="PoS crashes with 100% discount"
      />

      <Textarea
        label="Descripción"
        required
        rows={4}
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Al aplicar un descuento del 100% en cualquier producto, la app crashea..."
      />

      <Textarea
        label="Cómo reproducir (opcional)"
        rows={4}
        value={formData.howToReproduce}
        onChange={(e) => setFormData({ ...formData, howToReproduce: e.target.value })}
        placeholder="1. Abre PoS&#10;2. Selecciona producto&#10;3. Aplica descuento 100%"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📎 Adjuntar archivos
        </label>
        <div className="flex gap-2 mb-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCaptureScreenshot}
          >
            <Camera className="w-4 h-4 mr-1" />
            Capturar pantalla
          </Button>
          <label>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button type="button" variant="secondary" size="sm" as="span">
              <Paperclip className="w-4 h-4 mr-1" />
              Subir archivos
            </Button>
          </label>
        </div>

        {formData.attachments && formData.attachments.length > 0 && (
          <div className="space-y-2">
            {formData.attachments.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-gray-50 rounded"
              >
                <span className="text-sm text-gray-700 truncate">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          🏷️ Tags (opcional)
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            value={currentTag}
            onChange={(e) => setCurrentTag(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="frontend, backend, urgent..."
          />
          <Button type="button" variant="secondary" size="sm" onClick={addTag}>
            Agregar
          </Button>
        </div>

        {formData.tags && formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {formData.tags.map((tag) => (
              <Badge key={tag} variant="primary" className="cursor-pointer">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <Select
        label="Prioridad"
        required
        value={formData.priority}
        onChange={(e) =>
          setFormData({ ...formData, priority: e.target.value as Priority })
        }
        options={[
          { value: 'low', label: '🟢 Baja' },
          { value: 'medium', label: '🟡 Media' },
          { value: 'high', label: '🟠 Alta' },
          { value: 'critical', label: '🔴 Crítica' },
        ]}
      />

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" variant="primary" className="flex-1">
          📢 Publicar
        </Button>
      </div>
    </form>
  );
};
