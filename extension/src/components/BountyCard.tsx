import React from 'react';
import { Clock, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';
import type { Bounty } from '../types';
import {
  formatTimeAgo,
  getPriorityIcon,
  getStatusIcon,
  getStatusLabel,
} from '../lib/utils';

interface BountyCardProps {
  bounty: Bounty;
  onClick?: () => void;
  showStatus?: boolean;
}

export const BountyCard: React.FC<BountyCardProps> = ({
  bounty,
  onClick,
  showStatus = true,
}) => {
  return (
    <Card onClick={onClick} className="hover:border-blue-300 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{getPriorityIcon(bounty.priority)}</span>
              <CardTitle className="text-base">{bounty.title}</CardTitle>
            </div>
          </div>
          {showStatus && (
            <div className="flex items-center gap-1 text-sm">
              <span>{getStatusIcon(bounty.status)}</span>
              <span className="text-gray-600">{getStatusLabel(bounty.status)}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>Por @{bounty.createdBy.gitlabUsername}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{formatTimeAgo(bounty.createdAt)}</span>
          </div>

          {bounty.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {bounty.tags.map((tag) => (
                <Badge key={tag} variant="default" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {bounty.assignedTo && (
            <div className="mt-2 text-sm text-blue-600">
              Asignado a @{bounty.assignedTo.gitlabUsername}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
