import type { ExcelWord } from '../types/word';
import { getAuthorizationHeader } from './auth';

const FILE_API_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787'}/api/files`;

export const previewExcel = async (
  file: File
): Promise<ExcelWord[]> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `${FILE_API_URL}/excel/preview`,
    {
      method: 'POST',
      headers: {
        ...getAuthorizationHeader(),
      },
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error('엑셀 파일을 읽지 못했습니다.');
  }

  return response.json();
};
