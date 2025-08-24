import { useState } from "react";
import type { ReactNode } from "react";
import Uppy from "@uppy/core";
import { DashboardModal } from "@uppy/react";
import "@uppy/core/dist/style.min.css";
import "@uppy/dashboard/dist/style.min.css";
import "@uppy/webcam/dist/style.min.css";
import AwsS3 from "@uppy/aws-s3";
import Webcam from "@uppy/webcam";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  allowedFileTypes?: string[];
  onGetUploadParameters: () => Promise<{
    method: "PUT";
    url: string;
  }>;
  onComplete?: (
    result: UploadResult<Record<string, unknown>, Record<string, unknown>>
  ) => void;
  buttonClassName?: string;
  children: ReactNode;
}

/**
 * A file upload component that renders as a button and provides a modal interface for
 * file management.
 * 
 * Features:
 * - Renders as a customizable button that opens a file upload modal
 * - Provides a modal interface for:
 *   - File selection
 *   - File preview
 *   - Upload progress tracking
 *   - Upload status display
 * 
 * The component uses Uppy under the hood to handle all file upload functionality.
 * All file management features are automatically handled by the Uppy dashboard modal.
 * 
 * @param props - Component props
 * @param props.maxNumberOfFiles - Maximum number of files allowed to be uploaded
 *   (default: 1)
 * @param props.maxFileSize - Maximum file size in bytes (default: 10MB)
 * @param props.onGetUploadParameters - Function to get upload parameters (method and URL).
 *   Typically used to fetch a presigned URL from the backend server for direct-to-S3
 *   uploads.
 * @param props.onComplete - Callback function called when upload is complete. Typically
 *   used to make post-upload API calls to update server state and set object ACL
 *   policies.
 * @param props.buttonClassName - Optional CSS class name for the button
 * @param props.children - Content to be rendered inside the button
 */
export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760, // 10MB default
  allowedFileTypes = ['image/*'], // Default to images only
  onGetUploadParameters,
  onComplete,
  buttonClassName,
  children,
}: ObjectUploaderProps) {
  const [showModal, setShowModal] = useState(false);
  const [uppy] = useState(() =>
    new Uppy({
      restrictions: {
        maxNumberOfFiles,
        maxFileSize,
        allowedFileTypes,
      },
      autoProceed: false,
    })
      .use(Webcam, {
        showVideoSourceDropdown: true,
        showRecordingLength: false,
        mirror: false,
        modes: ['picture'],
        videoConstraints: {
          facingMode: 'environment', // Use rear camera by default
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        preferredImageMimeType: 'image/jpeg',
        countdown: false,
        locale: {
          strings: {
            noCameraTitle: 'Camera not available',
            noCameraDescription: 'In order to take pictures, please connect a camera device or grant camera permissions.',
            recordingStoppedMaxSize: 'Recording stopped because the file size would exceed the limit',
            recordingLength: 'Recording length %{recording_length}',
            stopRecording: 'Stop recording',
            startRecording: 'Begin recording',
            discardRecordedFile: 'Discard recorded file',
            submitRecordedFile: 'Submit recorded file',
            streamActive: 'Camera connected',
            streamPassive: 'Camera disconnected',
            micDisabled: 'Microphone access denied by user',
            recording: 'Recording'
          }
        }
      })
      .use(AwsS3, {
        shouldUseMultipart: false,
        getUploadParameters: onGetUploadParameters,
      })
      .on("complete", (result) => {
        onComplete?.(result);
        setShowModal(false);
      })
      .on("restriction-failed", (file, error) => {
        console.warn("Upload restriction failed:", error);
      })
      .on("error", (error) => {
        console.error("Upload error:", error);
      })
      .on("camera-error", (error) => {
        console.error("Camera error:", error);
        // Handle camera permission denied or device not available
        if (error.name === 'NotAllowedError') {
          alert('Camera access was denied. Please allow camera access and try again.');
        } else if (error.name === 'NotFoundError') {
          alert('No camera found. Please ensure you have a camera connected.');
        } else {
          alert('Camera error: ' + error.message);
        }
      })
  );

  return (
    <div>
      <Button onClick={() => setShowModal(true)} className={buttonClassName}>
        {children}
      </Button>

      <DashboardModal
        uppy={uppy}
        open={showModal}
        onRequestClose={() => setShowModal(false)}
        proudlyDisplayPoweredByUppy={false}
        showLinkToFileUploadResult={false}
        showProgressDetails={true}
        hideUploadButton={false}
        hideRetryButton={false}
        hidePauseResumeButton={false}
        hideCancelButton={false}
        showRemoveButtonAfterComplete={false}
        showSelectedFiles={true}
        waitForThumbnailsBeforeUpload={false}
        plugins={['Webcam']}
      />
    </div>
  );
}