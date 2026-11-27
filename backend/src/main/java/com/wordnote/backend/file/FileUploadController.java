package com.wordnote.backend.file;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private final ExcelService excelService;

    public FileUploadController(ExcelService excelService) {
        this.excelService = excelService;
    }

    // 엑셀 파일 업로드 및 미리보기
    @PostMapping(
            value = "/excel/preview",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public List<ExcelService.ExcelWord> previewExcel(
            @RequestParam("file") MultipartFile file
    ) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "파일을 선택해 주세요."
            );
        }

        String filename = file.getOriginalFilename();

        if (filename == null ||
                !(filename.toLowerCase(Locale.ROOT).endsWith(".xlsx")
                        || filename.toLowerCase(Locale.ROOT).endsWith(".xls"))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "엑셀 파일만 업로드할 수 있습니다."
            );
        }

        try {
            return excelService.readExcel(file);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "엑셀 파일을 읽을 수 없습니다."
            );
        }
    }
}
