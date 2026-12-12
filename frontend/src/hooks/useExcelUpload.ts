import { useState } from 'react';
import type { ExcelWord } from '../types/word';
import { previewExcel } from '../api/fileApi';

interface UseExcelUploadProps {
  saveBulkWords: (words: ExcelWord[]) => Promise<number | false>;
  closeAddForm: () => void;
  notify: (message: string) => void;
}

export const useExcelUpload = ({ saveBulkWords, closeAddForm, notify }: UseExcelUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [excelPreview, setExcelPreview] = useState<ExcelWord[]>([]);
  const [excelLoading, setExcelLoading] = useState(false);
  const [excelSaving, setExcelSaving] = useState(false);

  const handleExcelPreview = async () => {
    if (!selectedFile) { notify('엑셀 파일을 선택해 주세요.'); return; }
    try {
      setExcelLoading(true);
      setExcelPreview([]);
      const data = await previewExcel(selectedFile);
      if (!data.length) throw new Error('등록할 수 있는 단어가 없습니다.');
      setExcelPreview(data);
    } catch (err) {
      console.error(err);
      notify(err instanceof Error ? err.message : '엑셀 미리보기 중 오류가 발생했습니다.');
    } finally { setExcelLoading(false); }
  };

  const handleExcelSave = async () => {
    if (!excelPreview.length) { notify('저장할 단어가 없습니다.'); return; }
    setExcelSaving(true);
    try {
      const result = await saveBulkWords(excelPreview);
      if (result !== false) {
        setExcelPreview([]);
        setSelectedFile(null);
        closeAddForm();
        notify(`${result}개의 단어가 저장되었습니다.`);
      }
    } finally { setExcelSaving(false); }
  };

  return { selectedFile, setSelectedFile, excelPreview, setExcelPreview,
    excelLoading, excelSaving, handleExcelPreview, handleExcelSave };
};