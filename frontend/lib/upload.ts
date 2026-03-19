import { storage, ref, uploadBytesResumable, getDownloadURL } from './firebase';

export interface UploadProgress {
  progress: number;
  downloadURL?: string;
  error?: string;
}

export function uploadFile(
  file: File,
  path: string,
  onProgress: (p: UploadProgress) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress({ progress });
      },
      (error) => {
        onProgress({ progress: 0, error: error.message });
        reject(error);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        onProgress({ progress: 100, downloadURL });
        resolve(downloadURL);
      }
    );
  });
}
