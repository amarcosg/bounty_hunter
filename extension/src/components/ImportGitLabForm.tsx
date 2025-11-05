import React, { useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import type { ImportGitLabForm as FormData } from '../types';
import { gitlabApi } from '../api/client';

interface ImportGitLabFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export const ImportGitLabForm: React.FC<ImportGitLabFormProps> = ({
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<FormData>({
    issueUrl: '',
    importTitle: true,
    importDescription: true,
    importLabels: true,
    keepOriginalLink: true,
  });

  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleLoadIssue = async () => {
    if (!formData.issueUrl) return;

    setLoading(true);
    setError('');

    try {
      const data = await gitlabApi.importIssue(formData.issueUrl);
      setPreview(data);
    } catch (err) {
      setError('No se pudo cargar el issue. Verifica la URL y tu token de GitLab.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) {
      onSubmit({
        ...preview,
        gitlabIssueUrl: formData.keepOriginalLink ? formData.issueUrl : undefined,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border-b pb-3">
        <h2 className="text-xl font-bold text-gray-900">🔗 Importar Issue de GitLab</h2>
      </div>

      <Input
        label="URL del Issue/MR"
        required
        value={formData.issueUrl}
        onChange={(e) => setFormData({ ...formData, issueUrl: e.target.value })}
        placeholder="https://gitlab.com/project/issues/123"
        error={error}
      />

      <Button
        type="button"
        variant="secondary"
        onClick={handleLoadIssue}
        disabled={!formData.issueUrl || loading}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Cargando...
          </>
        ) : (
          '🔍 Cargar Issue'
        )}
      </Button>

      {preview && (
        <>
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-700 mb-2">Preview:</h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div>
                <h4 className="font-semibold text-gray-900">
                  #{preview.gitlabIssueId} {preview.title}
                </h4>
              </div>

              <div className="text-sm text-gray-700">
                <p className="line-clamp-3">{preview.description}</p>
              </div>

              {preview.tags && preview.tags.length > 0 && (
                <div>
                  <span className="text-sm text-gray-600">Labels: </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {preview.tags.map((tag: string) => (
                      <Badge key={tag} variant="default">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {preview.assignee && (
                <div className="text-sm text-gray-600">
                  Assignee: @{preview.assignee}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={formData.importTitle}
                onChange={(e) =>
                  setFormData({ ...formData, importTitle: e.target.checked })
                }
                className="rounded"
              />
              <span>✅ Importar título y descripción</span>
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={formData.importLabels}
                onChange={(e) =>
                  setFormData({ ...formData, importLabels: e.target.checked })
                }
                className="rounded"
              />
              <span>✅ Importar labels como tags</span>
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={formData.keepOriginalLink}
                onChange={(e) =>
                  setFormData({ ...formData, keepOriginalLink: e.target.checked })
                }
                className="rounded"
              />
              <span>✅ Mantener link al issue original</span>
            </label>
          </div>
        </>
      )}

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!preview}
          className="flex-1"
        >
          📢 Publicar
        </Button>
      </div>
    </form>
  );
};
