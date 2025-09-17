'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import api, { apiUtils } from '@/lib/api';
import { FILE_UPLOAD } from '@/lib/constants';
import { formatFileSize } from '@/lib/utils';
import { Upload, X, File, Image, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface FileUploadProps {
  onUpload: (fileUrl: string, filename: string) => void;
  onError?: (error: string) => void;
  accept?: string[];
  maxSize?: number;
  maxFiles?: number;
  category?: string;
  subfolder?: string;
  placeholder?: string;
  currentFiles?: string[];
}

interface UploadingFile {
  file: File;
  progress: number;
  error?: string;
  url?: string;
}

export function FileUpload({
  onUpload,
  onError,
  accept = FILE_UPLOAD.ALLOWED_IMAGE_TYPES,
  maxSize = FILE_UPLOAD.MAX_SIZE,
  maxFiles = 1,
  category = 'general',
  subfolder = '',
  placeholder = 'Click to upload or drag and drop files here',
  currentFiles = [],
}: FileUploadProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      // Check file limits
      if (currentFiles.length + acceptedFiles.length > maxFiles) {
        const message = `Maximum ${maxFiles} file(s) allowed`;
        onError?.(message);
        toast.error(message);
        return;
      }

      setIsUploading(true);
      const newUploadingFiles: UploadingFile[] = acceptedFiles.map((file) => ({
        file,
        progress: 0,
      }));

      setUploadingFiles(newUploadingFiles);

      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];

        try {
          // Update progress to show upload starting
          setUploadingFiles((prev) =>
            prev.map((f, index) =>
              index === i ? { ...f, progress: 10 } : f
            )
          );

          // Prepare form data
          const formData = apiUtils.createFormData({
            file,
            category,
            ...(subfolder && { subfolder }),
          });

          // Upload file
          const response = await api.post('/upload/single', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              const progress = progressEvent.total
                ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
                : 0;

              setUploadingFiles((prev) =>
                prev.map((f, index) =>
                  index === i ? { ...f, progress: Math.max(progress, 10) } : f
                )
              );
            },
          });

          const { fileUrl, filename } = response.data.data;

          // Update file as completed
          setUploadingFiles((prev) =>
            prev.map((f, index) =>
              index === i ? { ...f, progress: 100, url: fileUrl } : f
            )
          );

          // Notify parent component
          onUpload(fileUrl, filename);
          toast.success(`${filename} uploaded successfully`);
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Upload failed';

          setUploadingFiles((prev) =>
            prev.map((f, index) =>
              index === i ? { ...f, error: errorMessage } : f
            )
          );

          onError?.(errorMessage);
          toast.error(`Upload failed: ${errorMessage}`);
        }
      }

      // Clear uploading files after delay
      setTimeout(() => {
        setUploadingFiles([]);
        setIsUploading(false);
      }, 2000);
    },
    [onUpload, onError, maxFiles, currentFiles.length, category, subfolder]
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    fileRejections,
  } = useDropzone({
    onDrop,
    accept: accept.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxSize,
    maxFiles: maxFiles - currentFiles.length,
    disabled: isUploading,
  });

  const removeFile = (index: number) => {
    setUploadingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <Card
        {...getRootProps()}
        className={`cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-dashed border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <CardContent className="flex flex-col items-center justify-center p-6 text-center">
          <input {...getInputProps()} />

          <div className="mb-4">
            {accept.some(type => type.startsWith('image/')) ? (
              <Image className="h-12 w-12 text-gray-400" />
            ) : (
              <Upload className="h-12 w-12 text-gray-400" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              {isDragActive ? 'Drop files here...' : placeholder}
            </p>
            <p className="text-xs text-gray-500">
              Max file size: {formatFileSize(maxSize)} • Max files: {maxFiles}
            </p>
            {accept.length > 0 && (
              <p className="text-xs text-gray-400">
                Supported: {accept.map(type => type.split('/')[1]).join(', ')}
              </p>
            )}
          </div>

          {!isDragActive && !isUploading && (
            <Button variant="outline" className="mt-4">
              <Upload className="mr-2 h-4 w-4" />
              Choose Files
            </Button>
          )}
        </CardContent>
      </Card>

      {/* File Rejections */}
      {fileRejections.length > 0 && (
        <div className="space-y-2">
          {fileRejections.map(({ file, errors }, index) => (
            <Card key={index} className="border-red-200 bg-red-50">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <File className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-700">{file.name}</span>
                  </div>
                </div>
                <ul className="mt-2 text-xs text-red-600">
                  {errors.map((error) => (
                    <li key={error.code}>• {error.message}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Uploading Files */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-2">
          {uploadingFiles.map((uploadingFile, index) => (
            <Card key={index} className={uploadingFile.error ? 'border-red-200 bg-red-50' : ''}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <File className="h-4 w-4 text-gray-500" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 truncate">
                        {uploadingFile.file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(uploadingFile.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {uploadingFile.progress < 100 && !uploadingFile.error && (
                      <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {!uploadingFile.error && (
                  <div className="mt-2">
                    <Progress value={uploadingFile.progress} className="h-1" />
                    <p className="text-xs text-gray-500 mt-1">
                      {uploadingFile.progress}% uploaded
                    </p>
                  </div>
                )}

                {uploadingFile.error && (
                  <p className="text-xs text-red-600 mt-1">
                    Error: {uploadingFile.error}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}