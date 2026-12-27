package com.amanahconnect.report;

import com.amanahconnect.report.ReportData.Column;
import com.amanahconnect.report.ReportData.Row;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Writes a {@link ReportData} as an Excel workbook (.xlsx) with no library: an .xlsx is a zip of a few small XML files.
 * Amounts are real numbers with two decimals, dates are real dates, counts are whole numbers, and text is stored as text
 * (never as a formula), so Excel can sum and sort the columns and nothing a member typed is ever executed.
 */
final class XlsxWriter {

    // cellXfs in styles.xml, by index
    private static final int TEXT = 0;
    private static final int BOLD = 1;
    private static final int AMOUNT = 2;
    private static final int DATE = 3;
    private static final int BOLD_AMOUNT = 4;
    private static final int BOLD_DATE = 5;
    private static final int TITLE = 6;
    private static final int HEADER = 7;

    private static final LocalDate EXCEL_DAY_ZERO = LocalDate.of(1899, 12, 30);

    private XlsxWriter() {}

    static byte[] write(ReportData report, String communityName) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream(); ZipOutputStream zip = new ZipOutputStream(out, StandardCharsets.UTF_8)) {
            entry(zip, "[Content_Types].xml",
                    "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
                            + "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">"
                            + "<Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>"
                            + "<Default Extension=\"xml\" ContentType=\"application/xml\"/>"
                            + "<Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/>"
                            + "<Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>"
                            + "<Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/>"
                            + "</Types>");
            entry(zip, "_rels/.rels",
                    "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
                            + "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">"
                            + "<Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/>"
                            + "</Relationships>");
            entry(zip, "xl/workbook.xml",
                    "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
                            + "<workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\">"
                            + "<sheets><sheet name=\"Report\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
            entry(zip, "xl/_rels/workbook.xml.rels",
                    "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
                            + "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">"
                            + "<Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet1.xml\"/>"
                            + "<Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/>"
                            + "</Relationships>");
            entry(zip, "xl/styles.xml", styles());
            entry(zip, "xl/worksheets/sheet1.xml", sheet(report, communityName));
            zip.finish();
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String styles() {
        return "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>"
                + "<styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">"
                + "<numFmts count=\"1\"><numFmt numFmtId=\"164\" formatCode=\"dd\\ mmm\\ yyyy\"/></numFmts>"
                + "<fonts count=\"3\">"
                + "<font><sz val=\"11\"/><name val=\"Calibri\"/></font>"
                + "<font><b/><sz val=\"11\"/><name val=\"Calibri\"/></font>"
                + "<font><b/><sz val=\"14\"/><color rgb=\"FF07363E\"/><name val=\"Calibri\"/></font>"
                + "</fonts>"
                + "<fills count=\"3\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill>"
                + "<fill><patternFill patternType=\"solid\"><fgColor rgb=\"FFE6F0F0\"/><bgColor indexed=\"64\"/></patternFill></fill></fills>"
                + "<borders count=\"1\"><border><left/><right/><top/><bottom/><diagonal/></border></borders>"
                + "<cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs>"
                + "<cellXfs count=\"8\">"
                + "<xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\"/>"
                + "<xf numFmtId=\"0\" fontId=\"1\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyFont=\"1\"/>"
                + "<xf numFmtId=\"4\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/>"
                + "<xf numFmtId=\"164\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"><alignment horizontal=\"left\"/></xf>"
                + "<xf numFmtId=\"4\" fontId=\"1\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\" applyFont=\"1\"/>"
                + "<xf numFmtId=\"164\" fontId=\"1\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\" applyFont=\"1\"><alignment horizontal=\"left\"/></xf>"
                + "<xf numFmtId=\"0\" fontId=\"2\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyFont=\"1\"/>"
                + "<xf numFmtId=\"0\" fontId=\"1\" fillId=\"2\" borderId=\"0\" xfId=\"0\" applyFont=\"1\" applyFill=\"1\"/>"
                + "</cellXfs>"
                + "<cellStyles count=\"1\"><cellStyle name=\"Normal\" xfId=\"0\" builtinId=\"0\"/></cellStyles>"
                + "</styleSheet>";
    }

    private static String sheet(ReportData report, String communityName) {
        List<Column> columns = report.columns();
        StringBuilder data = new StringBuilder(4096);
        int r = 1;
        row(data, r++, List.of(cell(communityName, TITLE)));
        row(data, r++, List.of(cell(report.title(), BOLD)));
        for (String line : report.context()) row(data, r++, List.of(cell(line, TEXT)));
        r++; // a blank line before the table
        int headerRow = r;
        List<String> headerCells = new java.util.ArrayList<>();
        for (Column column : columns) headerCells.add(cell(column.name(), HEADER));
        row(data, r++, headerCells);
        for (Row line : report.rows()) row(data, r++, cells(line, false));
        if (report.totals() != null) row(data, r, cells(report.totals(), true));

        StringBuilder sb = new StringBuilder(data.length() + 1024);
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>")
                .append("<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">")
                // the header stays in view while the rows scroll
                .append("<sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"").append(headerRow).append("\" topLeftCell=\"A").append(headerRow + 1)
                .append("\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews><cols>");
        for (int c = 0; c < columns.size(); c++) {
            sb.append("<col min=\"").append(c + 1).append("\" max=\"").append(c + 1).append("\" width=\"").append(width(report, c)).append("\" customWidth=\"1\"/>");
        }
        return sb.append("</cols><sheetData>").append(data).append("</sheetData></worksheet>").toString();
    }

    private static List<String> cells(Row row, boolean total) {
        List<String> out = new java.util.ArrayList<>();
        boolean bold = total || row.emphasised();
        for (Object value : row.cells()) {
            if (value == null || (value instanceof String s && s.isEmpty())) {
                out.add("");
            } else if (value instanceof BigDecimal amount) {
                out.add(number(amount.toPlainString(), bold ? BOLD_AMOUNT : AMOUNT));
            } else if (value instanceof Long || value instanceof Integer) {
                out.add(number(String.valueOf(value), bold ? BOLD : TEXT));
            } else if (value instanceof LocalDate date) {
                out.add(number(String.valueOf(ChronoUnit.DAYS.between(EXCEL_DAY_ZERO, date)), bold ? BOLD_DATE : DATE));
            } else {
                out.add(cell(String.valueOf(value), bold ? BOLD : TEXT));
            }
        }
        return out;
    }

    /** Rows hold their cells in order; an empty string stands for a blank cell and keeps the columns lined up. */
    private static void row(StringBuilder sb, int number, List<String> cells) {
        sb.append("<row r=\"").append(number).append("\">");
        for (int c = 0; c < cells.size(); c++) {
            String cell = cells.get(c);
            if (!cell.isEmpty()) sb.append(cell.replace("{R}", ref(c, number)));
        }
        sb.append("</row>");
    }

    private static String cell(String text, int style) {
        return "<c r=\"{R}\" s=\"" + style + "\" t=\"inlineStr\"><is><t xml:space=\"preserve\">" + escape(text) + "</t></is></c>";
    }

    private static String number(String value, int style) {
        return "<c r=\"{R}\" s=\"" + style + "\"><v>" + value + "</v></c>";
    }

    private static String ref(int column, int row) {
        StringBuilder letters = new StringBuilder();
        int n = column;
        do {
            letters.insert(0, (char) ('A' + n % 26));
            n = n / 26 - 1;
        } while (n >= 0);
        return letters.toString() + row;
    }

    private static int width(ReportData report, int column) {
        int longest = report.columns().get(column).name().length();
        for (Row row : report.rows()) {
            Object value = column < row.cells().size() ? row.cells().get(column) : null;
            if (value != null) longest = Math.max(longest, String.valueOf(value).length());
        }
        return Math.min(48, Math.max(12, longest + 2));
    }

    /** XML text, with the control characters XML 1.0 cannot carry removed. */
    private static String escape(String text) {
        StringBuilder sb = new StringBuilder(text.length() + 8);
        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            switch (ch) {
                case '&' -> sb.append("&amp;");
                case '<' -> sb.append("&lt;");
                case '>' -> sb.append("&gt;");
                case '"' -> sb.append("&quot;");
                default -> {
                    if (ch == '\t' || ch == '\n' || ch == '\r' || ch >= 0x20) sb.append(ch);
                }
            }
        }
        return sb.toString();
    }

    private static void entry(ZipOutputStream zip, String name, String content) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(content.getBytes(StandardCharsets.UTF_8));
        zip.closeEntry();
    }
}
