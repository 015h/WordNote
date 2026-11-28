import { useState } from 'react';
import type { ExcelWord } from '../types/word';
import { previewExcel } from '../api/fileApi';

interface UseExcelUploadProps {
  saveBulkWords: (words: ExcelWord[]) => Promise<number | false>;
  closeAddForm: () => void;
}

export const useExcelUpload = ({
  saveBulkWords,
  closeAddForm,
}: UseExcelUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [excelPreview, setExcelPreview] = useState<ExcelWord[]>([]);
  const [excelLoading, setExcelLoading] = useState(false);
  const [excelSaving, setExcelSaving] = useState(false);

  // 엑셀 파일 선택 및 미리보기
  const handleExcelPreview = async () => {
    if (!selectedFile) {
      alert('엑셀 파일을 선택해 주세요.');
      return;
    }

    try {
      setExcelLoading(true);
      setExcelPreview([]);

      const data = await previewExcel(selectedFile);

      if (data.length === 0) {
        throw new Error('등록할 수 있는 단어가 없습니다.');
      }

      setExcelPreview(data);
    } catch (err) {
      console.error(err);
      alert(
        err instanceof Error
          ? err.message
          : '엑셀 미리보기 중 오류가 발생했습니다.'
      );
    } finally {
      setExcelLoading(false);
    }
  };

  // 미리보기한 엑셀 단어 저장
  const handleExcelSave = async () => {
    if (excelPreview.length === 0) {
      alert('저장할 단어가 없습니다.');
      return;
    }

    setExcelSaving(true);

    try {
      const result = await saveBulkWords(excelPreview);

      if (result !== false) {
        setExcelPreview([]);
        setSelectedFile(null);
        closeAddForm();

        alert(`${result}개의 단어가 저장되었습니다.`);
      }
    } finally {
      setExcelSaving(false);
    }
  };

  return {
    selectedFile,
    setSelectedFile,
    excelPreview,
    setExcelPreview,
    excelLoading,
    excelSaving,
    handleExcelPreview,
    handleExcelSave,
  };
};
