package com.wordnote.backend.file;

import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExcelService {

    public List<ExcelWord> readExcel(MultipartFile file) {

        List<ExcelWord> words = new ArrayList<>();

        try (InputStream inputStream = file.getInputStream();
             Workbook workbook = WorkbookFactory.create(inputStream)) {

            Sheet sheet = workbook.getSheetAt(0);

            DataFormatter formatter = new DataFormatter();

            // 첫 번째 행은 제목이므로 건너뛰기
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {

                Row row = sheet.getRow(i);

                if (row == null) {
                    continue;
                }

                String english = formatter.formatCellValue(
                        row.getCell(0)
                ).trim();

                String korean = formatter.formatCellValue(
                        row.getCell(1)
                ).trim();

                String example = formatter.formatCellValue(
                        row.getCell(2)
                ).trim();

                // 영어와 한글이 모두 있는 경우만 추가
                if (!english.isEmpty() && !korean.isEmpty()) {
                    words.add(new ExcelWord(
                            english,
                            korean,
                            example
                    ));
                }
            }

        } catch (Exception e) {
            throw new IllegalArgumentException(
                    "엑셀 파일을 읽는 중 오류가 발생했습니다.",
                    e
            );
        }

        return words;
    }

    // 엑셀에서 읽어온 단어 데이터
    public record ExcelWord(
            String english,
            String korean,
            String example
    ) {
    }
}
