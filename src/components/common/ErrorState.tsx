import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertTriangle,
  RefreshCw,
  Wifi,
  Server,
  ShieldX,
  FileX,
  UserX,
  Search
} from 'lucide-react';

export type ErrorType =
  | 'network'
  | 'server'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation'
  | 'generic';

interface ErrorStateProps {
  type?: ErrorType;
  title?: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const errorConfig: Record<ErrorType, {
  icon: React.ComponentType<{ className?: string }>;
  defaultTitle: string;
  defaultMessage: string;
  iconColor: string;
  bgColor: string;
}> = {
  network: {
    icon: Wifi,
    defaultTitle: 'Connection Error',
    defaultMessage: 'Unable to connect to the server. Please check your internet connection and try again.',
    iconColor: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
  server: {
    icon: Server,
    defaultTitle: 'Server Error',
    defaultMessage: 'Something went wrong on our end. Please try again in a few moments.',
    iconColor: 'text-red-600',
    bgColor: 'bg-red-100',
  },
  unauthorized: {
    icon: UserX,
    defaultTitle: 'Authentication Required',
    defaultMessage: 'You need to sign in to access this content.',
    iconColor: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  forbidden: {
    icon: ShieldX,
    defaultTitle: 'Access Denied',
    defaultMessage: 'You don\'t have permission to access this resource.',
    iconColor: 'text-red-600',
    bgColor: 'bg-red-100',
  },
  'not-found': {
    icon: FileX,
    defaultTitle: 'Not Found',
    defaultMessage: 'The content you\'re looking for doesn\'t exist or has been moved.',
    iconColor: 'text-gray-600',
    bgColor: 'bg-gray-100',
  },
  validation: {
    icon: AlertTriangle,
    defaultTitle: 'Validation Error',
    defaultMessage: 'Please check your input and try again.',
    iconColor: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  generic: {
    icon: AlertTriangle,
    defaultTitle: 'Error',
    defaultMessage: 'An unexpected error occurred. Please try again.',
    iconColor: 'text-gray-600',
    bgColor: 'bg-gray-100',
  },
};

export const ErrorState: React.FC<ErrorStateProps> = ({
  type = 'generic',
  title,
  message,
  action,
  className = '',
}) => {
  const config = errorConfig[type];
  const Icon = config.icon;

  const displayTitle = title || config.defaultTitle;
  const displayMessage = message || config.defaultMessage;

  return (
    <div className={`flex items-center justify-center p-4 ${className}`}>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className={`mx-auto w-12 h-12 ${config.bgColor} rounded-full flex items-center justify-center mb-4`}>
            <Icon className={`h-6 w-6 ${config.iconColor}`} />
          </div>
          <CardTitle className="text-lg">{displayTitle}</CardTitle>
          <CardDescription className="text-center">
            {displayMessage}
          </CardDescription>
        </CardHeader>
        {action && (
          <CardContent>
            <Button onClick={action.onClick} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              {action.label}
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

// Specific error components for common cases
export const NetworkError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="network" {...props} />
);

export const ServerError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="server" {...props} />
);

export const NotFoundError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState
    type="not-found"
    action={{ label: 'Go Back', onClick: () => window.history.back() }}
    {...props}
  />
);

export const UnauthorizedError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState
    type="unauthorized"
    action={{ label: 'Sign In', onClick: () => window.location.href = '/auth/login' }}
    {...props}
  />
);

// Empty state component (not an error but follows similar pattern)
interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Search,
  title,
  message,
  action,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-center p-8 ${className}`}>
      <div className="text-center">
        <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Icon className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-4 max-w-sm">{message}</p>
        {action && (
          <Button onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
};