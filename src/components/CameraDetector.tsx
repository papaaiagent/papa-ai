'use client';

import { getDressSize } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, CameraOff, Loader2, Sparkles, Ruler } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { Progress } from './ui/progress';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

export function CameraDetector() {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [result, setResult] = useState<{ size: string; confidence: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setStream(mediaStream);
      setIsCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setResult(null);
    } catch (err) {
      console.error("Error accessing camera: ", err);
      toast({
        variant: 'destructive',
        title: t('cameraErrorTitle'),
        description: t('cameraErrorDescription'),
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setIsCameraOn(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      setIsLoading(true);
      setResult(null);
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if(context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUri = canvas.toDataURL('image/jpeg');

        const { success, size, confidence, error } = await getDressSize(dataUri);

        if (success && size && confidence) {
          setResult({ size, confidence });
        } else {
          toast({
            variant: 'destructive',
            title: t('analysisFailedTitle'),
            description: error || t('analysisFailedDescription'),
          });
        }
      }
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Ruler className="text-primary"/>
            {t('dressSizeDetectorTitle')}
        </CardTitle>
        <CardDescription>
          {t('dressSizeDetectorDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full bg-secondary rounded-lg overflow-hidden border">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={cn('w-full h-full object-cover', { 'hidden': !isCameraOn })}
          />
          {!isCameraOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <CameraOff className="w-16 h-16 mb-4" />
              <p>{t('cameraOff')}</p>
            </div>
          )}
           {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
              <p className="text-lg">{t('analyzingImage')}</p>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-between gap-4">
        {isCameraOn ? (
            <>
                <Button onClick={capturePhoto} disabled={isLoading} className="w-full sm:w-auto">
                    <Sparkles className="mr-2" />
                    {isLoading ? t('analyzing') : t('detectSize')}
                </Button>
                <Button variant="outline" onClick={stopCamera} className="w-full sm:w-auto">
                    <CameraOff className="mr-2" />
                    {t('turnOffCamera')}
                </Button>
            </>
        ) : (
          <Button onClick={startCamera} className="w-full">
            <Camera className="mr-2" />
            {t('startCamera')}
          </Button>
        )}
      </CardFooter>
      {result && (
        <CardFooter className="flex-col items-center justify-center p-6 border-t bg-secondary/50">
            <CardTitle className="font-headline text-2xl mb-2">{t('estimatedSize')}: {result.size}</CardTitle>
            <div className="w-full max-w-xs text-center">
                <p className="text-sm text-muted-foreground mb-1">{t('confidence')}</p>
                <Progress value={result.confidence * 100} className="h-2"/>
                <p className="text-xs font-bold mt-1">{Math.round(result.confidence * 100)}%</p>
            </div>
        </CardFooter>
      )}
    </Card>
  );
}
