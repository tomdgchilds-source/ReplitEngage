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
        modes: ['picture'],
        mirror: false,
        showVideoSourceDropdown: true,
        countdown: false,
        preferredImageMimeType: 'image/jpeg',
        facingMode: 'environment', // Use back camera on mobile devices
        mobileNativeCamera: true   // Use native camera on mobile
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
        // Handle camera-related errors with detailed mobile guidance
        if (error.message && (error.message.includes('camera') || error.message.includes('permission'))) {
          alert(`Camera Access Required\n\nTo use the camera:\n1. Tap "Allow" when prompted for camera access\n2. If you previously denied access, go to your browser settings and enable camera permissions for this site\n3. Make sure your camera is not being used by another app\n\nError: ${error.message}`);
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
        theme="light"
        locale={{
          strings: {
            browse: 'Choose files',
            browseFiles: 'Choose files',
            dropPasteFiles: 'Drop files here, %{browseFiles} or take a photo',
            dropPasteFolders: 'Drop files here, %{browseFiles} or take a photo',
            takePicture: 'Take a Photo',
            recordVideo: 'Record Video',
            takePictureBtn: 'Take Photo',
            cameraPermissions: 'Camera permissions required. Please allow camera access to take photos.',
          }
        }}
      />
    </div>
  );
}