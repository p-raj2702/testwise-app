'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UploadCloud, File, X, Shield, FileCheck2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function UploadForm() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // For now, we only handle one file
    setFiles(acceptedFiles.slice(0, 1));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'application/pdf': [],
    },
    maxFiles: 1,
  });

  const removeFile = () => {
    setFiles([]);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (files.length === 0) {
      alert('Please upload a prescription file.');
      return;
    }
    setIsUploading(true);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + 10;
      });
    }, 100);

    // Simulate analysis and redirect
    setTimeout(() => {
      clearInterval(progressInterval);
      setUploadProgress(100);
      router.push('/processing');
    }, 2000);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Prescription Details</CardTitle>
          <CardDescription>
            Upload a file and fill in the patient information below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label>Upload Prescription</Label>
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or PDF (MAX. 10MB)
                </p>
              </div>
            </div>
            {files.length > 0 && (
              <div className="mt-4">
                {files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between p-3 border rounded-lg bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck2 className="h-5 w-5 text-green-500" />
                      <span className="text-sm font-medium">{file.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={removeFile}
                      className="h-7 w-7"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {isUploading && (
                  <div className="mt-2 space-y-1">
                     <Progress value={uploadProgress} className="w-full" />
                     <p className="text-xs text-muted-foreground">Uploading...</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" placeholder="e.g. 45" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gender">Gender</Label>
              <Select required>
                <SelectTrigger id="gender">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="symptoms">Symptoms (Optional)</Label>
            <Textarea
              id="symptoms"
              placeholder="e.g. Persistent headache, lower back pain for 2 weeks..."
              rows={3}
            />
          </div>

          <Alert className="bg-primary/5 border-primary/20">
            <Shield className="h-4 w-4 !text-primary/80" />
            <AlertTitle className="text-primary/90 font-semibold">
              Your Privacy is Protected
            </AlertTitle>
            <AlertDescription className="text-primary/80">
              Your data is encrypted, anonymized, and never shared. All analyses
              are confidential.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" size="lg" disabled={isUploading}>
            {isUploading ? 'Analyzing...' : 'Analyze Prescription'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
